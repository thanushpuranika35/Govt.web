import { Clock3, Mail, MapPin, Phone } from "lucide-react";
import { useState, type FormEvent } from "react";

export function ContactPage() {
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitted(true);
    event.currentTarget.reset();
  };

  return (
    <div className="space-y-6">
      <header>
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-emerald-700">Help & support</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">Contact AnushPath</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
          Send feedback or use the official helplines below for urgent assistance.
        </p>
      </header>

      <div className="grid items-start gap-5 lg:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <h2 className="text-lg font-bold text-slate-900">Citizen support & feedback</h2>
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <label className="block text-sm font-semibold text-slate-700">
              Name
              <input required name="name" autoComplete="name" className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/20" />
            </label>
            <label className="block text-sm font-semibold text-slate-700">
              Email
              <input required name="email" type="email" autoComplete="email" className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/20" />
            </label>
            <label className="block text-sm font-semibold text-slate-700">
              Ticket ID <span className="font-normal text-slate-400">(optional)</span>
              <input name="ticketId" placeholder="KA-2026-101" className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/20" />
            </label>
            <label className="block text-sm font-semibold text-slate-700">
              Message
              <textarea required name="message" rows={4} className="mt-1.5 w-full resize-y rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/20" />
            </label>
            <button type="submit" className="min-h-11 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-800">
              Send message
            </button>
            {submitted && (
              <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm font-medium text-emerald-800">
                Thank you. Your feedback has been recorded for this demo.
              </p>
            )}
          </form>
        </section>

        <section className="space-y-4">
          <div className="rounded-2xl border border-red-200 bg-red-50 p-5 sm:p-6">
            <h2 className="text-lg font-bold text-slate-900">Emergency & grievance helplines</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <Helpline label="Karnataka Janaspandana" number="1902" href="tel:1902" />
              <Helpline label="Emergency response" number="112" href="tel:112" urgent />
              <Helpline label="Electricity (MESCOM / BESCOM)" number="1912" href="tel:1912" />
              <Helpline label="Water & sanitation desk" number="Contact local ULB / GP" />
            </div>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <h2 className="text-lg font-bold text-slate-900">District Collectorate</h2>
            <div className="mt-4 space-y-3 text-sm text-slate-600">
              <p className="flex items-start gap-2"><Clock3 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />Office hours vary by district; contact your district collectorate for current timings.</p>
              <p className="flex items-start gap-2"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />District Collectorate offices serve all Karnataka districts.</p>
              <p className="flex items-start gap-2"><Mail className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />For ticket-specific updates, include your ticket ID in the message.</p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

function Helpline({
  label,
  number,
  href,
  urgent = false,
}: {
  label: string;
  number: string;
  href?: string;
  urgent?: boolean;
}) {
  const Wrapper = href ? "a" : "div";
  return (
    <Wrapper
      {...(href ? { href } : {})}
      className={`rounded-xl border p-4 ${urgent ? "border-red-300 bg-white" : "border-slate-200 bg-white"}`}
    >
      <span className="flex items-center gap-2 text-xs font-semibold text-slate-600">
        <Phone className={`h-4 w-4 ${urgent ? "text-red-600" : "text-emerald-700"}`} />
        {label}
      </span>
      <span className={`mt-2 block text-lg font-bold ${urgent ? "text-red-700" : "text-slate-900"}`}>{number}</span>
    </Wrapper>
  );
}
