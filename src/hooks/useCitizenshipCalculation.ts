// Custom hook for calculating citizenship status across family tree

import { useMemo } from "react";
import { Ancestor } from "../types";
import {
  CitizenshipRuleSet,
  FamilyTreeCitizenshipAnalysis,
} from "../types/citizenship";
import { calculateFamilyTreeCitizenships } from "../services/citizenship/citizenshipService";

/**
 * Hook to calculate citizenship status for all ancestors
 * Returns the analysis results and a helper function to get citizenships for a specific ancestor
 */
export const useCitizenshipCalculation = (
  ancestors: Ancestor[],
  ruleCache: Map<string, CitizenshipRuleSet>
): {
  analysis: FamilyTreeCitizenshipAnalysis | null;
  getCitizenships: (ancestorId: string) => {
    countries: string[];
    activeCount: number;
    inactiveCount: number;
  };
} => {
  // Calculate citizenships whenever ancestors or rules change
  const analysis = useMemo(() => {
    if (ancestors.length === 0 || ruleCache.size === 0) {
      return null;
    }

    try {
      return calculateFamilyTreeCitizenships(ancestors, ruleCache);
    } catch (error) {
      console.error("Error calculating citizenships:", error);
      return null;
    }
  }, [ancestors, ruleCache]);

  // Helper function to get citizenship summary for an ancestor
  const getCitizenships = useMemo(
    () => (ancestorId: string) => {
      if (!analysis) {
        return { countries: [], activeCount: 0, inactiveCount: 0 };
      }

      const result = analysis.results.get(ancestorId);
      if (!result) {
        return { countries: [], activeCount: 0, inactiveCount: 0 };
      }

      const activeCitizenships = result.citizenships.filter((c) => c.isActive);
      const inactiveCitizenships = result.citizenships.filter((c) => !c.isActive);

      // Get unique countries from active citizenships
      const countries = Array.from(
        new Set(activeCitizenships.map((c) => c.country))
      );

      return {
        countries,
        activeCount: activeCitizenships.length,
        inactiveCount: inactiveCitizenships.length,
      };
    },
    [analysis]
  );

  return { analysis, getCitizenships };
};
