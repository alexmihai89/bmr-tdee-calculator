// lib/types.ts

export type Sex = "male" | "female";

export type Goal =
  | "light_fat_loss"
  | "moderate_fat_loss"
  | "maintenance"
  | "controlled_muscle_gain";

export type DailyActivityLevel =
  | "very_low"
  | "low"
  | "moderate"
  | "active"
  | "very_active";

export type JobType = "desk" | "mixed" | "standing" | "physical";

export type TrainingType = "strength" | "cardio" | "mixed" | "group_fitness";

export type TrainingIntensity = "light" | "moderate" | "high";

export type WarningLevel = "info" | "caution" | "important";

export type CalorieCalculatorInput = {
  sex: Sex;
  age: number;
  heightCm: number;
  weightKg: number;

  goal: Goal;

  dailyActivityLevel: DailyActivityLevel;
  averageStepsPerDay: number;
  jobType: JobType;

  workoutsPerWeek: number;
  averageWorkoutDurationMinutes: number;
  trainingType: TrainingType;
  trainingIntensity: TrainingIntensity;

  trainingDays?: string[];
};

export type BmrResult = {
  bmr: number;
  formula: "mifflin_st_jeor";
};

export type DailyActivityResult = {
  dailyActivityCalories: number;
  stepsCalories: number;
  jobCalories: number;
  activityLevelCalories: number;
};

export type TrainingResult = {
  averageWorkoutCalories: number;
  weeklyTrainingCalories: number;
  dailyAverageTrainingCalories: number;
};

export type TdeeResult = {
  bmr: number;

  dailyActivityCalories: number;
  stepsCalories: number;
  jobCalories: number;
  activityLevelCalories: number;

  trainingCalories: number;
  averageWorkoutCalories: number;
  weeklyTrainingCalories: number;

  estimatedTdee: number;
};

export type GoalResult = {
  targetCalories: number;
  realisticCalorieRange: {
    min: number;
    max: number;
  };
  calorieDifferenceFromTdee: number;
  calorieDifferencePercent: number;
  estimatedMonthlyWeightChangeKg: number;
  warnings: CalculatorWarning[];
};

export type MacroRange = {
  min: number;
  max: number;
};

export type MacroResult = {
  proteinGrams: number;
  fatGrams: number;
  carbohydrateGrams: number;

  proteinRangeGrams: MacroRange;
  fatRangeGrams: MacroRange;
  carbohydrateRangeGrams: MacroRange;

  proteinCalories: number;
  fatCalories: number;
  carbohydrateCalories: number;

  explanation: string;
};

export type HydrationResult = {
  dailyWaterMlRange: {
    min: number;
    max: number;
  };
  dailyWaterLitersRange: {
    min: number;
    max: number;
  };
  explanation: string;
  adjustmentNote: string;
};

export type CalculatorWarning = {
  level: WarningLevel;
  title: string;
  message: string;
};

export type ExplanationResult = {
  summary: string;
  adjustmentAdvice: string;
  safetyNote: string;
};

export type CalorieCalculatorResult = {
  input: CalorieCalculatorInput;

  bmr: number;
  estimatedTdee: number;

  dailyActivityCalories: number;
  stepsCalories: number;
  jobCalories: number;
  activityLevelCalories: number;

  trainingCalories: number;
  averageWorkoutCalories: number;
  weeklyTrainingCalories: number;

  targetCalories: number;

  realisticCalorieRange: {
    min: number;
    max: number;
  };

  calorieDifferenceFromTdee: number;
  calorieDifferencePercent: number;

  estimatedMonthlyWeightChangeKg: number;

  macros: MacroResult;

  hydration: HydrationResult;

  explanation: ExplanationResult;

  warnings: CalculatorWarning[];
};

export type SelectOption<T extends string> = {
  value: T;
  label: string;
  description?: string;
};

export const GOAL_OPTIONS: SelectOption<Goal>[] = [
  {
    value: "light_fat_loss",
    label: "Slăbire ușoară",
    description: "Deficit mic, potrivit pentru aderență bună pe termen lung.",
  },
  {
    value: "moderate_fat_loss",
    label: "Slăbire moderată",
    description: "Deficit mai clar, dar fără abordări agresive.",
  },
  {
    value: "maintenance",
    label: "Menținere",
    description: "Aport apropiat de consumul estimat zilnic.",
  },
  {
    value: "controlled_muscle_gain",
    label: "Masă musculară controlată",
    description: "Surplus mic, fără bulking agresiv.",
  },
];

export const DAILY_ACTIVITY_OPTIONS: SelectOption<DailyActivityLevel>[] = [
  {
    value: "very_low",
    label: "Foarte redus",
    description:
      "Zi cu foarte puțină mișcare în afara antrenamentelor. Predominant stat jos, deplasări minime.",
  },
  {
    value: "low",
    label: "Redus",
    description:
      "Zi ușoară în afara antrenamentelor. Câteva deplasări, treburi simple, activitate generală redusă.",
  },
  {
    value: "moderate",
    label: "Moderat",
    description:
      "Zi obișnuită cu mișcare moderată în afara antrenamentelor. Include activități zilnice normale, dar nu ședințele de sală.",
  },
  {
    value: "active",
    label: "Activ",
    description:
      "Zi activă în afara antrenamentelor. Mai multe deplasări, multă mișcare ușoară sau activitate constantă pe parcursul zilei.",
  },
  {
    value: "very_active",
    label: "Foarte activ",
    description:
      "Zi foarte activă în afara antrenamentelor. Multe deplasări, activitate fizică ușoară sau moderată pe parcursul zilei. Nu include antrenamentele structurate.",
  },
];

export const JOB_TYPE_OPTIONS: SelectOption<JobType>[] = [
  {
    value: "desk",
    label: "Birou",
    description: "Predominant stat jos.",
  },
  {
    value: "mixed",
    label: "Mixt",
    description: "Combinație între stat jos, mers și activitate ușoară.",
  },
  {
    value: "standing",
    label: "Mult stat în picioare",
    description:
      "Muncă în picioare, cu mișcare ușoară. Pașii introduși trebuie să includă și pașii făcuți la job.",
  },
  {
    value: "physical",
    label: "Fizic",
    description:
      "Muncă fizică sau activitate solicitantă. Calculatorul ajustează suprapunerea cu pașii introduși.",
  },
];

export const TRAINING_TYPE_OPTIONS: SelectOption<TrainingType>[] = [
  {
    value: "strength",
    label: "Forță",
    description: "Antrenament cu greutăți, aparate sau exerciții de rezistență.",
  },
  {
    value: "cardio",
    label: "Cardio",
    description: "Alergare, bicicletă, eliptică, mers intens sau similar.",
  },
  {
    value: "mixed",
    label: "Mixt",
    description: "Combinație între forță și cardio.",
  },
  {
    value: "group_fitness",
    label: "Clase / group fitness",
    description: "Clase de grup, circuit, funcțional sau aerobic.",
  },
];

export const TRAINING_INTENSITY_OPTIONS: SelectOption<TrainingIntensity>[] = [
  {
    value: "light",
    label: "Ușoară",
    description: "Efort confortabil, respirație controlată.",
  },
  {
    value: "moderate",
    label: "Moderată",
    description: "Efort clar, dar sustenabil.",
  },
  {
    value: "high",
    label: "Ridicată",
    description: "Efort solicitant, intensitate mare sau pauze mai dese.",
  },
];
