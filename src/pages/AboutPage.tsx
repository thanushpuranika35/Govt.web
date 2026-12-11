import { ArrowDown, ArrowRight, Bot, FileText, Languages, MapPin, ShieldAlert } from "lucide-react";
import { Link } from "react-router-dom";

const objectives = [
  ["Multilingual access", "Submit and follow up in English, Kannada, or Hindi.", Languages],
  ["AI verification", "Check department fit and photo consistency before routing.", Bot],
  ["Urgency triage", "Prioritize public-safety risks and time-sensitive issues.", ShieldAlert],
  ["Same-area grouping", "Connect reports about the same local incident.", MapPin],
  ["Transparent SLA", "Make expected response windows and escalation visible.", FileText],
] as const;

const steps = [
  ["01", "Submit", "Share the issue, location, and optional photo evidence."],
  ["02", "AI verify", "Check category and evidence, then prepare a formal letter."],
  ["03", "Officer action", "The responsible team reviews and updates the case."],
  ["04", "Citizen tracking", "Follow progress and support a related local report."],
];

export function AboutPage() {
  return (
    <div className="space-y-8">
      <header className="max-w-3xl">
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-emerald-700">
          About AnushPath
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
          Making public grievance resolution easier to navigate.
        </h1>
        <p className="mt-4 text-sm leading-7 text-slate-600 sm:text-base">
          AnushPath connects citizens and Karnataka public service teams with
          clearer information, structured reports, and visible progress.
        </p>
      </header>

      <section aria-label="Project overview">
        <article className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5 sm:p-6">
          <p className="text-xs font-bold uppercase tracking-wide text-emerald-800">
            Project overview
          </p>
          <h2 className="mt-2 text-lg font-bold text-slate-900">
            AnushPath · Karnataka Digital Governance &amp; Public Grievance Platform
          </h2>
          <p className="mt-3 text-sm leading-6 text-slate-700">
            AnushPath combines structured Karnataka district and taluk location
            details, AI-assisted verification, formal complaint letters,
            area-based grouping, and a shared SLA status timeline to support
            citizens and department officers end to end.
          </p>
        </article>
      </section>

      <section>
        <div className="mb-4">
          <h2 className="text-xl font-bold text-slate-900">Core objectives</h2>
          <p className="mt-1 text-sm text-slate-600">
            Designed around accessible, responsible public service on AnushPath.
          </p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {objectives.map(([title, detail, Icon]) => (
            <article key={title} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <Icon className="h-5 w-5 text-emerald-700" />
              <h3 className="mt-3 font-bold text-slate-900">{title}</h3>
              <p className="mt-1.5 text-sm leading-6 text-slate-600">{detail}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <h2 className="text-xl font-bold text-slate-900">How it works</h2>
        <div className="mt-5 grid gap-3 md:grid-cols-4">
          {steps.map(([number, title, detail], index) => (
            <article key={number} className="relative rounded-xl bg-slate-50 p-4">
              <span className="font-mono text-xs font-bold text-emerald-700">{number}</span>
              <h3 className="mt-2 font-bold text-slate-900">{title}</h3>
              <p className="mt-1.5 text-sm leading-5 text-slate-600">{detail}</p>
              {index < steps.length - 1 && (
                <ArrowRight className="absolute -right-3 top-1/2 z-10 hidden h-5 w-5 -translate-y-1/2 rounded-full bg-white text-emerald-700 md:block" />
              )}
              {index < steps.length - 1 && (
                <ArrowDown className="mt-3 h-4 w-4 text-emerald-700 md:hidden" />
              )}
            </article>
          ))}
        </div>
        <Link to="/register" className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-emerald-800 hover:underline">
          Start a complaint <ArrowRight className="h-4 w-4" />
        </Link>
      </section>
    </div>
  );
}
