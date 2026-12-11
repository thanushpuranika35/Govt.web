import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  Landmark,
  Lock,
  LogOut,
  ShieldCheck,
} from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { BrowserRouter } from "react-router-dom";
import { AppProvider } from "./context/AppContext";
import { AdminDashboard } from "./pages/AdminDashboard";
import {
  ADMIN_AUTH_EVENT,
  clearAdminSession,
  getAdminSession,
  saveAdminSession,
  validateAdminCredentials,
  type AdminSession,
} from "./utils/adminAuth";

function AdminPortalShell() {
  const [adminSession, setAdminSession] = useState<AdminSession | null>(() =>
    getAdminSession(),
  );
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    const syncAdmin = () => setAdminSession(getAdminSession());
    window.addEventListener(ADMIN_AUTH_EVENT, syncAdmin);
    window.addEventListener("storage", syncAdmin);
    return () => {
      window.removeEventListener(ADMIN_AUTH_EVENT, syncAdmin);
      window.removeEventListener("storage", syncAdmin);
    };
  }, []);

  const handleAdminLogin = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage(null);

    const validation = validateAdminCredentials(email, password);
    if (!validation.valid || !validation.allowedDepartment) {
      setErrorMessage(
        "Invalid official department credentials. Please sign in with your authorized department email and password.",
      );
      return;
    }

    const nextSession: AdminSession = {
      email: validation.normalizedEmail,
      role: `${validation.allowedDepartment} Department`,
      allowedDepartment: validation.allowedDepartment,
      loggedIn: true,
      loggedInAt: new Date().toISOString(),
    };
    saveAdminSession(nextSession);
    setAdminSession(nextSession);
  };

  const handleLogout = () => {
    clearAdminSession();
    setAdminSession(null);
    setPassword("");
    setErrorMessage(null);
  };

  if (!adminSession) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-slate-100 px-4 py-8 text-slate-900">
        <div className="w-full max-w-md">
          <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl">
            <div className="bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950 p-6 text-white">
              <div className="inline-flex items-center gap-2 rounded-xl bg-white/10 p-2.5 text-emerald-300">
                <ShieldCheck className="h-5 w-5" />
                <Lock className="h-4 w-4" />
              </div>
              <h1 className="mt-4 text-xl font-bold tracking-tight sm:text-2xl">
                AnushPath — Official Admin Portal
              </h1>
              <p className="mt-1.5 text-xs leading-5 text-slate-300 sm:text-sm">
                Authorized Department &amp; District Control Access
              </p>
            </div>

            <div className="p-6">
              <form onSubmit={handleAdminLogin} className="space-y-4">
                <div>
                  <label
                    htmlFor="admin-email"
                    className="block text-xs font-semibold uppercase tracking-wide text-slate-700"
                  >
                    Official Email ID
                  </label>
                  <input
                    id="admin-email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="department@anushpath.gov.in"
                    className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                  />
                </div>

                <div>
                  <label
                    htmlFor="admin-password"
                    className="block text-xs font-semibold uppercase tracking-wide text-slate-700"
                  >
                    Password
                  </label>
                  <div className="relative mt-1.5">
                    <input
                      id="admin-password"
                      type={showPassword ? "text" : "password"}
                      required
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter official password"
                      className="w-full rounded-xl border border-slate-300 py-2.5 pl-3.5 pr-11 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                      className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                {errorMessage && (
                  <div
                    role="alert"
                    className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-800"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                    <span>{errorMessage}</span>
                  </div>
                )}

                <button
                  type="submit"
                  className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-800"
                >
                  Sign In
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>
            </div>
          </section>

          <div className="mt-5 text-center">
            <a
              href="/index.html"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 transition hover:text-emerald-800 hover:underline"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Citizen Portal (index.html)
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Standalone Top Admin Header */}
      <header className="no-print sticky top-0 z-40 border-b border-slate-200 bg-white/95 shadow-sm backdrop-blur-md">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-slate-900 to-emerald-700 text-white shadow-sm">
              <Landmark className="h-4 w-4" />
            </div>
            <div>
              <div className="text-sm font-bold tracking-tight text-slate-900 sm:text-base">
                AnushPath Admin Control
              </div>
              <p className="text-[11px] text-slate-500">
                {adminSession.allowedDepartment} Department Control Portal
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-900">
              <ShieldCheck className="h-4 w-4 text-emerald-700" />
              <span>
                {adminSession.allowedDepartment} Department Control Portal —{" "}
                {adminSession.email}
              </span>
            </div>

            <a
              href="/index.html"
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Citizen Portal
            </a>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-bold text-red-700 transition hover:bg-red-100"
            >
              <LogOut className="h-3.5 w-3.5" />
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
        <AdminDashboard session={adminSession} />
      </main>
    </div>
  );
}

export function AdminApp() {
  return (
    <AppProvider>
      <BrowserRouter>
        <AdminPortalShell />
      </BrowserRouter>
    </AppProvider>
  );
}

export default AdminApp;
