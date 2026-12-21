// components/CalculatorResults.tsx

"use client";

import { useState, useSyncExternalStore } from "react";
import { MinimalIcon } from "@/components/MinimalIcon";
import {
  formatCalories,
  formatCaloriesPerDay,
  formatCalorieRange,
  formatGramRange,
  formatGrams,
  formatKilograms,
  formatNumber,
  formatSignedCaloriesPerDay,
  formatSignedPercent,
} from "@/lib/formatters";
import { serializeInputToQuery } from "@/lib/inputSerialization";
import type { CalorieCalculatorResult } from "@/lib/types";

function ResultCard({
  label,
  value,
  suffix = "kcal / zi",
  highlight = false,
  compact = false,
  icon,
}: {
  label: string;
  value: string;
  suffix?: string;
  highlight?: boolean;
  compact?: boolean;
  icon?: React.ReactNode;
}) {
  return (
    <div
      className={
        highlight
          ? "relative overflow-hidden rounded-3xl border border-blue-700/20 bg-blue-50 p-5 pr-16 shadow-sm"
          : "relative overflow-hidden rounded-3xl border border-neutral-200 bg-white p-5 pr-16 shadow-sm"
      }
    >
      <p
        className={
          highlight
            ? "text-sm font-medium leading-5 text-blue-800"
            : "text-sm font-medium leading-5 text-neutral-500"
        }
      >
        {label}
      </p>

      {icon && (
        <div
          className={
            highlight
              ? "absolute right-4 top-4 flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-white text-blue-700"
              : "absolute right-4 top-4 flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-neutral-50 text-neutral-500"
          }
        >
          {icon}
        </div>
      )}

      <p
        className={
          compact
            ? "mt-3 text-2xl font-semibold tracking-tight text-neutral-950 sm:text-3xl"
            : "mt-3 text-3xl font-semibold tracking-tight text-neutral-950 sm:text-4xl"
        }
      >
        {value}
      </p>

      <p
        className={
          highlight
            ? "mt-1 text-sm leading-6 text-blue-800/70"
            : "mt-1 text-sm leading-6 text-neutral-500"
        }
      >
        {suffix}
      </p>
    </div>
  );
}

function MacroCard({
  label,
  value,
  range,
  icon,
}: {
  label: string;
  value: string;
  range: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="relative overflow-hidden rounded-3xl border border-neutral-200 bg-white p-5 pr-16 shadow-sm">
      <p className="text-sm font-medium leading-5 text-neutral-500">{label}</p>

      <div className="absolute right-4 top-4 flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-700">
        {icon}
      </div>

      <p className="mt-3 text-3xl font-semibold tracking-tight text-neutral-950 sm:text-4xl">
        {value}
      </p>

      <p className="mt-2 text-sm leading-6 text-neutral-500">
        interval: {range}
      </p>
    </div>
  );
}

function MacroSplitBar({ result }: { result: CalorieCalculatorResult }) {
  const macros = result.macros;

  const totalMacroCalories =
    macros.proteinCalories + macros.fatCalories + macros.carbohydrateCalories;

  if (totalMacroCalories <= 0) {
    return null;
  }

  const proteinShare = Math.round(
    (macros.proteinCalories / totalMacroCalories) * 100
  );
  const fatShare = Math.round((macros.fatCalories / totalMacroCalories) * 100);
  // Keep the three shares summing to exactly 100% despite independent rounding.
  const carbShare = Math.max(0, 100 - proteinShare - fatShare);

  const barLabel = `Distribuție calorii pe macronutrienți: proteine ${proteinShare}%, grăsimi ${fatShare}%, carbohidrați ${carbShare}%.`;

  return (
    <div className="mt-6 rounded-3xl border border-neutral-200 bg-neutral-50/70 p-4">
      <p className="text-sm font-semibold text-neutral-950">
        Distribuție calorii
      </p>

      <div
        role="img"
        aria-label={barLabel}
        className="mt-3 flex h-4 overflow-hidden rounded-full bg-neutral-100"
      >
        <div
          className="bg-blue-700"
          style={{ width: `${proteinShare}%` }}
          title={`Proteine ${proteinShare}%`}
        />
        <div
          className="bg-amber-400"
          style={{ width: `${fatShare}%` }}
          title={`Grăsimi ${fatShare}%`}
        />
        <div
          className="bg-blue-400"
          style={{ width: `${carbShare}%` }}
          title={`Carbohidrați ${carbShare}%`}
        />
      </div>

      <div className="mt-3 grid gap-2 text-xs text-neutral-500 sm:grid-cols-3">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-blue-700" />
          Proteine: {proteinShare}%
        </div>

        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
          Grăsimi: {fatShare}%
        </div>

        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-blue-400" />
          Carbohidrați: {carbShare}%
        </div>
      </div>
    </div>
  );
}

function EstimatedRhythm({ result }: { result: CalorieCalculatorResult }) {
  if (result.input.goal === "maintenance") {
    return <span className="font-semibold text-neutral-950">menținere</span>;
  }

  return (
    <span className="font-semibold text-neutral-950">
      {formatKilograms(Math.abs(result.estimatedMonthlyWeightChangeKg))} / lună
    </span>
  );
}

function getGoalLabel(goal: CalorieCalculatorResult["input"]["goal"]): string {
  if (goal === "light_fat_loss") {
    return "Slăbire ușoară";
  }

  if (goal === "moderate_fat_loss") {
    return "Slăbire moderată";
  }

  if (goal === "maintenance") {
    return "Menținere";
  }

  return "Masă musculară controlată";
}

function formatLiters(value: number): string {
  return value.toLocaleString("ro-RO", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });
}

function formatHydrationRange(result: CalorieCalculatorResult): string {
  return `${formatLiters(
    result.hydration.dailyWaterLitersRange.min
  )} - ${formatLiters(result.hydration.dailyWaterLitersRange.max)} L`;
}

function buildCompactResultText(result: CalorieCalculatorResult): string {
  const rhythm =
    result.input.goal === "maintenance"
      ? "menținere"
      : `${formatKilograms(
          Math.abs(result.estimatedMonthlyWeightChangeKg)
        )} / lună`;

  return [
    "BMR TDEE Calculator",
    "",
    `Obiectiv: ${getGoalLabel(result.input.goal)}`,
    `Target caloric: ${formatCaloriesPerDay(result.targetCalories)}`,
    `TDEE estimat: ${formatCaloriesPerDay(result.estimatedTdee)}`,
    `Interval realist: ${formatCalorieRange(result.realisticCalorieRange)}`,
    `Ritm estimativ: ${rhythm}`,
    `Hidratare: ${formatHydrationRange(result)} / zi`,
    "",
    result.macros
      ? `Macro-uri: ${formatGrams(
          result.macros.proteinGrams
        )} proteine / ${formatGrams(
          result.macros.fatGrams
        )} grăsimi / ${formatGrams(result.macros.carbohydrateGrams)} carbohidrați`
      : "Macro-uri: indisponibile",
    "",
    "Notă: valorile sunt estimări de pornire și se ajustează după 2-3 săptămâni în funcție de progres, energie, aderență și performanță.",
  ].join("\n");
}

function buildFullResultText(result: CalorieCalculatorResult): string {
  const rhythm =
    result.input.goal === "maintenance"
      ? "menținere"
      : `${formatKilograms(
          Math.abs(result.estimatedMonthlyWeightChangeKg)
        )} / lună`;

  const macros = result.macros
    ? [
        `Proteine: ${formatGrams(result.macros.proteinGrams)} (${formatGramRange(
          result.macros.proteinRangeGrams
        )})`,
        `Grăsimi: ${formatGrams(result.macros.fatGrams)} (${formatGramRange(
          result.macros.fatRangeGrams
        )})`,
        `Carbohidrați: ${formatGrams(
          result.macros.carbohydrateGrams
        )} (${formatGramRange(result.macros.carbohydrateRangeGrams)})`,
      ].join("\n")
    : "Macro-uri: indisponibile";

  return [
    "BMR TDEE Calculator",
    "Raport estimativ BMR / TDEE / calorii țintă",
    "",
    `Obiectiv: ${getGoalLabel(result.input.goal)}`,
    `Target caloric recomandat: ${formatCaloriesPerDay(result.targetCalories)}`,
    `Interval realist: ${formatCalorieRange(result.realisticCalorieRange)}`,
    `Ritm estimativ: ${rhythm}`,
    "",
    "Recomandare macro:",
    macros,
    "",
    "Hidratare:",
    `Apă recomandată: ${formatHydrationRange(result)} / zi`,
    "Notă: folosește intervalul ca reper general. În zilele cu antrenamente, căldură sau transpirație ridicată, poate fi nevoie de puțin mai mult.",
    "",
    "Estimări consum:",
    `BMR: ${formatCalories(result.bmr)} / zi`,
    `TDEE estimat: ${formatCalories(result.estimatedTdee)} / zi`,
    `Activitate zilnică: ${formatCalories(result.dailyActivityCalories)} / zi`,
    `Pași: ${formatCalories(result.stepsCalories)} / zi`,
    `Job ajustat: ${formatCalories(result.jobCalories)} / zi`,
    `Mișcare generală: ${formatCalories(result.activityLevelCalories)} / zi`,
    `Antrenament mediu: ${formatCalories(
      result.averageWorkoutCalories
    )} / ședință`,
    `Antrenamente: ${formatCalories(
      result.trainingCalories
    )} / zi, medie săptămânală`,
    "",
    "Explicație:",
    result.explanation.summary,
    "",
    result.explanation.adjustmentAdvice,
    "",
    result.explanation.safetyNote,
    "",
    "Notă: valorile sunt estimări de pornire. Ajustarea se face după 2-3 săptămâni în funcție de progres, energie, aderență și performanță.",
  ].join("\n");
}

function subscribeNoop(): () => void {
  return () => {};
}

function getNativeShareSupport(): boolean {
  return (
    typeof navigator !== "undefined" && typeof navigator.share === "function"
  );
}

function ShareActions({ result }: { result: CalorieCalculatorResult }) {
  const [copiedType, setCopiedType] = useState<
    "compact" | "full" | "link" | null
  >(null);
  const [shareError, setShareError] = useState<string | null>(null);

  // Read Web Share API support without a hydration mismatch: the server
  // snapshot is always false, the client reports the real capability.
  const canNativeShare = useSyncExternalStore(
    subscribeNoop,
    getNativeShareSupport,
    () => false
  );

  function flagCopied(type: "compact" | "full" | "link") {
    setShareError(null);
    setCopiedType(type);
    window.setTimeout(() => {
      setCopiedType(null);
    }, 1800);
  }

  function buildResultUrl(): string {
    const query = serializeInputToQuery(result.input);
    return `${window.location.origin}${window.location.pathname}?${query}`;
  }

  async function copyText(type: "compact" | "full") {
    const text =
      type === "compact"
        ? buildCompactResultText(result)
        : buildFullResultText(result);

    try {
      await navigator.clipboard.writeText(text);
      flagCopied(type);
    } catch {
      setCopiedType(null);
      setShareError(
        "Nu am putut copia automat. Selectează textul manual sau încearcă altă opțiune."
      );
    }
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(buildResultUrl());
      flagCopied("link");
    } catch {
      setCopiedType(null);
      setShareError(
        "Nu am putut copia automat link-ul. Copiază adresa din bara browserului."
      );
    }
  }

  async function nativeShare() {
    try {
      await navigator.share({
        title: "BMR TDEE Calculator",
        text: buildCompactResultText(result),
        url: buildResultUrl(),
      });
      setShareError(null);
    } catch (error) {
      // User dismissing the native share sheet is not an error.
      if (error instanceof Error && error.name === "AbortError") {
        return;
      }

      setShareError(
        "Partajarea nu a reușit. Încearcă să copiezi rezultatul sau link-ul."
      );
    }
  }

  function handlePrint() {
    window.print();
  }

  return (
    <div className="rounded-3xl border border-neutral-200 bg-white p-4 shadow-sm">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-blue-50 text-blue-700">
          <MinimalIcon name="info" className="h-5 w-5" />
        </div>

        <div>
          <p className="text-sm font-semibold text-neutral-950">
            Share rezultat
          </p>
          <p className="mt-1 text-xs leading-5 text-neutral-500">
            Copiază un rezumat, raportul complet, un link cu datele tale sau
            printează pagina.
          </p>
        </div>
      </div>

      <div className="mt-4 grid gap-2">
        {canNativeShare && (
          <button
            type="button"
            onClick={nativeShare}
            className="rounded-2xl bg-blue-700 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-600"
          >
            Trimite rezultatul
          </button>
        )}

        <button
          type="button"
          onClick={copyLink}
          className="rounded-2xl border border-blue-700/20 bg-blue-50 px-4 py-3 text-sm font-semibold text-blue-800 transition hover:border-blue-700/35 hover:bg-blue-100"
        >
          {copiedType === "link" ? "Link copiat" : "Copiază link rezultat"}
        </button>

        <button
          type="button"
          onClick={() => copyText("compact")}
          className="rounded-2xl border border-neutral-200 bg-white px-4 py-3 text-sm font-semibold text-neutral-700 shadow-sm transition hover:border-blue-700/25 hover:bg-blue-50/50"
        >
          {copiedType === "compact" ? "Rezumat copiat" : "Copiază rezumat"}
        </button>

        <button
          type="button"
          onClick={() => copyText("full")}
          className="rounded-2xl border border-neutral-200 bg-white px-4 py-3 text-sm font-semibold text-neutral-700 shadow-sm transition hover:border-blue-700/25 hover:bg-blue-50/50"
        >
          {copiedType === "full" ? "Raport copiat" : "Copiază raport complet"}
        </button>

        <button
          type="button"
          onClick={handlePrint}
          className="rounded-2xl border border-neutral-200 bg-white px-4 py-3 text-sm font-semibold text-neutral-700 shadow-sm transition hover:border-neutral-300 hover:bg-neutral-50"
        >
          Printează / salvează PDF
        </button>
      </div>

      {shareError && (
        <p
          role="status"
          aria-live="polite"
          className="mt-3 text-xs leading-5 text-amber-700"
        >
          {shareError}
        </p>
      )}
    </div>
  );
}

function SummaryPanel({ result }: { result: CalorieCalculatorResult }) {
  return (
    <div className="rounded-[2rem] border border-blue-700/15 bg-gradient-to-br from-blue-50 via-white to-white p-5 shadow-[0_20px_80px_rgba(15,23,42,0.08)] md:p-7">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-blue-700 shadow-sm">
              <MinimalIcon name="target" className="h-5 w-5" />
            </div>

            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-700">
              Recomandare principală
            </p>
          </div>

          <h2 className="mt-4 max-w-2xl text-3xl font-semibold tracking-tight text-neutral-950 md:text-5xl">
            {formatCaloriesPerDay(result.targetCalories)}
          </h2>

          <p className="mt-3 max-w-2xl text-base font-medium leading-7 text-neutral-800">
            Țintește aproximativ {formatCaloriesPerDay(result.targetCalories)}{" "}
            și {formatGrams(result.macros.proteinGrams)} de proteine pe zi.
            Grăsimile și carbohidrații completează restul și se ajustează după
            preferințe.
          </p>

          <p className="mt-3 max-w-2xl text-sm leading-6 text-neutral-600">
            Folosește această valoare ca punct de pornire. Rezultatul real se
            ajustează după 2-3 săptămâni, în funcție de progres, energie,
            aderență și performanță.
          </p>

          <div className="mt-5 flex flex-wrap gap-2">
            <div className="rounded-full border border-blue-700/15 bg-white px-3 py-1.5 text-xs font-semibold text-blue-800">
              Obiectiv: {getGoalLabel(result.input.goal)}
            </div>

            <div className="rounded-full border border-neutral-200 bg-white px-3 py-1.5 text-xs font-semibold text-neutral-600">
              Ritm:{" "}
              {result.input.goal === "maintenance"
                ? "menținere"
                : `${formatKilograms(
                    Math.abs(result.estimatedMonthlyWeightChangeKg)
                  )} / lună`}
            </div>

            {result.input.goal !== "maintenance" && (
              <div className="rounded-full border border-neutral-200 bg-white px-3 py-1.5 text-xs font-semibold text-neutral-600">
                Față de TDEE:{" "}
                {formatSignedCaloriesPerDay(result.calorieDifferenceFromTdee)} (
                {formatSignedPercent(result.calorieDifferencePercent)})
              </div>
            )}

            <div className="rounded-full border border-blue-100 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-800">
              Hidratare: {formatHydrationRange(result)} / zi
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <div className="rounded-3xl border border-blue-700/15 bg-white p-4 shadow-sm">
            <p className="text-sm font-medium text-blue-800">
              Interval caloric țintă
            </p>
            <p className="mt-2 text-xl font-semibold text-neutral-950">
              {formatCalorieRange(result.realisticCalorieRange)}
            </p>
          </div>

          <ShareActions result={result} />
        </div>
      </div>

      {result.macros && (
        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          <div className="rounded-3xl border border-blue-700/15 bg-white p-4 shadow-sm">
            <p className="text-sm font-medium text-blue-800">Proteine</p>
            <p className="mt-1 text-2xl font-semibold text-neutral-950">
              {formatGrams(result.macros.proteinGrams)}
            </p>
          </div>

          <div className="rounded-3xl border border-blue-700/15 bg-white p-4 shadow-sm">
            <p className="text-sm font-medium text-blue-800">Grăsimi</p>
            <p className="mt-1 text-2xl font-semibold text-neutral-950">
              {formatGrams(result.macros.fatGrams)}
            </p>
          </div>

          <div className="rounded-3xl border border-blue-700/15 bg-white p-4 shadow-sm">
            <p className="text-sm font-medium text-blue-800">
              Carbohidrați
            </p>
            <p className="mt-1 text-2xl font-semibold text-neutral-950">
              {formatGrams(result.macros.carbohydrateGrams)}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

function HydrationPanel({ result }: { result: CalorieCalculatorResult }) {
  return (
    <div className="rounded-[2rem] border border-neutral-200 bg-white/90 p-5 shadow-[0_20px_80px_rgba(15,23,42,0.06)] backdrop-blur md:p-6">
      <div className="flex flex-col gap-5 md:flex-row md:items-start md:justify-between">
        <div>
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-50 text-blue-700">
              <MinimalIcon name="hydration" className="h-5 w-5" />
            </div>

            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-700">
              Hidratare
            </p>
          </div>

          <h2 className="mt-3 text-2xl font-semibold tracking-tight text-neutral-950">
            Recomandare orientativă
          </h2>

          <p className="mt-3 max-w-2xl text-sm leading-6 text-neutral-600">
            {result.hydration.explanation}
          </p>
        </div>

        <div className="rounded-3xl border border-blue-700/15 bg-blue-50 p-5 md:min-w-64">
          <p className="text-sm font-medium text-blue-800">
            Apă recomandată
          </p>
          <p className="mt-2 text-3xl font-semibold tracking-tight text-neutral-950">
            {formatHydrationRange(result)}
          </p>
          <p className="mt-1 text-sm text-blue-800/70">pe zi</p>
        </div>
      </div>

      <div className="mt-5 grid gap-4 md:grid-cols-2">
        <div className="rounded-3xl border border-neutral-200 bg-neutral-50/80 p-4">
          <p className="text-sm font-semibold text-neutral-950">
            Reper simplu
          </p>
          <p className="mt-2 text-sm leading-6 text-neutral-500">
            Intervalul este calculat pe baza greutății corporale, folosind
            aproximativ 30-40 ml / kg corp / zi.
          </p>
        </div>

        <div className="rounded-3xl border border-neutral-200 bg-neutral-50/80 p-4">
          <p className="text-sm font-semibold text-neutral-950">
            Ajustare practică
          </p>
          <p className="mt-2 text-sm leading-6 text-neutral-500">
            {result.hydration.adjustmentNote}
          </p>
        </div>
      </div>
    </div>
  );
}

function ActivityBreakdownBar({ result }: { result: CalorieCalculatorResult }) {
  const bmr = Math.max(result.bmr, 0);
  const activity = Math.max(result.dailyActivityCalories, 0);
  const training = Math.max(result.trainingCalories, 0);
  const total = Math.max(result.estimatedTdee, 1);

  const bmrShare = Math.round((bmr / total) * 100);
  const trainingShare = training > 0 ? Math.round((training / total) * 100) : 0;
  // Keep the shares summing to exactly 100% despite independent rounding.
  const activityShare = Math.max(0, 100 - bmrShare - trainingShare);

  const bmrPercent = Math.max(8, (bmr / total) * 100);
  const activityPercent = Math.max(4, (activity / total) * 100);
  const trainingPercent =
    training > 0 ? Math.max(4, (training / total) * 100) : 0;

  const barLabel = `Compoziție TDEE: BMR ${bmrShare}%, activitate zilnică ${activityShare}%${
    training > 0 ? `, antrenamente ${trainingShare}%` : ""
  }.`;

  return (
    <div className="rounded-3xl border border-neutral-200 bg-white p-5 shadow-sm">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-blue-50 text-blue-700">
          <MinimalIcon name="activity" className="h-5 w-5" />
        </div>

        <div>
          <p className="text-sm font-semibold text-neutral-950">
            Compoziție TDEE
          </p>
          <p className="mt-1 text-xs leading-5 text-neutral-500">
            O vedere simplificată asupra contribuției BMR, mișcării zilnice și
            antrenamentelor.
          </p>
        </div>
      </div>

      <div
        role="img"
        aria-label={barLabel}
        className="mt-5 flex h-4 overflow-hidden rounded-full bg-neutral-100"
      >
        <div
          className="bg-blue-700"
          style={{ width: `${bmrPercent}%` }}
          title={`BMR ${bmrShare}%`}
        />
        <div
          className="bg-blue-400"
          style={{ width: `${activityPercent}%` }}
          title={`Activitate ${activityShare}%`}
        />
        {trainingPercent > 0 && (
          <div
            className="bg-amber-400"
            style={{ width: `${trainingPercent}%` }}
            title={`Antrenamente ${trainingShare}%`}
          />
        )}
      </div>

      <div className="mt-4 grid gap-2 text-xs text-neutral-500 sm:grid-cols-3">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-blue-700" />
          BMR: {formatCalories(result.bmr)} · {bmrShare}%
        </div>

        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-blue-400" />
          Activitate: {formatCalories(result.dailyActivityCalories)} ·{" "}
          {activityShare}%
        </div>

        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
          Antrenamente: {formatCalories(result.trainingCalories)} ·{" "}
          {trainingShare}%
        </div>
      </div>
    </div>
  );
}

export function CalculatorResults({
  result,
  isExampleResult = false,
  isStale = false,
}: {
  result: CalorieCalculatorResult;
  isExampleResult?: boolean;
  isStale?: boolean;
}) {
  return (
    <section className="flex flex-col gap-6">
      <div className="sticky top-2 z-20 flex items-center justify-between gap-3 rounded-2xl border border-blue-700/15 bg-white/95 px-4 py-3 shadow-sm backdrop-blur lg:hidden">
        <div className="flex flex-col">
          <span className="text-xs font-semibold uppercase tracking-[0.14em] text-blue-700">
            Target
          </span>
          <span className="text-base font-semibold text-neutral-950">
            {formatCaloriesPerDay(result.targetCalories)}
          </span>
        </div>
        <a
          href="#calculator-form"
          className="shrink-0 rounded-full border border-neutral-200 bg-white px-3 py-1.5 text-xs font-semibold text-neutral-600 transition hover:border-blue-700/25 hover:bg-blue-50/60 hover:text-blue-800"
        >
          ↑ Modifică datele
        </a>
      </div>

      {isStale ? (
        <div
          role="status"
          aria-live="polite"
          className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3"
        >
          <p className="text-xs leading-5 text-amber-900">
            Datele s-au schimbat. Rezultatele de mai jos nu reflectă ultimele
            modificări până nu apeși „Calculează rezultatul”.
          </p>
        </div>
      ) : (
        isExampleResult && (
          <div className="rounded-2xl border border-neutral-200 bg-neutral-50/80 px-4 py-3">
            <p className="text-xs leading-5 text-neutral-500">
              Valorile de mai jos sunt un exemplu, pe baza datelor implicite.
              Completează formularul și apasă „Calculează rezultatul” pentru
              estimarea ta.
            </p>
          </div>
        )
      )}

      <SummaryPanel result={result} />

      <div className="grid gap-4 sm:grid-cols-3">
        <ResultCard
          label="BMR"
          value={formatNumber(result.bmr)}
          icon={<MinimalIcon name="calculator" className="h-5 w-5" />}
        />

        <ResultCard
          label="Activitate zilnică"
          value={formatNumber(result.dailyActivityCalories)}
          icon={<MinimalIcon name="steps" className="h-5 w-5" />}
        />

        <ResultCard
          label="TDEE estimat"
          value={`${formatNumber(
            Math.round(result.estimatedTdee * 0.95)
          )}–${formatNumber(Math.round(result.estimatedTdee * 1.05))}`}
          suffix="kcal / zi · marjă de estimare ±5%"
          highlight
          compact
          icon={<MinimalIcon name="target" className="h-5 w-5" />}
        />
      </div>

      <p className="-mt-2 text-xs leading-5 text-neutral-500">
        TDEE-ul este afișat cu o marjă de estimare (aproximativ ±5%) fiindcă
        este o estimare, nu o valoare exactă. Valoarea centrală este de
        aproximativ {formatCaloriesPerDay(result.estimatedTdee)}.
      </p>

      <ActivityBreakdownBar result={result} />

      <div className="rounded-[2rem] border border-neutral-200 bg-white/90 p-5 shadow-[0_20px_80px_rgba(15,23,42,0.06)] backdrop-blur md:p-6">
        <div>
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-50 text-blue-700">
              <MinimalIcon name="activity" className="h-5 w-5" />
            </div>

            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-700">
              Breakdown activitate
            </p>
          </div>

          <h2 className="mt-3 text-xl font-semibold text-neutral-950">
            Cum este estimată mișcarea zilnică
          </h2>

          <p className="mt-2 text-sm leading-6 text-neutral-600">
            Valorile sunt estimative. Pașii, jobul și mișcarea generală sunt
            ajustate pentru a reduce suprapunerea dintre ele.
          </p>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <ResultCard
            label="Pași"
            value={formatNumber(result.stepsCalories)}
            icon={<MinimalIcon name="steps" className="h-5 w-5" />}
          />

          <ResultCard
            label="Job ajustat"
            value={formatNumber(result.jobCalories)}
            icon={<MinimalIcon name="activity" className="h-5 w-5" />}
          />

          <ResultCard
            label="Mișcare generală"
            value={formatNumber(result.activityLevelCalories)}
            icon={<MinimalIcon name="activity" className="h-5 w-5" />}
          />

          <ResultCard
            label="Antrenament mediu"
            value={formatNumber(result.averageWorkoutCalories)}
            suffix="kcal / ședință"
            icon={<MinimalIcon name="training" className="h-5 w-5" />}
          />

          <ResultCard
            label="Antrenamente"
            value={formatNumber(result.trainingCalories)}
            suffix="kcal / zi, medie săptămânală"
            icon={<MinimalIcon name="training" className="h-5 w-5" />}
          />

          <ResultCard
            label="Total săptămânal"
            value={formatNumber(result.weeklyTrainingCalories)}
            suffix="kcal / săptămână din antrenamente"
            icon={<MinimalIcon name="training" className="h-5 w-5" />}
          />
        </div>
      </div>

      <div className="rounded-[2rem] border border-neutral-200 bg-white/90 p-5 shadow-[0_20px_80px_rgba(15,23,42,0.06)] backdrop-blur md:p-6">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-50 text-blue-700">
            <MinimalIcon name="trend" className="h-5 w-5" />
          </div>

          <h2 className="text-xl font-semibold text-neutral-950">
            Interval caloric țintă
          </h2>
        </div>

        <p className="mt-3 text-2xl font-semibold tracking-tight text-neutral-950 sm:text-3xl">
          {formatCalorieRange(result.realisticCalorieRange)}
        </p>

        <p className="mt-4 text-neutral-600">
          Ritm estimativ: <EstimatedRhythm result={result} />
        </p>
      </div>

      <HydrationPanel result={result} />

      {result.macros && (
        <div className="rounded-[2rem] border border-neutral-200 bg-white/90 p-5 shadow-[0_20px_80px_rgba(15,23,42,0.06)] backdrop-blur md:p-6">
          <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
            <div>
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-50 text-blue-700">
                  <MinimalIcon name="macros" className="h-5 w-5" />
                </div>

                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-700">
                  Macro-uri
                </p>
              </div>

              <h2 className="mt-3 text-2xl font-semibold tracking-tight text-neutral-950">
                Recomandare estimativă
              </h2>
            </div>

            <p className="text-sm text-neutral-500">
              calculate din targetul de{" "}
              {formatCaloriesPerDay(result.targetCalories)}
            </p>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-3">
            <MacroCard
              label="Proteine"
              value={formatGrams(result.macros.proteinGrams)}
              range={formatGramRange(result.macros.proteinRangeGrams)}
              icon={<MinimalIcon name="macros" className="h-5 w-5" />}
            />

            <MacroCard
              label="Grăsimi"
              value={formatGrams(result.macros.fatGrams)}
              range={formatGramRange(result.macros.fatRangeGrams)}
              icon={<MinimalIcon name="macros" className="h-5 w-5" />}
            />

            <MacroCard
              label="Carbohidrați"
              value={formatGrams(result.macros.carbohydrateGrams)}
              range={formatGramRange(result.macros.carbohydrateRangeGrams)}
              icon={<MinimalIcon name="macros" className="h-5 w-5" />}
            />
          </div>

          <MacroSplitBar result={result} />

          <p className="mt-5 leading-7 text-neutral-600">
            {result.macros.explanation}
          </p>
        </div>
      )}

      <div className="rounded-[2rem] border border-neutral-200 bg-white/90 p-5 shadow-[0_20px_80px_rgba(15,23,42,0.06)] backdrop-blur md:p-6">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-neutral-50 text-neutral-600">
            <MinimalIcon name="info" className="h-5 w-5" />
          </div>

          <h2 className="text-xl font-semibold text-neutral-950">Explicație</h2>
        </div>

        <p className="mt-4 leading-7 text-neutral-700">
          {result.explanation.summary}
        </p>

        <p className="mt-4 leading-7 text-neutral-600">
          {result.explanation.adjustmentAdvice}
        </p>

        <p className="mt-4 text-sm leading-6 text-neutral-500">
          {result.explanation.safetyNote}
        </p>
      </div>

      {result.warnings.length > 0 && (
        <div className="rounded-[2rem] border border-amber-200 bg-amber-50 p-5 shadow-[0_20px_80px_rgba(15,23,42,0.04)] md:p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-amber-700">
              <MinimalIcon name="warning" className="h-5 w-5" />
            </div>

            <h2 className="text-xl font-semibold text-amber-950">
              Atenționări
            </h2>
          </div>

          <div className="mt-4 space-y-4">
            {result.warnings.map((warning) => (
              <div key={warning.title}>
                <p className="font-semibold text-amber-950">
                  {warning.title}
                </p>

                <p className="mt-1 text-sm leading-6 text-amber-900/75">
                  {warning.message}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
