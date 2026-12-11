import { Landmark } from "lucide-react";
import { Link } from "react-router-dom";

const FOOTER_LINKS = [
  { to: "/", label: "Home" },
  { to: "/about", label: "About Us" },
  { to: "/register", label: "Register Complaint" },
  { to: "/track", label: "Track Complaint" },
  { to: "/assistant", label: "AI Assistant" },
  { to: "/analytics", label: "Analytics" },
  { to: "/contact", label: "Contact Us" },
];

export function Footer() {
  return (
    <footer className="no-print mt-10 border-t border-slate-800 bg-slate-900 text-slate-300">
      <div className="mx-auto grid max-w-[1440px] gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[1.2fr_2fr_1fr]">
        <div>
          <div className="flex items-center gap-2 font-bold text-white">
            <span className="rounded-lg bg-emerald-600 p-2 text-white">
              <Landmark className="h-4 w-4" />
            </span>
            <div>
              <div>AnushPath</div>
              <div className="text-[11px] font-normal text-slate-400">
                Karnataka Digital Governance &amp; Public Grievance Platform
              </div>
            </div>
          </div>
          <p className="mt-3 max-w-xs text-xs leading-5 text-slate-400">
            A citizen-first public grievance portal for clear reporting and
            transparent follow-up.
          </p>
        </div>
        <div>
          <h2 className="text-xs font-bold uppercase tracking-wide text-slate-400">
            Quick links
          </h2>
          <nav
            aria-label="Footer navigation"
            className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 sm:grid-cols-3"
          >
            {FOOTER_LINKS.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className="text-xs font-medium text-slate-300 transition hover:text-emerald-400 hover:underline"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
        <div>
          <h2 className="text-xs font-bold uppercase tracking-wide text-slate-400">
            Citizen helplines
          </h2>
          <div className="mt-3 flex flex-wrap gap-2">
            <a
              href="tel:112"
              className="rounded-lg border border-red-500/30 bg-red-500/15 px-3 py-2 text-xs font-bold text-red-200 transition hover:bg-red-500/25"
            >
              Emergency 112
            </a>
            <a
              href="tel:1902"
              className="rounded-lg border border-emerald-500/30 bg-emerald-500/15 px-3 py-2 text-xs font-bold text-emerald-300 transition hover:bg-emerald-500/25"
            >
              Janaspandana 1902
            </a>
          </div>
        </div>
      </div>
      <div className="border-t border-slate-800 px-4 py-3 text-center text-[11px] text-slate-400">
        AnushPath · Karnataka Digital Governance &amp; Public Grievance Platform
      </div>
    </footer>
  );
}
