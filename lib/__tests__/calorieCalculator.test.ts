import { describe, expect, it } from "vitest";
import { calculateCalories } from "../calorieCalculator";
import { DEFAULT_INPUT } from "../inputSerialization";
import type { CalorieCalculatorInput } from "../types";

describe("calculateCalories", () => {
  it("produces a coherent result for the default profile", () => {
    const result = calculateCalories(DEFAULT_INPUT);

    expect(result.bmr).toBe(1755);
    expect(result.estimatedTdee).toBe(2517);
    expect(result.targetCalories).toBe(2265);
    expect(result.macros.carbohydrateGrams).toBeGreaterThan(0);
    expect(result.warnings).toHaveLength(0);
  });

  it("derives hydration from body weight", () => {
    const result = calculateCalories(DEFAULT_INPUT);

    expect(result.hydration.dailyWaterLitersRange.min).toBe(2.4);
    expect(result.hydration.dailyWaterLitersRange.max).toBe(3.2);
  });

  it("flags an implausibly high TDEE", () => {
    const extremeInput: CalorieCalculatorInput = {
      sex: "male",
      age: 30,
      heightCm: 190,
      weightKg: 250,
      goal: "maintenance",
      dailyActivityLevel: "very_active",
      averageStepsPerDay: 40000,
      jobType: "physical",
      workoutsPerWeek: 14,
      averageWorkoutDurationMinutes: 240,
      trainingType: "cardio",
      trainingIntensity: "high",
    };

    const result = calculateCalories(extremeInput);

    expect(result.estimatedTdee).toBeGreaterThan(6000);
    expect(result.warnings.map((warning) => warning.title)).toContain(
      "Valori neobișnuit de mari"
    );
  });
});
