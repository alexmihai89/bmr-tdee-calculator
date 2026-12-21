import { describe, expect, it } from "vitest";
import {
  calculateDailyActivity,
  calculateStepsCalories,
  getActivityOverlapFactor,
  getJobStepOverlapFactor,
  validateActivityInput,
} from "../activityEngine";

describe("calculateStepsCalories", () => {
  it("scales with weight and step count", () => {
    expect(
      calculateStepsCalories({ weightKg: 80, averageStepsPerDay: 8000 })
    ).toBe(288);
  });

  it("clamps implausibly high step counts to 40000", () => {
    expect(
      calculateStepsCalories({ weightKg: 80, averageStepsPerDay: 50000 })
    ).toBe(
      calculateStepsCalories({ weightKg: 80, averageStepsPerDay: 40000 })
    );
  });
});

describe("getJobStepOverlapFactor", () => {
  it("does not discount the job when steps are low", () => {
    expect(getJobStepOverlapFactor(3000)).toBe(1);
  });

  it("discounts the job more as steps rise", () => {
    expect(getJobStepOverlapFactor(8000)).toBe(0.6);
    expect(getJobStepOverlapFactor(16000)).toBe(0.25);
  });
});

describe("getActivityOverlapFactor", () => {
  it("never discounts a very low activity level", () => {
    expect(
      getActivityOverlapFactor({
        averageStepsPerDay: 20000,
        jobType: "physical",
        dailyActivityLevel: "very_low",
      })
    ).toBe(1);
  });

  it("discounts a mixed job less than an active job at the same steps", () => {
    const mixed = getActivityOverlapFactor({
      averageStepsPerDay: 8000,
      jobType: "mixed",
      dailyActivityLevel: "moderate",
    });
    const active = getActivityOverlapFactor({
      averageStepsPerDay: 8000,
      jobType: "physical",
      dailyActivityLevel: "moderate",
    });

    expect(mixed).toBeGreaterThan(active);
  });
});

describe("calculateDailyActivity", () => {
  it("sums steps, activity level and job for the default profile", () => {
    const result = calculateDailyActivity({
      weightKg: 80,
      dailyActivityLevel: "moderate",
      averageStepsPerDay: 8000,
      jobType: "mixed",
    });

    expect(result.stepsCalories).toBe(288);
    expect(result.activityLevelCalories).toBe(210);
    expect(result.jobCalories).toBe(58);
    expect(result.dailyActivityCalories).toBe(556);
  });
});

describe("validateActivityInput", () => {
  it("rejects a non-positive weight", () => {
    expect(() =>
      validateActivityInput({
        weightKg: 0,
        dailyActivityLevel: "moderate",
        averageStepsPerDay: 8000,
        jobType: "mixed",
      })
    ).toThrow();
  });

  it("rejects step counts above the supported maximum", () => {
    expect(() =>
      validateActivityInput({
        weightKg: 80,
        dailyActivityLevel: "moderate",
        averageStepsPerDay: 50000,
        jobType: "mixed",
      })
    ).toThrow();
  });
});
