// Test for Italian citizenship scenarios including marriage and naturalization

import { Ancestor } from "../../../types";
import { CitizenshipRuleSet } from "../../../types/citizenship";
import * as service from "../citizenshipService";
import italianRules from "../../../data/citizenship-rules/italy.json";
import usRules from "../../../data/citizenship-rules/united-states.json";

describe("Italian Citizenship Scenarios", () => {
  let ruleCache: Map<string, CitizenshipRuleSet>;

  beforeEach(() => {
    ruleCache = new Map();
    service.loadRulesSync(italianRules as CitizenshipRuleSet, ruleCache);
    service.loadRulesSync(usRules as CitizenshipRuleSet, ruleCache);
  });

  test("Maria born in Italy should not get duplicate citizenship via marriage to Italian", () => {
    const filippo: Ancestor = {
      id: "filippo",
      firstName: "Filippo",
      generation: 1,
      sex: "male",
      birth: {
        date: { year: 1885, month: 1, day: 1 },
        country: "Italy",
      },
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    const maria: Ancestor = {
      id: "maria",
      firstName: "Maria",
      generation: 1,
      sex: "female",
      birth: {
        date: { year: 1887, month: 1, day: 1 },
        country: "Italy",
      },
      marriages: [
        {
          partnerId: "filippo",
          date: { year: 1910, month: 6, day: 15 },
        },
      ],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    const ancestors = [filippo, maria];
    const analysis = service.calculateFamilyTreeCitizenships(ancestors, ruleCache);

    const mariaCitizenships = analysis.results.get("maria")?.citizenships || [];
    const italianCitizenships = mariaCitizenships.filter(c => c.country === "Italy");

    // Maria should have exactly ONE Italian citizenship (from birth)
    expect(italianCitizenships.length).toBe(1);
    expect(italianCitizenships[0].acquisitionMethod).toBe("birth_jus_soli");
    expect(italianCitizenships[0].acquisitionDate.year).toBe(1887);
  });

  test("Maria should NOT lose Italian citizenship when marrying Italian Filippo", () => {
    const filippo: Ancestor = {
      id: "filippo",
      firstName: "Filippo",
      generation: 1,
      sex: "male",
      birth: {
        date: { year: 1885, month: 1, day: 1 },
        country: "Italy",
      },
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    const maria: Ancestor = {
      id: "maria",
      firstName: "Maria",
      generation: 1,
      sex: "female",
      birth: {
        date: { year: 1887, month: 1, day: 1 },
        country: "Italy",
      },
      marriages: [
        {
          partnerId: "filippo",
          date: { year: 1910, month: 6, day: 15 },
        },
      ],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    const ancestors = [filippo, maria];
    const analysis = service.calculateFamilyTreeCitizenships(ancestors, ruleCache);

    const mariaCitizenships = analysis.results.get("maria")?.citizenships || [];
    const italianCitizenship = mariaCitizenships.find(c => c.country === "Italy");

    // Maria should still have Italian citizenship (not lost)
    expect(italianCitizenship).toBeDefined();
    expect(italianCitizenship?.isActive).toBe(true);
    expect(italianCitizenship?.lossDate).toBeUndefined();
  });

  test("Maria should get derivative US citizenship when Filippo naturalizes (1907-1922 rules)", () => {
    const filippo: Ancestor = {
      id: "filippo",
      firstName: "Filippo",
      generation: 1,
      sex: "male",
      birth: {
        date: { year: 1885, month: 1, day: 1 },
        country: "Italy",
      },
      naturalizations: [
        {
          country: "United States",
          date: { year: 1915, month: 3, day: 15 },
        },
      ],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    const maria: Ancestor = {
      id: "maria",
      firstName: "Maria",
      generation: 1,
      sex: "female",
      birth: {
        date: { year: 1887, month: 1, day: 1 },
        country: "Italy",
      },
      marriages: [
        {
          partnerId: "filippo",
          date: { year: 1910, month: 6, day: 15 },
        },
      ],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    const ancestors = [filippo, maria];
    const analysis = service.calculateFamilyTreeCitizenships(ancestors, ruleCache);

    const mariaCitizenships = analysis.results.get("maria")?.citizenships || [];
    const usCitizenship = mariaCitizenships.find(c => c.country === "United States");

    // Maria should have US citizenship via derivative naturalization
    expect(usCitizenship).toBeDefined();
    expect(usCitizenship?.acquisitionMethod).toBe("naturalization");
    expect(usCitizenship?.acquisitionDate.year).toBe(1915);
    expect(usCitizenship?.acquisitionDetails?.derivedFromSpouse).toBe(true);
  });

  test("Birth citizenship should be exempt from loss when acquiring other citizenship", () => {
    const person: Ancestor = {
      id: "person1",
      firstName: "Test",
      lastName: "Person",
      generation: 1,
      sex: "male",
      birth: {
        date: { year: 1880, month: 1, day: 1 },
        country: "Italy",
      },
      naturalizations: [
        {
          country: "United States",
          date: { year: 1920, month: 6, day: 1 },
        },
      ],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    const ancestors = [person];
    const analysis = service.calculateFamilyTreeCitizenships(ancestors, ruleCache);

    const citizenships = analysis.results.get("person1")?.citizenships || [];
    const italianCitizenship = citizenships.find(c => c.country === "Italy");
    const usCitizenship = citizenships.find(c => c.country === "United States");

    // Italian citizenship should NOT be lost (birth citizenship is exempt)
    expect(italianCitizenship).toBeDefined();
    expect(italianCitizenship?.isActive).toBe(true);
    expect(italianCitizenship?.lossDate).toBeUndefined();

    // US citizenship should be acquired
    expect(usCitizenship).toBeDefined();
    expect(usCitizenship?.isActive).toBe(true);
  });

  test("Post-1992 marriage to Italian should grant eligible status (not citizen)", () => {
    const italianGrandparent: Ancestor = {
      id: "grandparent1",
      firstName: "Giuseppe",
      generation: 2,
      sex: "male",
      birth: {
        date: { year: 1900, month: 1, day: 1 },
        country: "Italy",
      },
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    const italianSpouse: Ancestor = {
      id: "spouse1",
      firstName: "Giovanni",
      generation: 1,
      sex: "male",
      parentIds: ["grandparent1"],
      birth: {
        date: { year: 1990, month: 1, day: 1 },
        country: "Italy",
      },
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    const foreignPerson: Ancestor = {
      id: "person3",
      firstName: "Jane",
      generation: 1,
      sex: "female",
      birth: {
        date: { year: 1992, month: 1, day: 1 },
        country: "United States",
      },
      marriages: [
        {
          partnerId: "spouse1",
          date: { year: 2018, month: 6, day: 15 },
        },
      ],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    const ancestors = [italianGrandparent, italianSpouse, foreignPerson];
    const analysis = service.calculateFamilyTreeCitizenships(ancestors, ruleCache);

    const personCitizenships = analysis.results.get("person3")?.citizenships || [];
    const italianCitizenship = personCitizenships.find(c => c.country === "Italy");

    // Person should have ELIGIBLE status (not citizen) due to language test requirement
    expect(italianCitizenship).toBeDefined();
    expect(italianCitizenship?.status).toBe("eligible");
    expect(italianCitizenship?.eligibilityRequirements).toContain("language_test");
    expect(italianCitizenship?.eligibilityRequirements).toContain("application");
    expect(italianCitizenship?.eligibilityRequirements).toContain("residency_2_years");
  });

  test("Naturalized citizenship should be lost when acquiring other citizenship (pre-1948)", () => {
    const person: Ancestor = {
      id: "person2",
      firstName: "Test",
      lastName: "Person 2",
      generation: 1,
      sex: "male",
      birth: {
        date: { year: 1880, month: 1, day: 1 },
        country: "France",
      },
      naturalizations: [
        {
          country: "Italy",
          date: { year: 1915, month: 1, day: 1 },
        },
        {
          country: "United States",
          date: { year: 1920, month: 6, day: 1 },
        },
      ],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    const ancestors = [person];
    const analysis = service.calculateFamilyTreeCitizenships(ancestors, ruleCache);

    const citizenships = analysis.results.get("person2")?.citizenships || [];
    const italianCitizenship = citizenships.find(c => c.country === "Italy");
    const usCitizenship = citizenships.find(c => c.country === "United States");

    // Italian citizenship SHOULD be lost (naturalized citizenship is NOT exempt)
    expect(italianCitizenship).toBeDefined();
    expect(italianCitizenship?.isActive).toBe(false);
    expect(italianCitizenship?.lossDate).toBeDefined();
    expect(italianCitizenship?.lossReason).toBe("acquisition_other");

    // US citizenship should be acquired
    expect(usCitizenship).toBeDefined();
    expect(usCitizenship?.isActive).toBe(true);
  });
});
