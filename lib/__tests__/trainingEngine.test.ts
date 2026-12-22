import { describe, expect, it } from "vitest";
import {
  calculateAverageWorkoutCalories,
  calculateTrainingCalories,
  validateTrainingInput,
} from "../trainingEngine";

describe("calculateAverageWorkoutCalories", () => {
  it("scales with weight, duration, type and intensity", () => {
    expect(
      calculateAverageWorkoutCalories({
        weightKg: 80,
        averageWorkoutDurationMinutes: 60,
        trainingType: "strength",
        trainingIntensity: "moderate",
      })
    ).toBe(360);
  });
});

describe("calculateTrainingCalories", () => {
  it("computes the weekly total and the daily average", () => {
    const result = calculateTrainingCalories({
      weightKg: 80,
      workoutsPerWeek: 4,
      averageWorkoutDurationMinutes: 60,
      trainingType: "strength",
      trainingIntensity: "moderate",
    });

    expect(result.averageWorkoutCalories).toBe(360);
    expect(result.weeklyTrainingCalories).toBe(1440);
    expect(result.dailyAverageTrainingCalories).toBe(206);
  });

  it("returns zeros when there are no workouts", () => {
    const result = calculateTrainingCalories({
      weightKg: 80,
      workoutsPerWeek: 0,
      averageWorkoutDurationMinutes: 0,
      trainingType: "strength",
      trainingIntensity: "moderate",
    });

    expect(result.averageWorkoutCalories).toBe(0);
    expect(result.weeklyTrainingCalories).toBe(0);
    expect(result.dailyAverageTrainingCalories).toBe(0);
  });
});

describe("validateTrainingInput", () => {
  it("rejects too many workouts and overlong sessions", () => {
    expect(() =>
      validateTrainingInput({
        weightKg: 80,
        workoutsPerWeek: 20,
        averageWorkoutDurationMinutes: 60,
        trainingType: "strength",
        trainingIntensity: "moderate",
      })
    ).toThrow();

    expect(() =>
      validateTrainingInput({
        weightKg: 80,
        workoutsPerWeek: 4,
        averageWorkoutDurationMinutes: 300,
        trainingType: "strength",
        trainingIntensity: "moderate",
      })
    ).toThrow();
  });
});
