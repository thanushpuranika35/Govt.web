import { ArrowRight, ShieldCheck, UserRound, UsersRound } from "lucide-react";
import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "../context/useApp";

type Role = "Citizen";

const ROLES: { value: Role; label: string; icon: typeof UserRound }[] = [
  { value: "Citizen", label: "Citizen", icon: UserRound },
];

export function AuthPage() {
  const { setUserRole, setUserEmail } = useApp();
  const navigate = useNavigate();
  const [role, setRole] = useState<Role>("Citizen");
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const enterDemo = (nextRole: Role, nextEmail?: string) => {
    setUserRole(nextRole);
    setUserEmail(nextEmail ?? `demo.${nextRole.toLowerCase()}@anushpath.test`);
    navigate("/");
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    enterDemo(role, email);
  };

  return (
    <div className="mx-auto max-w-4xl">
      <section className="grid overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-lg md:grid-cols-[0.9fr_1.1fr]">
        <div className="bg-gradient-to-br from-slate-950 to-emerald-900 p-6 text-white sm:p-8">
          <div className="inline-flex rounded-xl bg-white/10 p-3"><UsersRound className="h-6 w-6" /></div>
          <h1 className="mt-5 text-2xl font-bold sm:text-3xl">Welcome to AnushPath</h1>
          <p className="mt-3 text-sm leading-6 text-slate-200">
            Sign in or create a demo citizen profile to register and track civic grievances.
          </p>
          <ul className="mt-6 space-y-3 text-sm text-slate-200">
            <li className="flex gap-2"><ShieldCheck className="h-4 w-4 shrink-0 text-emerald-300" />Role-based demo navigation</li>
            <li className="flex gap-2"><UserRound className="h-4 w-4 shrink-0 text-emerald-300" />No real credentials required for quick demos</li>
          </ul>
        </div>

        <div className="p-5 sm:p-8">
          <div className="flex gap-2 rounded-xl bg-slate-100 p-1" role="tablist" aria-label="Login or sign up">
            {(["login", "signup"] as const).map((option) => (
              <button key={option} type="button" role="tab" aria-selected={mode === option} onClick={() => setMode(option)} className={`flex-1 rounded-lg px-3 py-2 text-sm font-bold capitalize ${mode === option ? "bg-white text-slate-900 shadow-sm" : "text-slate-500"}`}>
                {option === "login" ? "Login" : "Sign Up"}
              </button>
            ))}
          </div>

          <div className="mt-5 grid grid-cols-1 gap-2" role="tablist" aria-label="Select account role">
            {ROLES.map(({ value, label, icon: Icon }) => (
              <button key={value} type="button" role="tab" aria-selected={role === value} onClick={() => setRole(value)} className={`flex min-h-16 flex-col items-center justify-center gap-1 rounded-xl border px-2 py-2 text-[11px] font-bold sm:text-xs ${role === value ? "border-emerald-600 bg-emerald-50 text-emerald-900 ring-1 ring-emerald-600" : "border-slate-200 text-slate-600 hover:bg-slate-50"}`}>
                <Icon className="h-4 w-4" />{label}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <label className="block text-sm font-semibold text-slate-700">
              Email
              <input required type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/20" />
            </label>
            <label className="block text-sm font-semibold text-slate-700">
              Password
              <input required minLength={6} type="password" autoComplete={mode === "login" ? "current-password" : "new-password"} value={password} onChange={(event) => setPassword(event.target.value)} className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/20" />
            </label>
            <p className="text-xs leading-5 text-slate-500">
              Demo mode: this form switches the local interface role; it does not authenticate against a production identity provider.
            </p>
            <button type="submit" className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-800">
              {mode === "login" ? "Continue" : "Create demo account"} <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <div className="my-5 flex items-center gap-3 text-xs font-semibold uppercase tracking-wide text-slate-400">
            <span className="h-px flex-1 bg-slate-200" />Quick demo login<span className="h-px flex-1 bg-slate-200" />
          </div>
          <div className="grid gap-2">
            {ROLES.map(({ value }) => (
              <button key={value} type="button" onClick={() => enterDemo(value)} className="min-h-10 rounded-lg border border-slate-200 px-2 py-2 text-xs font-bold text-slate-700 hover:border-emerald-400 hover:bg-emerald-50">
                {value} demo
              </button>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
