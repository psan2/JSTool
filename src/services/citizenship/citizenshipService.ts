// Main service for calculating citizenship eligibility across a family tree

import { Ancestor } from "../../types";
import {
  CitizenshipStatus,
  CitizenshipRule,
  CitizenshipRuleSet,
  CitizenshipCalculationResult,
  FamilyTreeCitizenshipAnalysis,
} from "../../types/citizenship";
import { isDateAfterOrEqual, isDateBeforeOrEqual } from "./dateComparator";
import * as evaluator from "./citizenshipEvaluator";

export const loadRules = async (
  country: string,
  ruleCache: Map<string, CitizenshipRuleSet>
): Promise<CitizenshipRuleSet> => {
  const cached = ruleCache.get(country);
  if (cached) {
    return cached;
  }

  try {
    const fileName = country.toLowerCase().replace(/\s+/g, "-");
    const response = await fetch(`/src/data/citizenship-rules/${fileName}.json`);

    if (!response.ok) {
      throw new Error(`Failed to load rules for ${country}`);
    }

    const ruleSet: CitizenshipRuleSet = await response.json();
    ruleCache.set(country, ruleSet);
    return ruleSet;
  } catch (error) {
    console.error(`Error loading citizenship rules for ${country}:`, error);
    throw error;
  }
};

export const loadRulesSync = (
  ruleSet: CitizenshipRuleSet,
  ruleCache: Map<string, CitizenshipRuleSet>
): void => {
  ruleCache.set(ruleSet.country, ruleSet);
};

export const getApplicableRule = (
  country: string,
  date: { year?: number; month?: number; day?: number },
  ruleCache: Map<string, CitizenshipRuleSet>
): CitizenshipRule | null => {
  const ruleSet = ruleCache.get(country);
  if (!ruleSet) {
    return null;
  }

  for (const rule of ruleSet.rules) {
    const isAfterStart = isDateAfterOrEqual(date, rule.effectiveFrom);
    const isBeforeEnd =
      !rule.effectiveTo || isDateBeforeOrEqual(date, rule.effectiveTo);

    if (isAfterStart && isBeforeEnd) {
      return rule;
    }
  }

  return null;
};

const getRelevantCountries = (
  ancestor: Ancestor,
  ancestors: Ancestor[],
  allCitizenships: Map<string, CitizenshipStatus[]>
): Set<string> => {
  const countries = new Set<string>();

  if (ancestor.birth?.country) {
    countries.add(ancestor.birth.country);
  }

  if (ancestor.naturalizations) {
    for (const naturalization of ancestor.naturalizations) {
      if (naturalization.country) {
        countries.add(naturalization.country);
      }
    }
  }

  const parents = getParents(ancestor, ancestors);
  for (const parent of parents) {
    const parentCitizenships = allCitizenships.get(parent.id) || [];
    for (const citizenship of parentCitizenships) {
      countries.add(citizenship.country);
    }
  }

  if (ancestor.marriages) {
    for (const marriage of ancestor.marriages) {
      if (marriage.partnerId) {
        const spouseCitizenships = allCitizenships.get(marriage.partnerId) || [];
        for (const citizenship of spouseCitizenships) {
          countries.add(citizenship.country);
        }
      }
    }
  }

  return countries;
};

const getParents = (ancestor: Ancestor, ancestors: Ancestor[]): Ancestor[] => {
  if (!ancestor.parentIds || ancestor.parentIds.length === 0) {
    return [];
  }

  return ancestors.filter((a) => ancestor.parentIds?.includes(a.id));
};

export const calculateCitizenships = (
  ancestorId: string,
  ancestors: Ancestor[],
  allCitizenships: Map<string, CitizenshipStatus[]>,
  ruleCache: Map<string, CitizenshipRuleSet>,
  calculationCache: Map<string, CitizenshipStatus[]>
): CitizenshipCalculationResult => {
  const cached = calculationCache.get(ancestorId);
  if (cached) {
    return {
      ancestorId,
      citizenships: cached,
    };
  }

  const ancestor = ancestors.find((a) => a.id === ancestorId);
  if (!ancestor) {
    return {
      ancestorId,
      citizenships: [],
      errors: [`Ancestor ${ancestorId} not found`],
    };
  }

  const citizenships: CitizenshipStatus[] = [];
  const errors: string[] = [];
  const warnings: string[] = [];

  const countries = getRelevantCountries(ancestor, ancestors, allCitizenships);

  for (const country of countries) {
    try {
      const ruleSet = ruleCache.get(country);
      if (!ruleSet) {
        warnings.push(`No rules loaded for ${country}`);
        continue;
      }

      if (ancestor.birth?.date && ancestor.birth.date.year !== undefined) {
        const rule = getApplicableRule(country, ancestor.birth.date, ruleCache);
        if (rule) {
          const jusSoliCitizenship = evaluator.evaluateJusSoli(
            ancestor,
            rule,
            country
          );
          if (jusSoliCitizenship) {
            citizenships.push(jusSoliCitizenship);
          }

          const parents = getParents(ancestor, ancestors);
          const jusSanguinisCitizenships = evaluator.evaluateJusSanguinis(
            ancestor,
            parents,
            allCitizenships,
            rule,
            country
          );
          citizenships.push(...jusSanguinisCitizenships);
        }
      }

      if (ancestor.naturalizations) {
        for (const naturalization of ancestor.naturalizations) {
          if (naturalization.date && naturalization.date.year !== undefined) {
            const rule = getApplicableRule(
              country,
              naturalization.date,
              ruleCache
            );
            if (rule) {
              const naturalizationCitizenships =
                evaluator.evaluateNaturalization(ancestor, rule, country);
              citizenships.push(...naturalizationCitizenships);
            }
          }
        }
      }

      if (ancestor.marriages) {
        for (const marriage of ancestor.marriages) {
          if (marriage.date && marriage.date.year !== undefined) {
            const rule = getApplicableRule(country, marriage.date, ruleCache);
            if (rule) {
              const marriageCitizenships = evaluator.evaluateMarriage(
                ancestor,
                allCitizenships,
                citizenships,
                rule,
                country
              );
              citizenships.push(...marriageCitizenships);
            }
          }
        }
      }

      // Evaluate derivative naturalization from spouse
      if (ancestor.marriages) {
        for (const marriage of ancestor.marriages) {
          if (marriage.date && marriage.date.year !== undefined && marriage.partnerId) {
            const spouseCitizenships = allCitizenships.get(marriage.partnerId) || [];

            for (const spouseCitizenship of spouseCitizenships) {
              if (spouseCitizenship.acquisitionMethod === "naturalization" &&
                  spouseCitizenship.acquisitionDate) {
                const rule = getApplicableRule(
                  spouseCitizenship.country,
                  spouseCitizenship.acquisitionDate,
                  ruleCache
                );
                if (rule) {
                  const derivativeCitizenships = evaluator.evaluateDerivativeNaturalization(
                    ancestor,
                    allCitizenships,
                    rule,
                    spouseCitizenship.country
                  );
                  citizenships.push(...derivativeCitizenships);
                }
              }
            }
          }
        }
      }

      // Evaluate loss conditions for all citizenships after all acquisitions are determined
      for (const citizenship of citizenships) {
        if (citizenship.acquisitionDate) {
          const rule = getApplicableRule(
            citizenship.country,
            citizenship.acquisitionDate,
            ruleCache
          );
          if (rule) {
            evaluator.evaluateLossConditions(
              citizenship,
              citizenships,
              rule
            );
          }
        }
      }
    } catch (error) {
      errors.push(`Error evaluating ${country}: ${error}`);
    }
  }

  calculationCache.set(ancestorId, citizenships);

  return {
    ancestorId,
    citizenships,
    errors: errors.length > 0 ? errors : undefined,
    warnings: warnings.length > 0 ? warnings : undefined,
  };
};

export const calculateFamilyTreeCitizenships = (
  ancestors: Ancestor[],
  ruleCache: Map<string, CitizenshipRuleSet>
): FamilyTreeCitizenshipAnalysis => {
  const calculationCache = new Map<string, CitizenshipStatus[]>();
  const results = new Map<string, CitizenshipCalculationResult>();
  const allCitizenships = new Map<string, CitizenshipStatus[]>();

  const sortedAncestors = [...ancestors].sort((a, b) => {
    return b.generation - a.generation;
  });

  for (const ancestor of sortedAncestors) {
    const result = calculateCitizenships(
      ancestor.id,
      ancestors,
      allCitizenships,
      ruleCache,
      calculationCache
    );
    results.set(ancestor.id, result);
    allCitizenships.set(ancestor.id, result.citizenships);
  }

  return {
    results,
    calculatedAt: Date.now(),
  };
};
