import {
  Activity,
  ArrowRight,
  BarChart3,
  Bot,
  CheckCircle2,
  Database,
  FilePlus2,
  Home,
  Info,
  Landmark,
  Mail,
  Menu,
  Phone,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useApp } from "../context/useApp";
import { isSupabaseConfigured } from "../services/grievanceStore";
import type { Language } from "../types/grievance";
import { GeminiKeyModal } from "./GeminiKeyModal";

const LANG_OPTIONS: { code: Language; label: string }[] = [
  { code: "en", label: "EN" },
  { code: "kn", label: "ಕನ್ನಡ" },
  { code: "hi", label: "हिन्दी" },
];

const PRIMARY_NAV_ITEMS = [
  { to: "/", label: "Home", end: true },
  { to: "/register", label: "Register Complaint" },
  { to: "/track", label: "Track Complaint" },
];

const DRAWER_PAGE_ITEMS = [
  { to: "/", label: "Home", icon: Home, end: true },
  { to: "/about", label: "About Us", icon: Info },
  { to: "/register", label: "Register Complaint", icon: FilePlus2 },
  { to: "/track", label: "Track Complaint", icon: Search },
  { to: "/assistant", label: "AI Assistant", icon: Bot },
  { to: "/analytics", label: "Analytics", icon: BarChart3 },
  { to: "/contact", label: "Contact Us", icon: Mail },
];

export function Navbar() {
  const { language, setLanguage, t, geminiConfigured, grievances } = useApp();
  const [modalOpen, setModalOpen] = useState(false);
  const [openMenuKey, setOpenMenuKey] = useState<string | null>(null);
  const [quickTrackQuery, setQuickTrackQuery] = useState("");
  const navigate = useNavigate();
  const location = useLocation();
  const routeKey = `${location.pathname}${location.search}`;
  const menuOpen = openMenuKey === routeKey;

  useEffect(() => {
    if (!menuOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpenMenuKey(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [menuOpen]);

  const resolvedCount = grievances.filter(
    (g) => g.status === "Resolved",
  ).length;
  const activeCount = grievances.length - resolvedCount;
  const supabaseLive = isSupabaseConfigured();

  const navClass = ({ isActive }: { isActive: boolean }) =>
    `inline-flex min-h-9 items-center justify-center whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
      isActive
        ? "bg-emerald-700 text-white shadow-sm"
        : "text-slate-600 hover:bg-emerald-50 hover:text-emerald-900"
    }`;

  const handleQuickTrack = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = quickTrackQuery.trim();
    setOpenMenuKey(null);
    if (trimmed) {
      navigate(`/track?ticket=${encodeURIComponent(trimmed)}`);
      setQuickTrackQuery("");
    } else {
      navigate("/track");
    }
  };

  const languageToggle = (
    <div
      className="inline-flex shrink-0 rounded-lg border border-slate-200 bg-slate-100 p-0.5"
      role="group"
      aria-label="Language toggle"
    >
      {LANG_OPTIONS.map((opt) => (
        <button
          key={opt.code}
          type="button"
          onClick={() => setLanguage(opt.code)}
          className={`rounded-md px-1.5 py-1 text-[11px] font-semibold transition sm:px-2 ${
            language === opt.code
              ? "bg-white text-slate-900 shadow-xs"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );

  return (
    <>
      <header className="no-print sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 shadow-sm backdrop-blur-md">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-2 px-3 py-2.5 sm:gap-3 sm:px-6">
          {/* Left: Brand Logo + AnushPath Title */}
          <Link to="/" className="flex min-w-0 shrink items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-slate-900 to-emerald-700 text-white shadow-sm sm:h-10 sm:w-10">
              <Landmark className="h-4 w-4 sm:h-5 sm:w-5" />
            </div>
            <div className="min-w-0">
              <div className="truncate text-sm font-bold tracking-tight text-slate-900 sm:text-base">
                AnushPath
              </div>
              <p className="hidden max-w-[230px] truncate text-[11px] text-slate-500 sm:block xl:max-w-none">
                {t.appSubtitle}
              </p>
            </div>
          </Link>

          {/* Center: Core Primary Links on Desktop */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center justify-center gap-1 lg:flex"
          >
            {PRIMARY_NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={Boolean(item.end)}
                onClick={() => setOpenMenuKey(null)}
                className={navClass}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Right: AI Assistant Icon, Language Toggle, and Three-Line Menu */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <NavLink
              to="/assistant"
              onClick={() => setOpenMenuKey(null)}
              title="AI Assistant"
              aria-label="AI Assistant"
              className={({ isActive }) =>
                `inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold transition ${
                  isActive
                    ? "border-indigo-600 bg-indigo-600 text-white shadow-sm"
                    : "border-indigo-200 bg-indigo-50 text-indigo-800 hover:bg-indigo-100"
                }`
              }
            >
              <Bot className="h-4 w-4 shrink-0" />
              <span className="hidden sm:inline">AI Assistant</span>
              <Sparkles className="hidden h-3 w-3 shrink-0 opacity-80 xl:inline" />
            </NavLink>

            {languageToggle}

            <button
              type="button"
              onClick={() => setOpenMenuKey(menuOpen ? null : routeKey)}
              aria-label={
                menuOpen ? "Close navigation menu" : "Open navigation menu"
              }
              aria-expanded={menuOpen}
              aria-controls="anushpath-menu-drawer"
              title="Open menu"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-50 hover:text-slate-950"
            >
              {menuOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Slide-over Three-Line Navigation & Quick Actions Drawer (PC + Mobile) */}
      {menuOpen && (
        <div className="no-print fixed inset-0 z-50 flex justify-end">
          <div
            aria-hidden="true"
            onClick={() => setOpenMenuKey(null)}
            className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs transition-opacity"
          />
          <aside
            id="anushpath-menu-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Portal navigation and quick actions"
            className="relative z-10 flex h-full w-full max-w-sm flex-col overflow-y-auto border-l border-slate-200 bg-white shadow-2xl"
          >
            {/* Drawer Header */}
            <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-slate-200 bg-white/95 px-5 py-4 backdrop-blur-sm">
              <div className="flex min-w-0 items-center gap-2.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-slate-900 to-emerald-700 text-white">
                  <Landmark className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-slate-900">
                    AnushPath
                  </p>
                  <p className="truncate text-[11px] text-slate-500">
                    {t.appSubtitle}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpenMenuKey(null)}
                aria-label="Close navigation menu"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 space-y-6 p-5">
              {/* Citizen Portal Pages */}
              <section aria-label="Portal pages">
                <h2 className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Portal Pages
                </h2>
                <nav className="mt-2.5 grid gap-1">
                  {DRAWER_PAGE_ITEMS.map(({ to, label, icon: Icon, end }) => (
                    <NavLink
                      key={to}
                      to={to}
                      end={Boolean(end)}
                      onClick={() => setOpenMenuKey(null)}
                      className={({ isActive }) =>
                        `flex min-h-10 items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-semibold transition ${
                          isActive
                            ? "bg-emerald-50 text-emerald-800"
                            : "text-slate-700 hover:bg-slate-50 hover:text-slate-950"
                        }`
                      }
                    >
                      <Icon className="h-4 w-4 shrink-0 text-slate-500" />
                      {label}
                    </NavLink>
                  ))}
                </nav>
              </section>

              {/* Quick Home Page Actions & Highlights */}
              <section
                aria-label="Quick actions and highlights"
                className="space-y-3 border-t border-slate-200 pt-5"
              >
                <h2 className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Quick Actions &amp; Highlights
                </h2>

                <Link
                  to="/register"
                  onClick={() => setOpenMenuKey(null)}
                  className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50/80 p-3.5 text-emerald-950 transition hover:bg-emerald-100/80"
                >
                  <div className="flex items-center gap-3">
                    <span className="rounded-lg bg-emerald-600 p-2 text-white">
                      <FilePlus2 className="h-4 w-4" />
                    </span>
                    <div>
                      <div className="text-sm font-bold">
                        Quick Register Grievance
                      </div>
                      <div className="text-xs text-emerald-800">
                        File a civic issue with photo &amp; location
                      </div>
                    </div>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-emerald-700" />
                </Link>

                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                  <Link
                    to="/track"
                    onClick={() => setOpenMenuKey(null)}
                    className="flex items-center justify-between text-sm font-bold text-slate-900 hover:text-emerald-800"
                  >
                    <span className="flex items-center gap-2">
                      <Search className="h-4 w-4 text-sky-700" />
                      Track by Ticket ID / Phone
                    </span>
                    <ArrowRight className="h-4 w-4 text-slate-400" />
                  </Link>
                  <form onSubmit={handleQuickTrack} className="mt-2.5 flex gap-2">
                    <input
                      type="text"
                      value={quickTrackQuery}
                      onChange={(e) => setQuickTrackQuery(e.target.value)}
                      placeholder="e.g. KA-2026-102 or 98..."
                      aria-label="Track by Ticket ID or Phone"
                      className="min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:border-emerald-600 focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="shrink-0 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
                    >
                      Track
                    </button>
                  </form>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-3.5">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-slate-700">
                      <Activity className="h-4 w-4 text-emerald-700" />
                      Live Grievance Stats Summary
                    </span>
                    <Link
                      to="/analytics"
                      onClick={() => setOpenMenuKey(null)}
                      className="text-xs font-semibold text-emerald-700 hover:underline"
                    >
                      Details
                    </Link>
                  </div>
                  <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                    <div className="rounded-lg bg-slate-50 p-2">
                      <div className="text-base font-bold text-slate-900">
                        {grievances.length}
                      </div>
                      <div className="text-[10px] font-medium text-slate-500">
                        Total
                      </div>
                    </div>
                    <div className="rounded-lg bg-emerald-50 p-2">
                      <div className="flex items-center justify-center gap-1 text-base font-bold text-emerald-800">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {resolvedCount}
                      </div>
                      <div className="text-[10px] font-medium text-emerald-700">
                        Resolved
                      </div>
                    </div>
                    <div className="rounded-lg bg-amber-50 p-2">
                      <div className="text-base font-bold text-amber-800">
                        {activeCount}
                      </div>
                      <div className="text-[10px] font-medium text-amber-700">
                        Active
                      </div>
                    </div>
                  </div>
                </div>

                <div className="rounded-xl border border-red-200 bg-red-50/70 p-3.5">
                  <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
                    <Phone className="h-4 w-4 text-red-600" />
                    Karnataka Citizen Helplines (1902 / 112)
                  </div>
                  <div className="mt-2.5 grid grid-cols-2 gap-2">
                    <a
                      href="tel:1902"
                      className="rounded-lg border border-emerald-200 bg-white px-2.5 py-2 text-center text-xs font-bold text-emerald-800 hover:bg-emerald-50"
                    >
                      Janaspandana 1902
                    </a>
                    <a
                      href="tel:112"
                      className="rounded-lg border border-red-200 bg-white px-2.5 py-2 text-center text-xs font-bold text-red-700 hover:bg-red-50"
                    >
                      Emergency 112
                    </a>
                  </div>
                </div>
              </section>

              {/* AI & Data Mode Settings */}
              <section className="space-y-2 border-t border-slate-200 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setOpenMenuKey(null);
                    setModalOpen(true);
                  }}
                  className={`flex min-h-10 w-full items-center justify-between rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                    geminiConfigured
                      ? "border-indigo-200 bg-indigo-50 text-indigo-700 hover:bg-indigo-100"
                      : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <Sparkles className="h-4 w-4" />
                    {geminiConfigured ? t.aiBadgeGemini : t.aiBadgeFallback}
                  </span>
                  <span className="text-[11px] underline">Configure</span>
                </button>
                <div
                  className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium ${
                    supabaseLive
                      ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                      : "border-slate-200 bg-slate-50 text-slate-600"
                  }`}
                >
                  <Database className="h-3.5 w-3.5" />
                  {supabaseLive ? t.modeBadgeSupabase : t.modeBadgeLocal}
                </div>
              </section>
            </div>
          </aside>
        </div>
      )}

      <GeminiKeyModal open={modalOpen} onClose={() => setModalOpen(false)} />
    </>
  );
}
