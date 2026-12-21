// components/CalculatorForm.tsx

"use client";

import { useEffect, useId, useRef, useState } from "react";
import { CalculatorResults } from "@/components/CalculatorResults";
import { MinimalIcon } from "@/components/MinimalIcon";
import { calculateCalories } from "@/lib/calorieCalculator";
import { formatSteps } from "@/lib/formatters";
import {
  DEFAULT_INPUT,
  normalizeStoredInput,
  parseInputFromQuery,
} from "@/lib/inputSerialization";
import type {
  CalorieCalculatorInput,
  CalorieCalculatorResult,
  DailyActivityLevel,
  Goal,
  JobType,
  Sex,
  TrainingIntensity,
  TrainingType,
} from "@/lib/types";

import {
  DAILY_ACTIVITY_OPTIONS,
  GOAL_OPTIONS,
  JOB_TYPE_OPTIONS,
  TRAINING_INTENSITY_OPTIONS,
  TRAINING_TYPE_OPTIONS,
} from "@/lib/types";

const initialInput: CalorieCalculatorInput = DEFAULT_INPUT;

const lastInputStorageKey = "am-calorie-calculator-last-input";

const FORM_SECTIONS = [
  { id: "sec-personal", label: "01 Date" },
  { id: "sec-goal", label: "02 Obiectiv" },
  { id: "sec-activity", label: "03 Activitate" },
  { id: "sec-training", label: "04 Antrenamente" },
];

// Peste aceste valori, un input singular sau combinat pare neobisnuit de mare.
// Semnalam doar ca hint vizual (nu schimbam niciun calcul).
const HIGH_STEPS_HINT_THRESHOLD = 25000;
const HIGH_TRAINING_MINUTES_PER_WEEK_HINT_THRESHOLD = 900;

/**
 * Resolves the input to start from: a shared link wins, then the last saved
 * input on this device, then the defaults. Runs once, client-side; the form
 * is gated behind the client-only disclaimer, so there is no SSR mismatch.
 */
function resolveInitialInput(): {
  input: CalorieCalculatorInput;
  isUserData: boolean;
} {
  if (typeof window === "undefined") {
    return { input: initialInput, isUserData: false };
  }

  const fromQuery = parseInputFromQuery(window.location.search);

  if (fromQuery) {
    return { input: fromQuery, isUserData: true };
  }

  try {
    const saved = window.localStorage.getItem(lastInputStorageKey);

    if (saved) {
      const parsed = normalizeStoredInput(JSON.parse(saved));

      if (parsed) {
        return { input: parsed, isUserData: true };
      }
    }
  } catch {
    // Ignore storage/parse errors and fall back to defaults.
  }

  return { input: initialInput, isUserData: false };
}

const stepPresets = [
  {
    label: "Sedentar",
    value: 3000,
    description: "foarte puțină mișcare",
  },
  {
    label: "Zi obișnuită",
    value: 5000,
    description: "sedentar, dar cu deplasări normale",
  },
  {
    label: "Moderat activ",
    value: 7500,
    description: "mișcare constantă în timpul zilei",
  },
  {
    label: "Activ",
    value: 10000,
    description: "multe deplasări zilnice",
  },
];

const trainingTypeGuidance: Record<TrainingType, string> = {
  strength:
    "Forță: sală, aparate, gantere, haltere, exerciții cu greutatea corpului. Include pauze între serii și consumul este de obicei moderat.",
  cardio:
    "Cardio: alergare, bicicletă, eliptică, rowing, mers intens. De obicei are consum mai constant pe durata antrenamentului.",
  mixed:
    "Mixt: combinație între forță și cardio în aceeași ședință. Potrivit pentru antrenamente clasice de sală cu final cardio sau circuite moderate.",
  group_fitness:
    "Clase / group fitness: clase de grup, funcțional, aerobic, cycling, circuit. Consumul poate varia mult în funcție de format și ritm.",
};

const trainingIntensityGuidance: Record<TrainingIntensity, string> = {
  light:
    "Ușoară: poți vorbi relativ ușor, pauzele sunt confortabile, nu simți că te apropii de limită.",
  moderate:
    "Moderată: efort clar, respirație mai intensă, dar poți susține antrenamentul fără să te epuizezi.",
  high:
    "Ridicată: efort greu, respirație puternică, pauze mai necesare, senzație clară de solicitare mare.",
};

function SectionHeader({
  id,
  number,
  title,
  description,
}: {
  id?: string;
  number: string;
  title: string;
  description: string;
}) {
  return (
    <div
      id={id}
      className="scroll-mt-24 rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm"
    >
      <div className="flex items-start gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-600 text-sm font-semibold text-white">
          {number}
        </div>

        <div>
          <h3 className="text-base font-semibold text-neutral-950">{title}</h3>

          <p className="mt-1 text-xs leading-5 text-neutral-500">
            {description}
          </p>
        </div>
      </div>
    </div>
  );
}

function formatFieldNumber(value: number): string {
  return Number.isInteger(value)
    ? String(value)
    : String(value).replace(".", ",");
}

function NumberField({
  label,
  value,
  onChange,
  min,
  max,
  suffix,
  helperText,
  allowDecimal = false,
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  suffix?: string;
  helperText?: string;
  allowDecimal?: boolean;
}) {
  const [draftValue, setDraftValue] = useState(formatFieldNumber(value));
  const [adjustmentNote, setAdjustmentNote] = useState<string | null>(null);
  const [lastSyncedValue, setLastSyncedValue] = useState(value);

  const fieldId = useId();
  const helperId = `${fieldId}-helper`;
  const noteId = `${fieldId}-note`;

  // Sync the external value into the draft (e.g. on reset) without an effect.
  if (value !== lastSyncedValue) {
    setLastSyncedValue(value);
    setDraftValue(formatFieldNumber(value));
  }

  function parseDraft(raw: string): number {
    return Number(raw.replace(",", "."));
  }

  function handleChange(rawValue: string) {
    const sanitized = allowDecimal
      ? rawValue.replace(/[^\d.,]/g, "").replace(/([.,]).*?([.,])/g, "$1")
      : rawValue.replace(/[^\d]/g, "");

    setDraftValue(sanitized);

    if (adjustmentNote) {
      setAdjustmentNote(null);
    }

    if (sanitized === "" || sanitized === "," || sanitized === ".") {
      return;
    }

    const numericValue = parseDraft(sanitized);

    if (!Number.isFinite(numericValue)) {
      return;
    }

    onChange(numericValue);
  }

  function handleBlur() {
    if (draftValue === "" || draftValue === "," || draftValue === ".") {
      const fallbackValue = min ?? 0;
      setDraftValue(formatFieldNumber(fallbackValue));
      onChange(fallbackValue);
      setAdjustmentNote(
        `Câmp gol, am folosit valoarea minimă de ${formatFieldNumber(
          fallbackValue
        )}${suffix ? ` ${suffix}` : ""}.`
      );
      return;
    }

    let numericValue = parseDraft(draftValue);
    let note: string | null = null;

    if (typeof min === "number" && numericValue < min) {
      numericValue = min;
      note = `Valoarea a fost ajustată la minimul de ${formatFieldNumber(min)}${
        suffix ? ` ${suffix}` : ""
      }.`;
    }

    if (typeof max === "number" && numericValue > max) {
      numericValue = max;
      note = `Valoarea a fost ajustată la maximul de ${formatFieldNumber(max)}${
        suffix ? ` ${suffix}` : ""
      }.`;
    }

    setDraftValue(formatFieldNumber(numericValue));
    setAdjustmentNote(note);
    onChange(numericValue);
  }

  const describedBy =
    [helperText ? helperId : null, adjustmentNote ? noteId : null]
      .filter(Boolean)
      .join(" ") || undefined;

  return (
    <label className="flex flex-col gap-2">
      <span className="text-sm font-medium text-neutral-700">{label}</span>

      <div
        className={
          adjustmentNote
            ? "flex items-center rounded-2xl border border-amber-300 bg-white px-4 shadow-sm transition focus-within:border-amber-400 focus-within:ring-4 focus-within:ring-amber-500/10"
            : "flex items-center rounded-2xl border border-neutral-200 bg-white px-4 shadow-sm transition focus-within:border-blue-600/40 focus-within:ring-4 focus-within:ring-blue-600/10"
        }
      >
        <input
          type="text"
          inputMode={allowDecimal ? "decimal" : "numeric"}
          enterKeyHint="done"
          value={draftValue}
          onChange={(event) => handleChange(event.target.value)}
          onBlur={handleBlur}
          aria-describedby={describedBy}
          className="w-full bg-transparent py-3 text-base text-neutral-950 outline-none"
        />
        {suffix && <span className="text-sm text-neutral-500">{suffix}</span>}
      </div>

      {helperText && (
        <span id={helperId} className="text-xs leading-5 text-neutral-500">
          {helperText}
        </span>
      )}

      {adjustmentNote && (
        <span
          id={noteId}
          role="status"
          aria-live="polite"
          className="text-xs leading-5 text-amber-700"
        >
          {adjustmentNote}
        </span>
      )}
    </label>
  );
}

function SelectField<T extends string>({
  label,
  value,
  options,
  onChange,
  helperText,
}: {
  label: string;
  value: T;
  options: { value: T; label: string; description?: string }[];
  onChange: (value: T) => void;
  helperText?: string;
}) {
  const selectedOption = options.find((option) => option.value === value);

  return (
    <label className="flex flex-col gap-2">
      <span className="text-sm font-medium text-neutral-700">{label}</span>

      <select
        value={value}
        onChange={(event) => onChange(event.target.value as T)}
        className="rounded-2xl border border-neutral-200 bg-white px-4 py-3 text-base text-neutral-950 shadow-sm outline-none transition focus:border-blue-600/40 focus:ring-4 focus:ring-blue-600/10"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>

      {selectedOption?.description && (
        <span className="text-xs leading-5 text-blue-700">
          {selectedOption.description}
        </span>
      )}

      {helperText && (
        <span className="text-xs leading-5 text-neutral-500">{helperText}</span>
      )}
    </label>
  );
}

function GoalCardSelector({
  value,
  onChange,
}: {
  value: Goal;
  onChange: (value: Goal) => void;
}) {
  const buttonRefs = useRef<(HTMLButtonElement | null)[]>([]);

  function focusOption(index: number) {
    const option = GOAL_OPTIONS[index];

    if (!option) {
      return;
    }

    onChange(option.value);
    buttonRefs.current[index]?.focus();
  }

  function handleKeyDown(
    event: React.KeyboardEvent<HTMLButtonElement>,
    index: number
  ) {
    const lastIndex = GOAL_OPTIONS.length - 1;

    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      event.preventDefault();
      focusOption(index === lastIndex ? 0 : index + 1);
      return;
    }

    if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      event.preventDefault();
      focusOption(index === 0 ? lastIndex : index - 1);
      return;
    }

    if (event.key === "Home") {
      event.preventDefault();
      focusOption(0);
      return;
    }

    if (event.key === "End") {
      event.preventDefault();
      focusOption(lastIndex);
    }
  }

  return (
    <div
      role="radiogroup"
      aria-label="Obiectiv principal"
      className="grid gap-3 sm:grid-cols-2"
    >
      {GOAL_OPTIONS.map((option, index) => {
        const isSelected = value === option.value;

        return (
          <button
            key={option.value}
            ref={(element) => {
              buttonRefs.current[index] = element;
            }}
            type="button"
            role="radio"
            aria-checked={isSelected}
            tabIndex={isSelected ? 0 : -1}
            onClick={() => onChange(option.value)}
            onKeyDown={(event) => handleKeyDown(event, index)}
            className={
              isSelected
                ? "rounded-3xl border border-blue-700/30 bg-blue-50 p-4 text-left shadow-sm outline-none focus-visible:ring-4 focus-visible:ring-blue-600/20"
                : "rounded-3xl border border-neutral-200 bg-white p-4 text-left shadow-sm outline-none transition hover:border-blue-700/20 hover:bg-blue-50/40 focus-visible:ring-4 focus-visible:ring-blue-600/20"
            }
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p
                  className={
                    isSelected
                      ? "text-sm font-semibold text-blue-900"
                      : "text-sm font-semibold text-neutral-950"
                  }
                >
                  {option.label}
                </p>

                <p
                  className={
                    isSelected
                      ? "mt-2 text-xs leading-5 text-blue-900/75"
                      : "mt-2 text-xs leading-5 text-neutral-500"
                  }
                >
                  {option.description}
                </p>
              </div>

              <div
                className={
                  isSelected
                    ? "flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-white text-blue-700"
                    : "flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-neutral-50 text-neutral-400"
                }
              >
                <MinimalIcon
                  name={isSelected ? "check" : "target"}
                  className="h-4 w-4"
                />
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
}

function StepPresetButtons({
  currentSteps,
  onSelect,
}: {
  currentSteps: number;
  onSelect: (value: number) => void;
}) {
  return (
    <div className="rounded-3xl border border-neutral-200 bg-neutral-50/80 p-5">
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-700">
          <MinimalIcon name="steps" className="h-5 w-5" />
        </div>

        <div>
          <p className="text-sm font-semibold text-neutral-950">
            Nu știi câți pași faci?
          </p>

          <p className="mt-2 text-xs leading-5 text-neutral-500">
            Alege o estimare conservatoare. Dacă ai telefon sau ceas, folosește
            media reală pe 7-14 zile.
          </p>
        </div>
      </div>

      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        {stepPresets.map((preset) => {
          const isSelected = currentSteps === preset.value;

          return (
            <button
              key={preset.value}
              type="button"
              onClick={() => onSelect(preset.value)}
              className={
                isSelected
                  ? "rounded-2xl border border-blue-700/30 bg-blue-50 p-3 text-left shadow-sm"
                  : "rounded-2xl border border-neutral-200 bg-white p-3 text-left shadow-sm transition hover:border-blue-700/20 hover:bg-blue-50/40"
              }
            >
              <span className="block text-sm font-semibold text-neutral-950">
                {preset.label}
              </span>
              <span className="mt-1 block text-sm font-semibold text-blue-700">
                {formatSteps(preset.value)}
              </span>
              <span className="mt-1 block text-xs leading-5 text-neutral-500">
                {preset.description}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }

  return "A apărut o eroare la calcul. Verifică datele introduse și încearcă din nou.";
}

export function CalculatorForm() {
  const [initialResolved] = useState(resolveInitialInput);
  const [input, setInput] = useState<CalorieCalculatorInput>(
    initialResolved.input
  );
  const [result, setResult] = useState<CalorieCalculatorResult>(() =>
    calculateCalories(initialResolved.input)
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isExampleResult, setIsExampleResult] = useState(
    !initialResolved.isUserData
  );
  const [isStale, setIsStale] = useState(false);
  const [activeSection, setActiveSection] = useState(FORM_SECTIONS[0].id);
  const resultSectionRef = useRef<HTMLDivElement | null>(null);

  const hasTraining = input.workoutsPerWeek > 0;

  const showStepsHint = input.averageStepsPerDay >= HIGH_STEPS_HINT_THRESHOLD;
  const weeklyTrainingMinutes =
    input.workoutsPerWeek * input.averageWorkoutDurationMinutes;
  const showTrainingVolumeHint =
    hasTraining &&
    weeklyTrainingMinutes >= HIGH_TRAINING_MINUTES_PER_WEEK_HINT_THRESHOLD;

  // Highlights the section the user is currently reading, so the progress bar
  // and the in-form nav reflect real position instead of a static state.
  useEffect(() => {
    const elements = FORM_SECTIONS.map((section) =>
      document.getElementById(section.id)
    ).filter((element): element is HTMLElement => element !== null);

    if (elements.length === 0) {
      return;
    }

    const visibleIds = new Set<string>();

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            visibleIds.add(entry.target.id);
          } else {
            visibleIds.delete(entry.target.id);
          }
        }

        const firstVisible = FORM_SECTIONS.find((section) =>
          visibleIds.has(section.id)
        );

        if (firstVisible) {
          setActiveSection(firstVisible.id);
        }
      },
      { rootMargin: "-20% 0px -70% 0px" }
    );

    for (const element of elements) {
      observer.observe(element);
    }

    return () => observer.disconnect();
  }, []);

  const activeIndex = Math.max(
    0,
    FORM_SECTIONS.findIndex((section) => section.id === activeSection)
  );

  function updateInput<K extends keyof CalorieCalculatorInput>(
    key: K,
    value: CalorieCalculatorInput[K]
  ) {
    setInput((currentInput) => ({
      ...currentInput,
      [key]: value,
    }));

    setIsStale(true);

    if (errorMessage) {
      setErrorMessage(null);
    }
  }

  function updateWorkoutsPerWeek(value: number) {
    const safeValue = Math.max(0, value);

    setInput((currentInput) => ({
      ...currentInput,
      workoutsPerWeek: safeValue,
      averageWorkoutDurationMinutes:
        safeValue === 0 ? 0 : currentInput.averageWorkoutDurationMinutes || 60,
    }));

    setIsStale(true);

    if (errorMessage) {
      setErrorMessage(null);
    }
  }

  function scrollToResults() {
    window.setTimeout(() => {
      const element = resultSectionRef.current;

      if (!element) {
        return;
      }

      // Move focus to the results so keyboard and screen-reader users land
      // there too, not just a visual scroll.
      element.focus({ preventScroll: true });
      element.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 80);
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    try {
      const calculatedResult = calculateCalories(input);
      setResult(calculatedResult);
      setErrorMessage(null);
      setIsExampleResult(false);
      setIsStale(false);

      try {
        window.localStorage.setItem(
          lastInputStorageKey,
          JSON.stringify(input)
        );
      } catch {
        // Ignore storage errors (e.g. private mode); the result still shows.
      }

      scrollToResults();
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    }
  }

  function handleReset() {
    setInput(initialInput);
    setResult(calculateCalories(initialInput));
    setErrorMessage(null);
    setIsExampleResult(true);
    setIsStale(false);

    try {
      window.localStorage.removeItem(lastInputStorageKey);
    } catch {
      // Ignore storage errors.
    }

    scrollToResults();
  }

  return (
    <div className="flex flex-col gap-6">
      <form
        id="calculator-form"
        onSubmit={handleSubmit}
        className="scroll-mt-6 rounded-[2rem] border border-neutral-200 bg-white/90 p-5 shadow-[0_20px_80px_rgba(15,23,42,0.08)] backdrop-blur md:scroll-mt-10 md:p-7"
      >
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-700">
              Date utilizator
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-neutral-950">
              Calculator
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-neutral-600">
              Completează datele principale. Rezultatul este o estimare de
              pornire, nu o valoare fixă.
            </p>
          </div>

          <div className="w-fit rounded-full border border-blue-700/15 bg-blue-50 px-4 py-2 text-xs font-semibold text-blue-800">
            Input personalizat
          </div>
        </div>

        <div
          className="mt-5 flex gap-1.5"
          role="progressbar"
          aria-valuemin={1}
          aria-valuemax={FORM_SECTIONS.length}
          aria-valuenow={activeIndex + 1}
          aria-label={`Secțiunea ${activeIndex + 1} din ${FORM_SECTIONS.length}: ${FORM_SECTIONS[activeIndex].label}`}
        >
          {FORM_SECTIONS.map((section, index) => (
            <span
              key={section.id}
              className={
                index <= activeIndex
                  ? "h-1.5 flex-1 rounded-full bg-blue-600"
                  : "h-1.5 flex-1 rounded-full bg-blue-200"
              }
            />
          ))}
        </div>

        <nav
          aria-label="Secțiuni formular"
          className="sticky top-2 z-10 mt-4 -mx-1 flex gap-2 overflow-x-auto rounded-2xl border border-neutral-200 bg-white/90 px-2 py-2 backdrop-blur"
        >
          {FORM_SECTIONS.map((section) => {
            const isActive = section.id === activeSection;

            return (
              <a
                key={section.id}
                href={`#${section.id}`}
                aria-current={isActive ? "true" : undefined}
                className={
                  isActive
                    ? "shrink-0 rounded-full border border-blue-700/30 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-800 transition"
                    : "shrink-0 rounded-full border border-neutral-200 bg-white px-3 py-1.5 text-xs font-semibold text-neutral-600 transition hover:border-blue-700/25 hover:bg-blue-50/60 hover:text-blue-800"
                }
              >
                {section.label}
              </a>
            );
          })}
        </nav>

        {errorMessage && (
          <div
            role="alert"
            aria-live="assertive"
            className="mt-5 rounded-3xl border border-amber-200 bg-amber-50 p-4"
          >
            <p className="text-sm font-semibold text-amber-950">
              Verifică datele introduse
            </p>
            <p className="mt-1 text-sm leading-6 text-amber-900/75">
              {errorMessage}
            </p>
          </div>
        )}

        <div className="mt-6 grid gap-6">
          <SectionHeader
            id="sec-personal"
            number="01"
            title="Date personale"
            description="Aceste informații sunt folosite pentru estimarea BMR prin formula Mifflin-St Jeor."
          />

          <SelectField<Sex>
            label="Sex"
            value={input.sex}
            options={[
              { value: "male", label: "Bărbat" },
              { value: "female", label: "Femeie" },
            ]}
            onChange={(value) => updateInput("sex", value)}
          />

          <div className="grid gap-4 sm:grid-cols-3">
            <NumberField
              label="Vârstă"
              value={input.age}
              min={14}
              max={90}
              suffix="ani"
              onChange={(value) => updateInput("age", value)}
            />

            <NumberField
              label="Înălțime"
              value={input.heightCm}
              min={120}
              max={230}
              suffix="cm"
              allowDecimal
              onChange={(value) => updateInput("heightCm", value)}
            />

            <NumberField
              label="Greutate"
              value={input.weightKg}
              min={35}
              max={250}
              suffix="kg"
              allowDecimal
              onChange={(value) => updateInput("weightKg", value)}
            />
          </div>

          <SectionHeader
            id="sec-goal"
            number="02"
            title="Obiectiv"
            description="Alege direcția principală. Calculatorul va seta deficitul, menținerea sau surplusul într-un mod conservator."
          />

          <GoalCardSelector
            value={input.goal}
            onChange={(value) => updateInput("goal", value)}
          />

          <SectionHeader
            id="sec-activity"
            number="03"
            title="Activitate zilnică"
            description="Pașii, jobul și mișcarea generală sunt estimate separat pentru un TDEE mai realist."
          />

          <div className="rounded-3xl border border-blue-100 bg-blue-50/70 p-4">
            <p className="text-sm font-semibold text-blue-950">
              De ce 3 întrebări despre activitate?
            </p>
            <p className="mt-2 text-sm leading-6 text-blue-950/75">
              Nivelul de mișcare, pașii și tipul de job descriu aceeași zi din
              unghiuri diferite. Le întrebăm separat ca estimarea să fie mai
              exactă, iar calculatorul ajustează automat suprapunerea dintre
              ele. Nu aduna manual aceeași activitate de două ori.
            </p>
          </div>

          <SelectField<DailyActivityLevel>
            label="Mișcare zilnică generală"
            value={input.dailyActivityLevel}
            options={DAILY_ACTIVITY_OPTIONS}
            onChange={(value) => updateInput("dailyActivityLevel", value)}
            helperText="Alege nivelul care descrie ziua ta obișnuită în afara antrenamentelor. Dacă ai introdus deja mulți pași, nu supraestima acest câmp."
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <NumberField
              label="Pași medii pe zi"
              value={input.averageStepsPerDay}
              min={0}
              max={40000}
              suffix="pași"
              helperText="Pașii trebuie să fie totalul din toată ziua, inclusiv mersul de la muncă, deplasări și plimbări."
              onChange={(value) => updateInput("averageStepsPerDay", value)}
            />

            <SelectField<JobType>
              label="Tip job"
              value={input.jobType}
              options={JOB_TYPE_OPTIONS}
              onChange={(value) => updateInput("jobType", value)}
              helperText="Alege cât de solicitantă este munca ta obișnuită. Calculatorul ajustează automat suprapunerea dintre pași, job și activitate."
            />
          </div>

          {showStepsHint && (
            <div
              role="status"
              aria-live="polite"
              className="rounded-2xl border border-blue-200 bg-blue-50/70 px-4 py-3 text-sm leading-6 text-blue-950/80"
            >
              Ai introdus foarte mulți pași. Verifică să fie media reală pe 7-14
              zile — valorile foarte mari pot umfla estimarea.
            </div>
          )}

          <StepPresetButtons
            currentSteps={input.averageStepsPerDay}
            onSelect={(value) => updateInput("averageStepsPerDay", value)}
          />

          <SectionHeader
            id="sec-training"
            number="04"
            title="Antrenamente"
            description="Antrenamentele sunt calculate separat și apoi transformate în medie zilnică săptămânală."
          />

          <div className="rounded-[2rem] border border-neutral-200 bg-neutral-50/80 p-5">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-700">
                <MinimalIcon name="training" className="h-5 w-5" />
              </div>

              <div>
                <h3 className="text-base font-semibold text-neutral-950">
                  Antrenamente
                </h3>

                <p className="mt-2 text-sm leading-6 text-neutral-600">
                  Dacă nu te antrenezi momentan, setează 0. Calculatorul va
                  exclude automat caloriile din antrenamente.
                </p>
              </div>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <NumberField
                label="Antrenamente / săptămână"
                value={input.workoutsPerWeek}
                min={0}
                max={14}
                helperText="Pune 0 dacă nu ai antrenamente structurate."
                onChange={updateWorkoutsPerWeek}
              />

              {hasTraining && (
                <NumberField
                  label="Durata medie"
                  value={input.averageWorkoutDurationMinutes}
                  min={0}
                  max={240}
                  suffix="min"
                  helperText="Durata efectivă aproximativă, nu timpul total petrecut în sală."
                  onChange={(value) =>
                    updateInput("averageWorkoutDurationMinutes", value)
                  }
                />
              )}
            </div>

            {!hasTraining && (
              <div className="mt-4 rounded-3xl border border-neutral-200 bg-white p-4">
                <p className="text-sm leading-6 text-neutral-600">
                  Pentru acest profil, antrenamentele sunt calculate ca{" "}
                  <span className="font-semibold text-neutral-950">0 kcal</span>
                  . TDEE-ul va fi estimat doar din BMR, activitate zilnică,
                  pași și tipul de job.
                </p>
              </div>
            )}

            {hasTraining && (
              <div className="mt-5 grid gap-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <SelectField<TrainingType>
                    label="Tip antrenament"
                    value={input.trainingType}
                    options={TRAINING_TYPE_OPTIONS}
                    onChange={(value) => updateInput("trainingType", value)}
                    helperText={trainingTypeGuidance[input.trainingType]}
                  />

                  <SelectField<TrainingIntensity>
                    label="Intensitate"
                    value={input.trainingIntensity}
                    options={TRAINING_INTENSITY_OPTIONS}
                    onChange={(value) =>
                      updateInput("trainingIntensity", value)
                    }
                    helperText={
                      trainingIntensityGuidance[input.trainingIntensity]
                    }
                  />
                </div>

                <div className="rounded-3xl border border-blue-100 bg-blue-50/70 p-4">
                  <p className="text-sm leading-6 text-blue-950/75">
                    Intensitatea este o estimare. Pentru majoritatea oamenilor,
                    „moderată” este alegerea potrivită dacă antrenamentul este
                    solicitant, dar sustenabil. Alege „ridicată” doar dacă
                    ședințele sunt constant grele și bine susținute.
                  </p>
                </div>

                {showTrainingVolumeHint && (
                  <div
                    role="status"
                    aria-live="polite"
                    className="rounded-3xl border border-blue-200 bg-blue-50/70 p-4 text-sm leading-6 text-blue-950/80"
                  >
                    Volumul de antrenament introdus pare foarte mare. Verifică
                    numărul de ședințe și durata medie — combinațiile extreme
                    pot umfla estimarea.
                  </div>
                )}
              </div>
            )}
          </div>

          {isStale && (
            <div
              role="status"
              aria-live="polite"
              className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-900"
            >
              Ai modificat datele. Apasă „Calculează rezultatul” ca rezultatele
              să reflecte valorile noi.
            </div>
          )}

          <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
            <button
              type="submit"
              className={
                isStale
                  ? "rounded-2xl bg-blue-700 px-5 py-4 text-base font-semibold text-white shadow-lg shadow-blue-900/20 ring-2 ring-blue-600/30 transition hover:bg-blue-600"
                  : "rounded-2xl bg-blue-700 px-5 py-4 text-base font-semibold text-white shadow-lg shadow-blue-900/10 transition hover:bg-blue-600"
              }
            >
              Calculează rezultatul
            </button>

            <button
              type="button"
              onClick={handleReset}
              className="rounded-2xl border border-neutral-200 bg-white px-5 py-4 text-base font-semibold text-neutral-700 shadow-sm transition hover:border-neutral-300 hover:bg-neutral-50"
            >
              Resetează
            </button>
          </div>
        </div>
      </form>

      <div
        ref={resultSectionRef}
        tabIndex={-1}
        className="scroll-mt-6 outline-none md:scroll-mt-10"
      >
        <CalculatorResults
          result={result}
          isExampleResult={isExampleResult}
          isStale={isStale}
        />
      </div>
    </div>
  );
}
