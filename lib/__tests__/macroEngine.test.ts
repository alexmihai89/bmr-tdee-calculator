import { describe, expect, it } from "vitest";
import { calculateMacros } from "../macroEngine";

describe("calculateMacros", () => {
  it("sets protein and fat per kg and fills the rest with carbs", () => {
    const result = calculateMacros({
      weightKg: 80,
      targetCalories: 2265,
      goal: "light_fat_loss",
      workoutsPerWeek: 4,
    });

    expect(result.proteinGrams).toBe(152);
    expect(result.fatGrams).toBe(68);
    expect(result.carbohydrateGrams).toBe(261);
    expect(result.proteinRangeGrams).toEqual({ min: 136, max: 168 });
  });

  it("clamps carbohydrates to zero when protein and fat exceed the target", () => {
    const result = calculateMacros({
      weightKg: 40,
      targetCalories: 500,
      goal: "moderate_fat_loss",
      workoutsPerWeek: 4,
    });

    expect(result.carbohydrateGrams).toBe(0);
  });

  it("rejects a non-positive weight or target", () => {
    expect(() =>
      calculateMacros({
        weightKg: 0,
        targetCalories: 2000,
        goal: "maintenance",
        workoutsPerWeek: 3,
      })
    ).toThrow();

    expect(() =>
      calculateMacros({
        weightKg: 80,
        targetCalories: 0,
        goal: "maintenance",
        workoutsPerWeek: 3,
      })
    ).toThrow();
  });
});
