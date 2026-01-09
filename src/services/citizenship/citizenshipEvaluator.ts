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
      isActive: true,
    });
  }

  return results;
};

export const evaluateMarriage = (
  ancestor: Ancestor,
  spouseCitizenships: Map<string, CitizenshipStatus[]>,
  rule: CitizenshipRule,
  country: string
): CitizenshipStatus[] => {
  const results: CitizenshipStatus[] = [];

  if (!rule.marriage.enabled || !ancestor.marriages) {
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
      results.push({
        id: uuidv4(),
        ancestorId: ancestor.id,
        country,
        acquisitionDate: marriage.date,
        acquisitionMethod: "marriage",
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
