// app/page.tsx

import { BrandLogo } from "@/components/BrandLogo";
import { CalculatorForm } from "@/components/CalculatorForm";
import { CalculatorGate, DisclaimerSection } from "@/components/DisclaimerGate";
import { MinimalIcon } from "@/components/MinimalIcon";

export default function Home() {
  return (
    <main className="bio-light-background min-h-screen px-4 py-4 text-neutral-950 md:py-10">
      <section className="relative z-10 mx-auto flex max-w-3xl flex-col gap-6 md:gap-8">
        <header className="rounded-[2rem] border border-blue-900/10 bg-white/85 p-5 shadow-[0_20px_80px_rgba(15,23,42,0.08)] backdrop-blur md:p-7">
          <div className="flex flex-col gap-5 md:flex-row md:items-start md:justify-between">
            <BrandLogo />

            <div className="flex flex-wrap gap-2 md:gap-3">
              <span className="rounded-full border border-blue-700/15 bg-blue-50 px-3 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-blue-800 md:px-4">
                BMR / TDEE / Macro
              </span>

              <span className="rounded-full border border-neutral-200 bg-white px-3 py-2 text-xs font-medium text-neutral-500 md:px-4">
                Estimări, nu valori absolute
              </span>
            </div>
          </div>

          <div className="mt-7 grid gap-6 lg:mt-10">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.22em] text-blue-700">
                Calculator calorii, activitate și hidratare
              </p>

              <h1 className="mt-3 max-w-4xl text-4xl font-semibold tracking-tight text-neutral-950 md:mt-4 md:text-6xl">
                Calculează. Înțelege. Progresează.
              </h1>

              <p className="mt-4 max-w-2xl text-lg font-medium leading-7 text-neutral-800 md:text-xl">
                Un punct de pornire clar pentru nutriție, activitate și progres.
              </p>

              <p className="mt-3 max-w-2xl text-sm leading-6 text-neutral-600 md:text-base md:leading-7">
                Estimează necesarul caloric zilnic, TDEE, macro-uri și
                hidratare pe baza stilului tău de viață, pașilor,
                antrenamentelor și obiectivului.
              </p>

              <p className="mt-3 max-w-2xl text-sm leading-6 text-neutral-500 md:text-base md:leading-7">
                Pe înțelesul tuturor:{" "}
                <span className="font-semibold text-neutral-700">BMR</span> este
                rata metabolică bazală, adică energia arsă în repaus, iar{" "}
                <span className="font-semibold text-neutral-700">TDEE</span> este
                necesarul energetic zilnic total, adică tot ce consumi într-o zi
                obișnuită.
              </p>
            </div>

            <div className="rounded-3xl border border-blue-900/10 bg-blue-50/75 p-5 shadow-sm">
              <div className="flex gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white text-blue-700 shadow-sm md:h-12 md:w-12">
                  <MinimalIcon name="check" className="h-5 w-5" />
                </div>

                <div>
                  <h2 className="text-base font-semibold text-neutral-950">
                    Estimări realiste, explicații simple
                  </h2>

                  <p className="mt-2 text-sm leading-6 text-neutral-600">
                    Rezultatele sunt gândite ca punct de pornire. Ajustarea se
                    face după progres, energie, aderență și performanță.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 grid gap-3 md:mt-8 md:grid-cols-3">
            <div className="rounded-3xl border border-neutral-200 bg-white/85 p-5 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-blue-50 text-blue-700">
                  <MinimalIcon name="calculator" className="h-5 w-5" />
                </div>

                <p className="text-sm font-semibold text-neutral-950">
                  1. Completezi datele
                </p>
              </div>

              <p className="mt-3 text-sm leading-6 text-neutral-500">
                Vârstă, înălțime, greutate, pași, job, activitate și
                antrenamente.
              </p>
            </div>

            <div className="rounded-3xl border border-neutral-200 bg-white/85 p-5 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-blue-50 text-blue-700">
                  <MinimalIcon name="target" className="h-5 w-5" />
                </div>

                <p className="text-sm font-semibold text-neutral-950">
                  2. Primești o estimare
                </p>
              </div>

              <p className="mt-3 text-sm leading-6 text-neutral-500">
                BMR, TDEE, target caloric, macro-uri, hidratare și interval
                realist.
              </p>
            </div>

            <div className="rounded-3xl border border-neutral-200 bg-white/85 p-5 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-blue-50 text-blue-700">
                  <MinimalIcon name="trend" className="h-5 w-5" />
                </div>

                <p className="text-sm font-semibold text-neutral-950">
                  3. Ajustezi după progres
                </p>
              </div>

              <p className="mt-3 text-sm leading-6 text-neutral-500">
                Urmărește 2-3 săptămâni media greutății, energia și aderența.
              </p>
            </div>
          </div>
        </header>

        <CalculatorGate>
          <CalculatorForm />
        </CalculatorGate>

        <div className="rounded-[2rem] border border-neutral-200 bg-white/85 p-6 shadow-[0_20px_80px_rgba(15,23,42,0.06)] backdrop-blur md:p-8">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-700">
            Cum interpretezi rezultatele
          </p>

          <div className="mt-6 grid gap-5 md:grid-cols-3">
            <div className="rounded-3xl border border-neutral-200 bg-white p-5">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-blue-50 text-blue-700">
                <MinimalIcon name="info" className="h-5 w-5" />
              </div>

              <h2 className="mt-4 text-lg font-semibold text-neutral-950">
                Estimare, nu verdict
              </h2>

              <p className="mt-3 text-sm leading-6 text-neutral-500">
                Consumul real poate varia în funcție de somn, stres, digestie,
                retenție de apă, acuratețea pașilor și intensitatea reală a
                antrenamentelor.
              </p>
            </div>

            <div className="rounded-3xl border border-neutral-200 bg-white p-5">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-blue-50 text-blue-700">
                <MinimalIcon name="trend" className="h-5 w-5" />
              </div>

              <h2 className="mt-4 text-lg font-semibold text-neutral-950">
                Ajustare treptată
              </h2>

              <p className="mt-3 text-sm leading-6 text-neutral-500">
                Dacă după 2-3 săptămâni progresul nu merge în direcția dorită,
                ajustează cu aproximativ 100-200 kcal pe zi.
              </p>
            </div>

            <div className="rounded-3xl border border-neutral-200 bg-white p-5">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-amber-50 text-amber-700">
                <MinimalIcon name="shield" className="h-5 w-5" />
              </div>

              <h2 className="mt-4 text-lg font-semibold text-neutral-950">
                Siguranță
              </h2>

              <p className="mt-3 text-sm leading-6 text-neutral-500">
                Calculatorul nu oferă diagnostic medical. În caz de diabet,
                sarcină, afecțiuni metabolice, tratamente medicale sau istoric
                de tulburări alimentare, cere ghidaj specializat.
              </p>
            </div>
          </div>

          <details className="group mt-6 rounded-3xl border border-neutral-200 bg-white p-5">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-base font-semibold text-neutral-950">
              Cum calculăm estimările
              <span className="text-sm font-medium text-blue-700 transition group-open:rotate-180">
                <MinimalIcon name="trend" className="h-5 w-5" />
              </span>
            </summary>

            <div className="mt-4 grid gap-3 text-sm leading-6 text-neutral-600">
              <p>
                <span className="font-semibold text-neutral-950">BMR</span> este
                estimat cu formula Mifflin-St Jeor, pe baza sexului, vârstei,
                înălțimii și greutății.
              </p>

              <p>
                <span className="font-semibold text-neutral-950">TDEE</span> nu
                folosește un singur multiplicator de activitate. Însumează BMR,
                activitatea zilnică (pași, job și mișcare generală) și
                antrenamentele, aduse la o medie zilnică. Pașii, jobul și
                nivelul de activitate sunt ajustate între ele ca să nu numere de
                două ori aceeași mișcare.
              </p>

              <p>
                <span className="font-semibold text-neutral-950">
                  Target, macro și hidratare
                </span>{" "}
                pornesc de la TDEE: obiectivul setează un deficit sau surplus
                moderat, proteinele și grăsimile sunt estimate pe kilogram, iar
                carbohidrații completează energia rămasă.
              </p>

              <p className="text-neutral-500">
                Constantele folosite sunt repere conservatoare, calibrate ca să
                reducă riscul de supraestimare. Sunt estimări, nu valori
                validate clinic, și se ajustează după progresul real.
              </p>
            </div>
          </details>
        </div>

        <DisclaimerSection />

        <footer className="rounded-[2rem] border border-neutral-200 bg-white/85 p-5 shadow-[0_20px_80px_rgba(15,23,42,0.06)] backdrop-blur md:p-7">
          <div className="grid gap-6 lg:grid-cols-[2fr_3fr] lg:items-start">
            <div className="lg:col-span-2">
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-700">
                BMR TDEE Calculator
              </p>

              <h2 className="mt-3 text-2xl font-semibold tracking-tight text-neutral-950">
                Nutriție, activitate și progres într-un format clar.
              </h2>

              <p className="mt-3 text-sm leading-6 text-neutral-500">
                Creat pentru clienți de sală și populația generală care vor
                estimări realiste, nu promisiuni rapide.
              </p>
            </div>

            <div className="rounded-3xl border border-neutral-200 bg-neutral-50/80 p-4">
              <p className="text-sm font-semibold text-neutral-950">
                Branding & contacte
              </p>

              <div className="mt-4 flex flex-col gap-3">
                <a
                  href="https://www.instagram.com/alecsmihai?igsh=YjQ2MHB1dXpsc3hq&utm_source=qr"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram: @alecsmihai"
                  className="flex items-center gap-3 rounded-2xl border border-neutral-200 bg-white px-4 py-3 text-sm font-semibold text-neutral-700 shadow-sm transition hover:border-blue-700/25 hover:bg-blue-50/50"
                >
                  <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-blue-50 text-blue-700">
                    <MinimalIcon name="instagram" className="h-4 w-4" />
                  </span>
                  @alecsmihai
                </a>

                <a
                  href="https://www.instagram.com/sangymbrick?utm_source=ig_web_button_share_sheet&avpt=ZDNlZDc0MzIxNw=="
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram Sala Brick: @sangymbrick"
                  className="flex items-center gap-3 rounded-2xl border border-neutral-200 bg-white px-4 py-3 text-sm font-semibold text-neutral-700 shadow-sm transition hover:border-blue-700/25 hover:bg-blue-50/50"
                >
                  <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-blue-50 text-blue-700">
                    <MinimalIcon name="instagram" className="h-4 w-4" />
                  </span>
                  @sangymbrick
                </a>
              </div>
            </div>

            <div className="rounded-3xl border border-neutral-200 bg-neutral-50/80 p-4">
              <BrandLogo variant="footer" />

              <div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50/80 p-4">
                <div className="flex items-start gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-white text-amber-700">
                    <MinimalIcon name="shield" className="h-4 w-4" />
                  </div>

                  <p className="text-xs leading-5 text-amber-900/80">
                    Rezultatele sunt estimări orientative și nu înlocuiesc
                    evaluarea medicală sau nutrițională individuală.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-3 border-t border-neutral-200 pt-5 text-xs leading-5 text-neutral-500 md:flex-row md:items-center md:justify-between">
            <p>© BMR TDEE Calculator by Alexandru Mihai.</p>
            <p>Un punct de pornire clar pentru nutriție, activitate și progres.</p>
          </div>
        </footer>
      </section>
    </main>
  );
}
