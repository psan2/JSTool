// Test cases for citizenship calculation using UK rules
import ukRulesJson from "../../../data/citizenship-rules/uk.json";
import { Ancestor } from "../../../types";
import { CitizenshipRuleSet } from "../../../types/citizenship";
import { calculateFamilyTreeCitizenships } from "../citizenshipService";

const ukRules = ukRulesJson as CitizenshipRuleSet;

describe("CitizenshipService - UK Rules", () => {
  let ruleCache: Map<string, CitizenshipRuleSet>;

  beforeEach(() => {
    ruleCache = new Map();
    ruleCache.set(ukRules.country, ukRules);
  });

  test("Person born in UK in 1985 should have UK citizenship", () => {
    const ancestors: Ancestor[] = [
      {
        id: "person1",
        firstName: "John",
        lastName: "Smith",
        generation: 0,
        birth: {
          date: { year: 1985, month: 6, day: 15 },
          country: "United Kingdom",
        },
        createdAt: Date.now(),
        updatedAt: Date.now(),
      },
    ];

    const analysis = calculateFamilyTreeCitizenships(ancestors, ruleCache);
    const result = analysis.results.get("person1");

    expect(result).toBeDefined();
    expect(result?.citizenships).toHaveLength(1);
    expect(result?.citizenships[0].country).toBe("United Kingdom");
    expect(result?.citizenships[0].acquisitionMethod).toBe("birth_jus_soli");
    expect(result?.citizenships[0].isActive).toBe(true);
  });
});
