// Citizenship-related types for parsing and tracking citizenship inheritance

import { PartialDate } from "../types";

/**
 * Represents a citizenship status for an ancestor
 */
export interface CitizenshipStatus {
  id: string;
  ancestorId: string;
  country: string;
  acquisitionDate: PartialDate;
  acquisitionMethod:
    | "birth_jus_soli"
    | "birth_jus_sanguinis"
    | "naturalization"
    | "marriage"
    | "adoption"
    | "registration";
  acquisitionDetails?: {
    parentCitizenshipIds?: string[]; // Which parent citizenships enabled this
    bornInCountry?: boolean;
    registeredByAge?: number;
    derivedFromSpouse?: boolean; // Derivative naturalization from spouse
    spouseCitizenshipId?: string; // Which spouse citizenship enabled this
  };
  status: "citizen" | "eligible"; // "citizen" = automatic, "eligible" = requires additional steps
  eligibilityRequirements?: string[]; // e.g., ["language_test", "residency_2_years"]
  lossDate?: PartialDate;
  lossReason?:
    | "renunciation"
    | "acquisition_other"
    | "failure_to_register"
    | "other";
  isActive: boolean; // Computed based on acquisition/loss dates
}

/**
 * Complete set of citizenship rules for a country
 */
export interface CitizenshipRuleSet {
  country: string;
  rules: CitizenshipRule[];
}

/**
 * Citizenship rules for a specific time period
 */
export interface CitizenshipRule {
  effectiveFrom: PartialDate; // When this rule came into effect
  effectiveTo?: PartialDate | null; // When it was superseded (null = still active)

  // Birth in country rules
  jusSoli: {
    enabled: boolean;
    exceptions?: string[]; // e.g., "diplomatic_parents", "enemy_occupation"
  };

  // Descent rules
  jusSanguinis: {
    enabled: boolean;
    parentRequirements: {
      minimumParents: 1 | 2; // How many parents must be citizens
      fatherOnly?: boolean; // Historical gender discrimination
      motherOnly?: boolean;
      mustBeMarried?: boolean; // Parents must be married for transmission
      parentMustBeBornInCountry?: boolean; // Parent must be citizen by birth, not descent
    };
    generationLimit?: number; // Max generations of descent (e.g., UK has limits)
    registrationRequired?: {
      required: boolean;
      beforeAge?: number; // Must register before this age
    };
  };

  // Naturalization rules
  naturalization: {
    enabled: boolean;
    residencyYears?: number;
  };

  // Marriage rules
  marriage: {
    enabled: boolean;
    automatic?: boolean; // Automatic upon marriage vs requires application
    residencyRequired?: number;
    requiresLanguageTest?: boolean; // Requires language proficiency test
    requiresApplication?: boolean; // Requires formal application (not automatic)
  };

  // Loss conditions
  lossConditions: {
    dualCitizenshipAllowed: boolean;
    losesOnAcquisitionOfOther?: boolean;
    losesOnExtendedAbsence?: {
      years: number;
      exceptions?: string[];
    };
    // Specific loss triggers
    losesOnMarriageToForeigner?: boolean; // Some countries had this rule
    losesOnSpouseNaturalization?: boolean; // Derivative loss
    exemptAcquisitionMethods?: string[]; // Methods that don't trigger loss (e.g., "birth_jus_soli")
  };

  // Derivative naturalization (spouse/children automatically naturalized)
  derivativeNaturalization?: {
    spouseAutomatic?: boolean; // Spouse automatically naturalized
    spouseGenderRestriction?: 'male' | 'female'; // Only certain gender gets derivative
    childrenAutomatic?: boolean; // Minor children automatically naturalized
    childrenMaxAge?: number; // Maximum age for automatic naturalization
  };
}

/**
 * Result of citizenship calculation for an ancestor
 */
export interface CitizenshipCalculationResult {
  ancestorId: string;
  citizenships: CitizenshipStatus[];
  errors?: string[];
  warnings?: string[];
}

/**
 * Complete citizenship analysis for a family tree
 */
export interface FamilyTreeCitizenshipAnalysis {
  results: Map<string, CitizenshipCalculationResult>;
  calculatedAt: number;
}
