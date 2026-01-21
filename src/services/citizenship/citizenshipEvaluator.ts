// Evaluates citizenship eligibility based on rules and ancestor data

import { Ancestor } from "../../types";
import {
  CitizenshipStatus,
  CitizenshipRule,
} from "../../types/citizenship";
import {
  isDateBeforeOrEqual,
  isDateAfter,
  isDateBefore,
  isValidDate,
} from "./dateComparator";
import { v4 as uuidv4 } from "uuid";

export const evaluateJusSoli = (
  ancestor: Ancestor,
  rule: CitizenshipRule,
  country: string
): CitizenshipStatus | null => {
  if (!rule.jusSoli.enabled) {
    return null;
  }

  if (!ancestor.birth?.country || ancestor.birth.country !== country) {
    return null;
  }

  if (!ancestor.birth.date || !isValidDate(ancestor.birth.date)) {
    return null;
  }

  return {
    id: uuidv4(),
    ancestorId: ancestor.id,
    country,
    acquisitionDate: ancestor.birth.date,
    acquisitionMethod: "birth_jus_soli",
    acquisitionDetails: {
      bornInCountry: true,
    },
    status: "citizen",
    isActive: true,
  };
};

export const evaluateJusSanguinis = (
  ancestor: Ancestor,
  parents: Ancestor[],
  parentCitizenships: Map<string, CitizenshipStatus[]>,
  rule: CitizenshipRule,
  country: string
): CitizenshipStatus[] => {
  const results: CitizenshipStatus[] = [];

  if (!rule.jusSanguinis.enabled) {
    return results;
  }

  if (!ancestor.birth?.date || !isValidDate(ancestor.birth.date)) {
    return results;
  }

  const birthDate = ancestor.birth.date;
  const eligibleParentCitizenships: CitizenshipStatus[] = [];

  for (const parent of parents) {
    const citizenships = parentCitizenships.get(parent.id) || [];

    for (const citizenship of citizenships) {
      if (citizenship.country !== country) {
        continue;
      }

      const acquiredBeforeBirth = isDateBeforeOrEqual(
        citizenship.acquisitionDate,
        birthDate
      );

      const notLostBeforeBirth =
        !citizenship.lossDate || isDateAfter(citizenship.lossDate, birthDate);

      if (acquiredBeforeBirth && notLostBeforeBirth) {
        eligibleParentCitizenships.push(citizenship);
      }
    }
  }

  if (
    eligibleParentCitizenships.length <
    rule.jusSanguinis.parentRequirements.minimumParents
  ) {
    return results;
  }

  // Apply gender-based restrictions (historical rules)
  if (rule.jusSanguinis.parentRequirements.fatherOnly) {
    // Check if any eligible parent citizenship is from a male parent
    const hasFatherCitizenship = eligibleParentCitizenships.some((c) => {
      const parent = parents.find((p) => p.id === c.ancestorId);
      return parent?.sex === 'male';
    });

    if (!hasFatherCitizenship) {
      return results; // No male parent with citizenship
    }
  }

  if (rule.jusSanguinis.parentRequirements.motherOnly) {
    // Check if any eligible parent citizenship is from a female parent
    const hasMotherCitizenship = eligibleParentCitizenships.some((c) => {
      const parent = parents.find((p) => p.id === c.ancestorId);
      return parent?.sex === 'female';
    });

    if (!hasMotherCitizenship) {
      return results; // No female parent with citizenship
    }
  }

  const citizenship: CitizenshipStatus = {
    id: uuidv4(),
    ancestorId: ancestor.id,
    country,
    acquisitionDate: birthDate,
    acquisitionMethod: "birth_jus_sanguinis",
    acquisitionDetails: {
      parentCitizenshipIds: eligibleParentCitizenships.map((c) => c.id),
      bornInCountry: false,
    },
    status: "citizen",
    isActive: true,
  };

  results.push(citizenship);
  return results;
};

export const evaluateNaturalization = (
  ancestor: Ancestor,
  rule: CitizenshipRule,
  country: string
): CitizenshipStatus[] => {
  const results: CitizenshipStatus[] = [];

  if (!rule.naturalization.enabled || !ancestor.naturalizations) {
    return results;
  }

  for (const naturalization of ancestor.naturalizations) {
    if (naturalization.country !== country) {
      continue;
    }

    if (!naturalization.date || !isValidDate(naturalization.date)) {
      continue;
    }

    results.push({
      id: uuidv4(),
      ancestorId: ancestor.id,
      country,
      acquisitionDate: naturalization.date,
      acquisitionMethod: "naturalization",
      status: "citizen",
      isActive: true,
    });
  }

  return results;
};

export const evaluateMarriage = (
  ancestor: Ancestor,
  spouseCitizenships: Map<string, CitizenshipStatus[]>,
  existingCitizenships: CitizenshipStatus[],
  rule: CitizenshipRule,
  country: string
): CitizenshipStatus[] => {
  const results: CitizenshipStatus[] = [];

  if (!rule.marriage.enabled || !ancestor.marriages) {
    return results;
  }

  // Check if ancestor already has citizenship in this country
  const alreadyHasCitizenship = existingCitizenships.some((c) => {
    if (c.country !== country) {
      return false;
    }
    // Check if citizenship is active or will be active (no loss date or loss date is in the future)
    return c.isActive || !c.lossDate;
  });

  // If already has citizenship, don't grant it again via marriage
  if (alreadyHasCitizenship) {
    return results;
  }

  for (const marriage of ancestor.marriages) {
    if (!marriage.date || !isValidDate(marriage.date) || !marriage.partnerId) {
      continue;
    }

    const spouseCitizenshipsAtMarriage =
      spouseCitizenships.get(marriage.partnerId) || [];

    const hasSpouseCitizenship = spouseCitizenshipsAtMarriage.some((c) => {
      if (c.country !== country) {
        return false;
      }

      const acquiredBeforeMarriage = isDateBeforeOrEqual(
        c.acquisitionDate,
        marriage.date!
      );

      const notLostBeforeMarriage =
        !c.lossDate || isDateAfter(c.lossDate, marriage.date!);

      return acquiredBeforeMarriage && notLostBeforeMarriage;
    });

    if (hasSpouseCitizenship) {
      // Determine if citizenship is automatic or requires additional steps
      const requiresLanguageTest = rule.marriage.requiresLanguageTest || false;
      const requiresApplication = rule.marriage.requiresApplication || false;
      const isAutomatic = rule.marriage.automatic && !requiresLanguageTest && !requiresApplication;

      const eligibilityRequirements: string[] = [];
      if (requiresLanguageTest) {
        eligibilityRequirements.push("language_test");
      }
      if (requiresApplication) {
        eligibilityRequirements.push("application");
      }
      if (rule.marriage.residencyRequired) {
        eligibilityRequirements.push(`residency_${rule.marriage.residencyRequired}_years`);
      }

      results.push({
        id: uuidv4(),
        ancestorId: ancestor.id,
        country,
        acquisitionDate: marriage.date,
        acquisitionMethod: "marriage",
        status: isAutomatic ? "citizen" : "eligible",
        eligibilityRequirements: eligibilityRequirements.length > 0 ? eligibilityRequirements : undefined,
        isActive: true,
      });
    }
  }

  return results;
};

export const evaluateLossConditions = (
  citizenship: CitizenshipStatus,
  allCitizenships: CitizenshipStatus[],
  rule: CitizenshipRule
): void => {
  if (
    !rule.lossConditions.dualCitizenshipAllowed &&
    rule.lossConditions.losesOnAcquisitionOfOther
  ) {
    // Check if this citizenship acquisition method is exempt from loss
    const exemptMethods = rule.lossConditions.exemptAcquisitionMethods || [];
    if (exemptMethods.includes(citizenship.acquisitionMethod)) {
      return; // This citizenship is exempt from loss on acquisition of other
    }

    const laterCitizenships = allCitizenships.filter(
      (c) =>
        c.id !== citizenship.id &&
        c.ancestorId === citizenship.ancestorId &&
        isDateAfter(c.acquisitionDate, citizenship.acquisitionDate)
    );

    if (laterCitizenships.length > 0) {
      const firstLaterCitizenship = laterCitizenships.reduce((earliest, current) =>
        isDateBefore(current.acquisitionDate, earliest.acquisitionDate)
          ? current
          : earliest
      );

      citizenship.lossDate = firstLaterCitizenship.acquisitionDate;
      citizenship.lossReason = "acquisition_other";
      citizenship.isActive = false;
    }
  }
};

export const evaluateDerivativeNaturalization = (
  ancestor: Ancestor,
  spouseNaturalizations: Map<string, CitizenshipStatus[]>,
  rule: CitizenshipRule,
  country: string
): CitizenshipStatus[] => {
  const results: CitizenshipStatus[] = [];

  if (!rule.derivativeNaturalization || !ancestor.marriages) {
    return results;
  }

  for (const marriage of ancestor.marriages) {
    if (!marriage.partnerId || !marriage.date || !isValidDate(marriage.date)) {
      continue;
    }

    const spouseCitizenships = spouseNaturalizations.get(marriage.partnerId) || [];

    for (const spouseCitizenship of spouseCitizenships) {
      if (spouseCitizenship.country !== country) {
        continue;
      }

      // Only consider naturalizations, not birth citizenships
      if (spouseCitizenship.acquisitionMethod !== "naturalization") {
        continue;
      }

      // Check if naturalization happened after marriage
      const naturalizedAfterMarriage = isDateAfter(
        spouseCitizenship.acquisitionDate,
        marriage.date
      );

      if (!naturalizedAfterMarriage) {
        continue;
      }

      // Check if derivative naturalization applies
      if (rule.derivativeNaturalization.spouseAutomatic) {
        // Check gender restrictions if any
        if (rule.derivativeNaturalization.spouseGenderRestriction) {
          if (ancestor.sex !== rule.derivativeNaturalization.spouseGenderRestriction) {
            continue; // Gender doesn't match restriction
          }
        }

        results.push({
          id: uuidv4(),
          ancestorId: ancestor.id,
          country,
          acquisitionDate: spouseCitizenship.acquisitionDate,
          acquisitionMethod: "naturalization",
          acquisitionDetails: {
            derivedFromSpouse: true,
            spouseCitizenshipId: spouseCitizenship.id,
          },
          status: "citizen",
          isActive: true,
        });
      }
    }
  }

  return results;
};
