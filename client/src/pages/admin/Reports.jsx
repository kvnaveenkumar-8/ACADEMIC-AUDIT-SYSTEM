import { useEffect, useState } from "react";
import TopBar from "../../components/common/TopBar";
import PageHeader from "../../components/common/PageHeader";
import { getAdminDashboard } from "../../services/report.service";
import { getAllCycles } from "../../services/auditCycle.service";
import { getComplianceReport } from "../../services/report.service";
import { BarChart3, Download, FileText, TrendingUp, PieChart, RefreshCw } from "lucide-react";

export default function Reports() {
  const [dashboard, setDashboard] = useState(null);
  const [cycles, setCycles] = useState([]);
  const [compliance, setCompliance] = useState(null);
  const [selectedCycle, setSelectedCycle] = useState("");
  const [loadingCompliance, setLoadingCompliance] = useState(false);

  useEffect(() => {
    getAdminDashboard().then((r) => setDashboard(r.data.stats)).catch(console.error);
    getAllCycles().then((r) => setCycles(r.data.cycles)).catch(console.error);
  }, []);

  const fetchCompliance = () => {
    if (!selectedCycle) return;
    setLoadingCompliance(true);
    getComplianceReport(selectedCycle)
      .then((r) => setCompliance(r.data))
      .catch(console.error)
      .finally(() => setLoadingCompliance(false));
  };

  const s = dashboard?.submissions || {};

  return (
    <div className="min-h-screen bg-slate-50">
      <TopBar />
      <div className="px-6 py-6">
        <PageHeader title="Reports" subtitle="Audit statistics and compliance reports" />

        {/* Stats cards */}
        {dashboard && (
          <div className="grid grid-cols-4 gap-4 mb-6">
            {[
              { label: "Total", value: s.total ?? 0 },
              { label: "Submitted", value: s.submitted ?? 0 },
              { label: "Approved", value: s.approved ?? 0 },
              { label: "Pending Review", value: s.underReview ?? 0 },
            ].map((item) => (
              <div key={item.label} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 text-center">
                <p className="text-2xl font-bold text-slate-800">{item.value}</p>
                <p className="text-xs text-slate-400 mt-1">{item.label}</p>
              </div>
            ))}
          </div>
        )}

        {/* Compliance Report */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 mb-5">
          <h2 className="text-sm font-bold text-slate-700 mb-4 flex items-center gap-2">
            <FileText size={15} className="text-blue-500" /> Compliance Report by Cycle
          </h2>
          <div className="flex gap-3">
            <select
              value={selectedCycle}
              onChange={(e) => setSelectedCycle(e.target.value)}
              className="flex-1 px-3 py-2 text-sm border border-slate-200 rounded-xl bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            >
              <option value="">Select a cycle...</option>
              {cycles.map((c) => (
                <option key={c._id} value={c._id}>{c.name}</option>
              ))}
            </select>
            <button
              onClick={fetchCompliance}
              disabled={!selectedCycle || loadingCompliance}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-4 py-2 rounded-xl transition-colors disabled:opacity-60"
            >
              <BarChart3 size={15} /> {loadingCompliance ? "Loading..." : "Generate"}
            </button>
          </div>

          {compliance && (
            <div className="mt-5">
              <div className="grid grid-cols-3 gap-4 mb-4">
                <div className="bg-slate-50 rounded-xl p-4 text-center">
                  <p className="text-2xl font-bold text-slate-800">{compliance.totalFaculty}</p>
                  <p className="text-xs text-slate-400 mt-1">Total Faculty</p>
                </div>
                <div className="bg-emerald-50 rounded-xl p-4 text-center">
                  <p className="text-2xl font-bold text-emerald-700">{compliance.submitted}</p>
                  <p className="text-xs text-slate-400 mt-1">Submitted</p>
                </div>
                <div className="bg-rose-50 rounded-xl p-4 text-center">
                  <p className="text-2xl font-bold text-rose-600">{compliance.notSubmitted}</p>
                  <p className="text-xs text-slate-400 mt-1">Not Submitted</p>
                </div>
              </div>
              {compliance.pendingFaculty?.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Pending Faculty</p>
                  <div className="space-y-2">
                    {compliance.pendingFaculty.map((f, i) => (
                      <div key={i} className="flex items-center gap-3 px-3 py-2 bg-rose-50 rounded-xl text-sm">
                        <div className="w-7 h-7 bg-rose-200 text-rose-700 rounded-full flex items-center justify-center text-xs font-bold">{f.name.charAt(0)}</div>
                        <div>
                          <p className="font-medium text-slate-700">{f.name}</p>
                          <p className="text-xs text-slate-400">{f.department} · {f.email}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Department Progress */}
        {dashboard?.deptProgress?.length > 0 && (
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
            <h2 className="text-sm font-bold text-slate-700 mb-4 flex items-center gap-2">
              <TrendingUp size={15} className="text-emerald-500" /> Department-wise Progress
            </h2>
            <div className="space-y-4">
              {dashboard.deptProgress.map((d) => {
                const pct = d.submitted > 0 ? Math.round((d.approved / d.submitted) * 100) : 0;
                return (
                  <div key={d._id}>
                    <div className="flex justify-between text-xs mb-1.5">
                      <span className="font-medium text-slate-700">{d._id}</span>
                      <span className="text-slate-400">{d.submitted} submitted · {d.approved} approved</span>
                    </div>
                    <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div className={`h-full rounded-full transition-all duration-700 ${pct >= 80 ? "bg-emerald-500" : pct >= 50 ? "bg-amber-400" : "bg-rose-400"}`}
                        style={{ width: `${Math.max(pct, 2)}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
