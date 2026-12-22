// lib/explanationEngine.ts

import type {
  CalorieCalculatorInput,
  ExplanationResult,
  Goal,
} from "./types";

type ExplanationInput = {
  input: CalorieCalculatorInput;
  estimatedTdee: number;
  targetCalories: number;
  estimatedMonthlyWeightChangeKg: number;
};

function getGoalLabel(goal: Goal): string {
  if (goal === "light_fat_loss") {
    return "slăbire ușoară";
  }

  if (goal === "moderate_fat_loss") {
    return "slăbire moderată";
  }

  if (goal === "maintenance") {
    return "menținere";
  }

  return "masă musculară controlată";
}

function buildSummary(input: ExplanationInput): string {
  const goalLabel = getGoalLabel(input.input.goal);

  if (input.input.goal === "maintenance") {
    return `Estimarea ta de menținere este de aproximativ ${input.estimatedTdee} kcal pe zi. Pentru obiectivul de ${goalLabel}, ținta recomandată rămâne aproape de acest nivel, cu un interval flexibil pentru zile mai active sau mai ușoare.`;
  }

  if (
    input.input.goal === "light_fat_loss" ||
    input.input.goal === "moderate_fat_loss"
  ) {
    const monthlyChange = Math.abs(input.estimatedMonthlyWeightChangeKg);

    return `Pentru obiectivul de ${goalLabel}, ținta recomandată este de aproximativ ${input.targetCalories} kcal pe zi. Pe baza acestei estimări, ritmul teoretic de scădere poate fi în jur de ${monthlyChange} kg pe lună, dar rezultatul real poate varia în funcție de aderență, retenție de apă, somn, stres și nivelul real de activitate.`;
  }

  const monthlyChange = Math.abs(input.estimatedMonthlyWeightChangeKg);

  return `Pentru obiectivul de ${goalLabel}, ținta recomandată este de aproximativ ${input.targetCalories} kcal pe zi. Surplusul este intenționat moderat, pentru a susține progresul fără o creștere agresivă a greutății corporale. Ritmul estimativ de ${monthlyChange} kg pe lună se referă la greutatea corporală totală, nu exclusiv la masa musculară. O parte din variație poate veni din glicogen, apă și conținut digestiv.`;
}

function buildAdjustmentAdvice(): string {
  return "Folosește acest rezultat ca punct de pornire timp de 2-3 săptămâni. Urmărește media greutății, circumferințele, energia, performanța la antrenamente și cât de ușor poți respecta planul. Dacă greutatea nu se mișcă în direcția dorită, ajustează cu 100-200 kcal pe zi.";
}

function buildSafetyNote(): string {
  return "Calculatorul oferă estimări, nu diagnostic medical. Dacă există diabet, sarcină, afecțiuni metabolice, tratamente medicale, tulburări alimentare sau simptome neobișnuite, este recomandat consult cu medic sau nutriționist.";
}

export function buildExplanation(input: ExplanationInput): ExplanationResult {
  return {
    summary: buildSummary(input),
    adjustmentAdvice: buildAdjustmentAdvice(),
    safetyNote: buildSafetyNote(),
  };
}
