import {
  AlertTriangle,
  Award,
  Building,
  CheckCircle2,
  ClipboardList,
  Download,
  Flame,
  Trees,
} from "lucide-react";
import { useMemo, useState } from "react";
import { AreaTypeBadge, CategoryIcon } from "../components/Badges";
import { useApp } from "../context/useApp";
import { COMPLAINT_TITLES, type AreaType } from "../types/grievance";

export function GovernanceAnalytics() {
  const { t, grievances } = useApp();
  const [areaFilter, setAreaFilter] = useState<AreaType | "ALL">("ALL");

  const areaSplit = useMemo(() => {
    const totalAll = grievances.length;
    const urbanCount = grievances.filter((g) => g.area_type === "Urban").length;
    const ruralCount = grievances.filter((g) => g.area_type === "Rural").length;
    const urbanPct =
      totalAll > 0 ? Math.round((urbanCount / totalAll) * 100) : 0;
    const ruralPct = totalAll > 0 ? 100 - urbanPct : 0;
    return { totalAll, urbanCount, ruralCount, urbanPct, ruralPct };
  }, [grievances]);

  const metrics = useMemo(() => {
    const scoped =
      areaFilter === "ALL"
        ? grievances
        : grievances.filter((g) => g.area_type === areaFilter);

    const total = scoped.length;
    const highActive = scoped.filter(
      (g) => g.urgency === "High" && g.status !== "Resolved",
    ).length;
    const escalated = scoped.filter((g) => g.status === "Escalated").length;
    const resolved = scoped.filter((g) => g.status === "Resolved").length;
    const resolutionRate = total > 0 ? Math.round((resolved / total) * 100) : 0;

    const byCategory = COMPLAINT_TITLES.map((cat) => {
      const items = scoped.filter((g) => g.complaint_title === cat);
      const catResolved = items.filter((g) => g.status === "Resolved").length;
      const catEscalated = items.filter((g) => g.status === "Escalated").length;
      const catHighActive = items.filter(
        (g) => g.urgency === "High" && g.status !== "Resolved",
      ).length;
      const slaCompliance =
        items.length > 0
          ? Math.round(((items.length - catEscalated) / items.length) * 100)
          : 100;

      return {
        category: cat,
        count: items.length,
        resolved: catResolved,
        escalated: catEscalated,
        highActive: catHighActive,
        slaCompliance,
        sharePct: total > 0 ? Math.round((items.length / total) * 100) : 0,
      };
    });

    // Dynamic Top Districts / Taluks across Karnataka
    const regionMap = new Map<
      string,
      {
        key: string;
        district: string;
        taluk: string;
        area_type: AreaType;
        count: number;
      }
    >();

    for (const item of scoped) {
      const key = `${item.district}::${item.taluk}::${item.area_type}`;
      const existing = regionMap.get(key);
      if (existing) {
        existing.count += 1;
      } else {
        regionMap.set(key, {
          key,
          district: item.district,
          taluk: item.taluk,
          area_type: item.area_type,
          count: 1,
        });
      }
    }

    const topRegions = Array.from(regionMap.values())
      .map((entry) => ({
        ...entry,
        sharePct: total > 0 ? Math.round((entry.count / total) * 100) : 0,
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);

    const leaderboard = [...byCategory].sort((a, b) => {
      if (b.slaCompliance !== a.slaCompliance) {
        return b.slaCompliance - a.slaCompliance;
      }
      return b.resolved - a.resolved;
    });

    return {
      total,
      highActive,
      escalated,
      resolutionRate,
      byCategory,
      topRegions,
      leaderboard,
    };
  }, [grievances, areaFilter]);

  const downloadSummaryReport = () => {
    const headers = [
      "Ticket ID",
      "Category",
      "District",
      "Taluk",
      "Area",
      "Department",
      "Urgency",
      "Status",
      "Affected Citizens",
      "Created At",
    ];
    const quoteCsv = (value: string | number) => {
      const text = String(value).replace(/"/g, '""');
      const safe = /^[=+\-@]/.test(text) ? `'${text}` : text;
      return `"${safe}"`;
    };
    const rows = grievances.map((item) => [
      item.ticket_id,
      item.complaint_title,
      item.district,
      item.taluk,
      item.area_type,
      item.routed_department,
      item.urgency,
      item.status,
      item.affected_citizens_count,
      item.created_at,
    ]);
    const csv = [headers, ...rows]
      .map((row) => row.map(quoteCsv).join(","))
      .join("\r\n");
    const url = URL.createObjectURL(
      new Blob([`\uFEFF${csv}`], { type: "text/csv;charset=utf-8" }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = "anushpath-karnataka-summary.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            {t.analyticsTitle}
          </h1>
          <p className="mt-1 text-sm text-slate-600">{t.analyticsSubtitle}</p>
        </div>

        {/* Urban vs Rural Filter Toggle */}
        <div className="flex flex-wrap items-center gap-2">
          <div
            className="inline-flex rounded-xl border border-slate-200 bg-white p-1 shadow-xs"
            role="group"
            aria-label="Urban vs Rural filter"
          >
            {(["ALL", "Urban", "Rural"] as const).map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => setAreaFilter(opt)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  areaFilter === opt
                    ? "bg-slate-900 text-white shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {opt === "ALL" ? t.filterAreaAll : t.areas[opt]}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={downloadSummaryReport}
            className="inline-flex min-h-9 items-center gap-2 rounded-xl bg-emerald-700 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-800"
          >
            <Download className="h-4 w-4" />
            Download Summary Report
          </button>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              {t.kpiTotal}
            </span>
            <div className="rounded-xl bg-slate-100 p-2 text-slate-700">
              <ClipboardList className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-3 text-3xl font-bold text-slate-900">
            {metrics.total}
          </div>
        </div>

        <div className="rounded-2xl border border-amber-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              {t.kpiHighActive}
            </span>
            <div className="rounded-xl bg-amber-50 p-2 text-amber-600">
              <Flame className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-3 text-3xl font-bold text-amber-700">
            {metrics.highActive}
          </div>
        </div>

        <div className="rounded-2xl border border-red-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              {t.kpiEscalated}
            </span>
            <div className="rounded-xl bg-red-50 p-2 text-red-600">
              <AlertTriangle className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-3 text-3xl font-bold text-red-600">
            {metrics.escalated}
          </div>
        </div>

        <div className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              {t.kpiResolutionRate}
            </span>
            <div className="rounded-xl bg-emerald-50 p-2 text-emerald-600">
              <CheckCircle2 className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-3 text-3xl font-bold text-emerald-700">
            {metrics.resolutionRate}%
          </div>
        </div>
      </div>

      {/* Urban vs Rural Split Bar */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold text-slate-900">
            {t.chartAreaBreakdownTitle}
          </h2>
          <span className="text-xs font-medium text-slate-500">
            {areaSplit.totalAll} Statewide Grievances
          </span>
        </div>

        <div className="mt-4 flex h-4 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full bg-sky-600 transition-all duration-500"
            style={{ width: `${areaSplit.urbanPct}%` }}
          />
          <div
            className="h-full bg-teal-600 transition-all duration-500"
            style={{ width: `${areaSplit.ruralPct}%` }}
          />
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-4 text-xs font-semibold">
          <div className="flex items-center gap-2 text-sky-800">
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-lg bg-sky-50 text-sky-600">
              <Building className="h-3.5 w-3.5" />
            </span>
            <span>
              {t.areas.Urban}: {areaSplit.urbanCount} ({areaSplit.urbanPct}%)
            </span>
          </div>

          <div className="flex items-center gap-2 text-teal-800">
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-lg bg-teal-50 text-teal-700">
              <Trees className="h-3.5 w-3.5" />
            </span>
            <span>
              {t.areas.Rural}: {areaSplit.ruralCount} ({areaSplit.ruralPct}%)
            </span>
          </div>
        </div>
      </div>

      {/* Progress-Bar Visual Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <h2 className="text-base font-bold text-slate-900">
            {t.chartCategoryTitle}
          </h2>
          <div className="mt-5 space-y-4">
            {metrics.byCategory.map((row) => (
              <div key={row.category} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="inline-flex items-center gap-1.5 text-slate-800">
                    <CategoryIcon
                      category={row.category}
                      className="h-3.5 w-3.5 text-slate-500"
                    />
                    {t.categories[row.category]}
                  </span>
                  <span className="text-slate-500">
                    {row.count} ({row.sharePct}%)
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-slate-900 transition-all duration-500"
                    style={{ width: `${row.sharePct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <h2 className="text-base font-bold text-slate-900">
            {t.chartDistrictsTitle}
          </h2>
          <div className="mt-5 space-y-4">
            {metrics.topRegions.length === 0 ? (
              <p className="text-xs text-slate-500">{t.noTicketsMatch}</p>
            ) : (
              metrics.topRegions.map((row) => (
                <div key={row.key} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-xs font-semibold">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-slate-800">
                        {row.taluk}, {row.district}
                      </span>
                      <AreaTypeBadge areaType={row.area_type} />
                    </div>
                    <span className="text-slate-500">
                      {row.count} ({row.sharePct}%)
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        row.area_type === "Urban" ? "bg-sky-600" : "bg-teal-600"
                      }`}
                      style={{ width: `${row.sharePct}%` }}
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Category SLA Performance Leaderboard */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="flex items-center gap-2 border-b border-slate-100 px-6 py-4">
          <Award className="h-5 w-5 text-teal-700" />
          <h2 className="text-base font-bold text-slate-900">
            {t.leaderboardTitle}
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-6 py-3">#</th>
                <th className="px-6 py-3">{t.colCategory}</th>
                <th className="px-6 py-3">{t.colTickets}</th>
                <th className="px-6 py-3">{t.colResolved}</th>
                <th className="px-6 py-3">{t.colHighUrgency}</th>
                <th className="px-6 py-3">{t.colSlaCompliance}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {metrics.leaderboard.map((row, idx) => (
                <tr key={row.category} className="hover:bg-slate-50/70">
                  <td className="px-6 py-3.5 font-mono text-xs font-bold text-slate-500">
                    #{idx + 1}
                  </td>
                  <td className="px-6 py-3.5 font-semibold text-slate-900">
                    <span className="inline-flex items-center gap-2">
                      <CategoryIcon
                        category={row.category}
                        className="h-4 w-4 text-slate-500"
                      />
                      {t.categories[row.category]}
                    </span>
                  </td>
                  <td className="px-6 py-3.5 text-slate-700">{row.count}</td>
                  <td className="px-6 py-3.5 font-medium text-emerald-700">
                    {row.resolved}
                  </td>
                  <td className="px-6 py-3.5">
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                        row.highActive > 0
                          ? "bg-red-50 text-red-700"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {row.highActive}
                    </span>
                  </td>
                  <td className="px-6 py-3.5">
                    <div className="flex items-center gap-3">
                      <div className="h-2 w-28 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className={`h-full rounded-full ${
                            row.slaCompliance >= 80
                              ? "bg-emerald-600"
                              : row.slaCompliance >= 50
                                ? "bg-amber-500"
                                : "bg-red-600"
                          }`}
                          style={{ width: `${row.slaCompliance}%` }}
                        />
                      </div>
                      <span className="font-mono text-xs font-bold text-slate-800">
                        {row.slaCompliance}%
                      </span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
