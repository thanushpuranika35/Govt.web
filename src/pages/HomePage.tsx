import {
  ArrowRight,
  BarChart3,
  Bot,
  CheckCircle2,
  Clock3,
  FilePlus2,
  MapPin,
  ShieldCheck,
  Users,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useApp } from "../context/useApp";

const actionCards = [
  {
    to: "/register",
    title: "Register a Complaint",
    description: "Submit a civic issue with a location, description, and photos.",
    icon: FilePlus2,
    tone: "bg-emerald-50 text-emerald-800",
  },
  {
    to: "/track",
    title: "Track Existing Complaint",
    description: "Check progress with your ticket ID or registered phone number.",
    icon: MapPin,
    tone: "bg-sky-50 text-sky-800",
  },
  {
    to: "/assistant",
    title: "Ask AI Governance Assistant",
    description: "Get guidance in English, Kannada, or Hindi.",
    icon: Bot,
    tone: "bg-indigo-50 text-indigo-800",
  },
];

export function HomePage() {
  const { grievances, nowMs } = useApp();
  const today = new Date(nowMs).toDateString();
  const resolvedToday = grievances.filter(
    (item) =>
      item.status === "Resolved" &&
      new Date(item.updated_at).toDateString() === today,
  ).length;
  const activeDepartments = new Set(
    grievances
      .filter((item) => item.status !== "Resolved")
      .map((item) => item.routed_department),
  ).size;
  const averageSla = grievances.length
    ? Math.round(
        grievances.reduce(
          (sum, item) =>
            sum +
            (item.urgency === "High" ? 24 : item.urgency === "Medium" ? 48 : 72),
          0,
        ) / grievances.length,
      )
    : 0;
  const resolvedCount = grievances.filter(
    (item) => item.status === "Resolved",
  ).length;
  const stats = [
    { label: "Total complaints", value: grievances.length, icon: FilePlus2 },
    { label: "Resolved today", value: resolvedToday, icon: CheckCircle2 },
    { label: "Active departments", value: activeDepartments, icon: Users },
    { label: "Average SLA time", value: `${averageSla} hrs`, icon: Clock3 },
  ];

  return (
    <div className="space-y-8">
      <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950 px-6 py-10 text-white shadow-xl sm:px-10 sm:py-14">
        <div className="absolute -right-10 -top-20 h-72 w-72 rounded-full bg-emerald-400/10 blur-3xl" />
        <div className="relative max-w-3xl space-y-5">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200/20 bg-emerald-200/10 px-3 py-1.5 text-xs font-semibold text-emerald-100">
            <ShieldCheck className="h-4 w-4" />
            AnushPath · Karnataka Digital Governance &amp; Public Grievance Platform
          </div>
          <h1 className="text-3xl font-bold leading-tight tracking-tight sm:text-5xl">
            Your voice can move Karnataka forward.
          </h1>
          <p className="max-w-2xl text-sm leading-7 text-slate-200 sm:text-base">
            Report civic issues in English, Kannada, or Hindi. AI helps verify
            the right department, prepare a formal complaint, and keep you
            informed as your case moves toward resolution.
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <Link
              to="/register"
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-bold text-white shadow-lg transition hover:bg-emerald-400"
            >
              Register a Complaint <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/about"
              className="inline-flex min-h-11 items-center rounded-xl border border-white/25 px-5 py-3 text-sm font-semibold text-white hover:bg-white/10"
            >
              How AnushPath works
            </Link>
          </div>
        </div>
      </section>

      <section aria-label="Quick actions" className="grid gap-4 md:grid-cols-3">
        {actionCards.map(({ to, title, description, icon: Icon, tone }) => (
          <Link
            key={to}
            to={to}
            className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md sm:p-6"
          >
            <span className={`inline-flex rounded-xl p-3 ${tone}`}>
              <Icon className="h-5 w-5" />
            </span>
            <h2 className="mt-4 flex items-center justify-between gap-2 text-base font-bold text-slate-900">
              {title}
              <ArrowRight className="h-4 w-4 text-slate-400 transition group-hover:translate-x-1 group-hover:text-emerald-700" />
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">{description}</p>
          </Link>
        ))}
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-emerald-700">
              Live public snapshot
            </p>
            <h2 className="mt-1 text-xl font-bold text-slate-900">
              A clearer view of civic action
            </h2>
          </div>
          <Link
            to="/register"
            className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
          >
            Report an issue <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map(({ label, value, icon: Icon }) => (
            <div
              key={label}
              className="flex min-w-0 items-center gap-3 rounded-xl bg-slate-50 p-4"
            >
              <span className="rounded-lg bg-white p-2 text-emerald-700 shadow-sm">
                <Icon className="h-4 w-4" />
              </span>
              <div>
                <div className="text-xl font-bold text-slate-900">{value}</div>
                <div className="text-xs font-medium text-slate-500">{label}</div>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-4 flex items-center gap-2 text-xs text-slate-500">
          <BarChart3 className="h-4 w-4" />
          {resolvedCount} complaints resolved across the public register.
          <Link to="/analytics" className="font-semibold text-emerald-800 hover:underline">
            View analytics
          </Link>
        </div>
      </section>
    </div>
  );
}
