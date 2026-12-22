import { describe, expect, it } from "vitest";
import { calculateGoalTarget, validateGoalInput } from "../goalEngine";

describe("calculateGoalTarget", () => {
  it("applies a 10% deficit for light fat loss", () => {
    const result = calculateGoalTarget({
      goal: "light_fat_loss",
      estimatedTdee: 2517,
      bmr: 1755,
    });

    expect(result.targetCalories).toBe(2265);
    expect(result.calorieDifferencePercent).toBe(-10);
    expect(result.estimatedMonthlyWeightChangeKg).toBe(-1);
    expect(result.warnings).toHaveLength(0);
  });

  it("keeps maintenance at TDEE with a symmetric range", () => {
    const result = calculateGoalTarget({
      goal: "maintenance",
      estimatedTdee: 2000,
      bmr: 1600,
    });

    expect(result.targetCalories).toBe(2000);
    expect(result.realisticCalorieRange.min).toBe(1900);
    expect(result.realisticCalorieRange.max).toBe(2100);
  });

  it("warns when the target drops below BMR and gets very low", () => {
    const result = calculateGoalTarget({
      goal: "moderate_fat_loss",
      estimatedTdee: 1500,
      bmr: 1600,
    });

    const titles = result.warnings.map((warning) => warning.title);

    expect(titles).toContain("Ținta calorică este sub BMR");
    expect(titles).toContain("Ținta calorică joasă");
  });
});

describe("validateGoalInput", () => {
  it("rejects a non-positive TDEE or BMR", () => {
    expect(() =>
      validateGoalInput({ goal: "maintenance", estimatedTdee: 0, bmr: 1600 })
    ).toThrow();
    expect(() =>
      validateGoalInput({ goal: "maintenance", estimatedTdee: 2000, bmr: 0 })
    ).toThrow();
  });
});
