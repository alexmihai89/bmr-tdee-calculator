import { describe, expect, it } from "vitest";
import {
  calculateBmr,
  calculateMifflinStJeorBmr,
  validateBmrInput,
} from "../bmrEngine";

describe("calculateMifflinStJeorBmr", () => {
  it("uses the male Mifflin-St Jeor offset (+5)", () => {
    expect(
      calculateMifflinStJeorBmr({
        sex: "male",
        age: 35,
        heightCm: 180,
        weightKg: 80,
      })
    ).toBe(1755);
  });

  it("uses the female Mifflin-St Jeor offset (-161)", () => {
    expect(
      calculateMifflinStJeorBmr({
        sex: "female",
        age: 35,
        heightCm: 180,
        weightKg: 80,
      })
    ).toBe(1589);
  });
});

describe("calculateBmr", () => {
  it("returns the Mifflin-St Jeor formula marker", () => {
    const result = calculateBmr({
      sex: "male",
      age: 35,
      heightCm: 180,
      weightKg: 80,
    });

    expect(result.bmr).toBe(1755);
    expect(result.formula).toBe("mifflin_st_jeor");
  });
});

describe("validateBmrInput", () => {
  it("rejects an invalid sex", () => {
    expect(() =>
      validateBmrInput({
        // @ts-expect-error intentionally invalid
        sex: "other",
        age: 30,
        heightCm: 180,
        weightKg: 80,
      })
    ).toThrow();
  });

  it("rejects an age outside the supported range", () => {
    expect(() =>
      validateBmrInput({ sex: "male", age: 10, heightCm: 180, weightKg: 80 })
    ).toThrow();
  });

  it("rejects an out-of-range height and weight", () => {
    expect(() =>
      validateBmrInput({ sex: "male", age: 30, heightCm: 300, weightKg: 80 })
    ).toThrow();
    expect(() =>
      validateBmrInput({ sex: "male", age: 30, heightCm: 180, weightKg: 20 })
    ).toThrow();
  });
});
