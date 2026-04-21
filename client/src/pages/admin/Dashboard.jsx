import { useEffect, useState } from "react";
import TopBar from "../../components/common/TopBar";
import PageHeader from "../../components/common/PageHeader";
import StatCard from "../../components/common/StatCard";
import { getAdminDashboard } from "../../services/report.service";
import { Users, ClipboardCheck, AlertCircle, CheckCircle, TrendingUp, BarChart3 } from "lucide-react";

// Simple inline bar chart — no external lib needed
function AuditBarChart({ data }) {
  if (!data || data.length === 0)
    return <p className="text-sm text-slate-400 text-center py-8">No audit cycle data yet.</p>;

  const maxTotal = Math.max(...data.map(d => d.total), 1);

  return (
    <div className="space-y-4">
      {data.map(d => (
        <div key={d._id}>
          <div className="flex justify-between text-xs mb-1.5">
            <span className="font-semibold text-slate-700 truncate max-w-[200px]">{d._id}</span>
            <span className="text-slate-400 flex-shrink-0 ml-2">{d.total} total</span>
          </div>
          {/* Stacked bar */}
          <div className="h-6 bg-slate-100 rounded-lg overflow-hidden flex">
            {d.approved > 0 && (
              <div className="bg-emerald-500 flex items-center justify-center transition-all duration-700"
                style={{ width: `${(d.approved/d.total)*100}%` }}
                title={`Approved: ${d.approved}`}>
                <span className="text-white text-xs font-bold">{d.approved}</span>
              </div>
            )}
            {d.pending > 0 && (
              <div className="bg-amber-400 flex items-center justify-center transition-all duration-700"
                style={{ width: `${(d.pending/d.total)*100}%` }}
                title={`Pending: ${d.pending}`}>
                <span className="text-white text-xs font-bold">{d.pending}</span>
              </div>
            )}
            {d.rejected > 0 && (
              <div className="bg-rose-400 flex items-center justify-center transition-all duration-700"
                style={{ width: `${(d.rejected/d.total)*100}%` }}
                title={`Rejected: ${d.rejected}`}>
                <span className="text-white text-xs font-bold">{d.rejected}</span>
              </div>
            )}
          </div>
          <div className="flex gap-3 mt-1">
            <span className="text-xs text-emerald-600 font-medium">✓ {d.approved} approved</span>
            <span className="text-xs text-amber-500 font-medium">⏳ {d.pending} pending</span>
            {d.rejected > 0 && <span className="text-xs text-rose-500 font-medium">✗ {d.rejected} rejected</span>}
          </div>
        </div>
      ))}
    </div>
  );
}

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getAdminDashboard()
      .then(res => setStats(res.data.stats))
      .catch(err => setError(err.response?.data?.message || "Failed to load dashboard"))
      .finally(() => setLoading(false));
  }, []);

  if (loading)
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-3"/>
          <p className="text-slate-500 text-sm">Loading dashboard...</p>
        </div>
      </div>
    );

  if (error)
    return (
      <div className="min-h-screen bg-slate-50"><TopBar/>
        <div className="px-6 py-6">
          <div className="bg-rose-50 border border-rose-200 text-rose-600 rounded-2xl p-5 text-sm">{error}</div>
        </div>
      </div>
    );

  const s = stats?.submissions || {};

  return (
    <div className="min-h-screen bg-slate-50">
      <TopBar/>
      <div className="px-6 py-6">
        <PageHeader title="Dashboard" subtitle="Overview of all audit activities"/>

        {/* Stat cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <StatCard title="Total Faculty"   value={stats?.totalFaculty  ?? 0} icon={Users}         color="blue"/>
          <StatCard title="Total Reviewers" value={stats?.totalReviewers ?? 0} icon={Users}         color="violet"/>
          <StatCard title="Submissions"     value={s.total              ?? 0} icon={ClipboardCheck} color="green"/>
          <StatCard title="Approved"        value={s.approved           ?? 0} icon={CheckCircle}    color="green" change={s.total ? `${Math.round((s.approved/s.total)*100)}% completion` : ""}/>
        </div>

        {/* Status breakdown row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
          {[
            { label:"Under Review",      value: s.underReview,      bg:"bg-amber-50  border-amber-100  text-amber-600"  },
            { label:"Approved",          value: s.approved,         bg:"bg-emerald-50 border-emerald-100 text-emerald-600" },
            { label:"Revision Required", value: s.revisionRequired, bg:"bg-orange-50 border-orange-100 text-orange-600" },
            { label:"Rejected",          value: s.rejected,         bg:"bg-rose-50   border-rose-100   text-rose-600"   },
          ].map(item => (
            <div key={item.label} className={`border rounded-2xl p-4 text-center ${item.bg}`}>
              <p className="text-2xl font-bold">{item.value ?? 0}</p>
              <p className="text-xs font-medium mt-0.5 opacity-70">{item.label}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Audit Cycle Bar Graph */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-sm font-bold text-slate-700 flex items-center gap-2">
                <BarChart3 size={16} className="text-blue-500"/> Audits by Cycle
              </h2>
              <div className="flex items-center gap-3 text-xs">
                <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-sm bg-emerald-500 inline-block"/>Approved</span>
                <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-sm bg-amber-400 inline-block"/>Pending</span>
                <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-sm bg-rose-400 inline-block"/>Rejected</span>
              </div>
            </div>
            <AuditBarChart data={stats?.cycleData}/>
          </div>

          {/* Department Progress */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
            <h2 className="text-sm font-bold text-slate-700 flex items-center gap-2 mb-5">
              <TrendingUp size={16} className="text-violet-500"/> Department Progress
            </h2>
            {stats?.deptProgress?.length > 0 ? (
              <div className="space-y-4">
                {stats.deptProgress.map(d => {
                  const pct = d.submitted > 0 ? Math.round((d.approved/d.submitted)*100) : 0;
                  return (
                    <div key={d._id}>
                      <div className="flex justify-between text-xs mb-1.5">
                        <span className="font-semibold text-slate-700">{d._id || "Unknown"}</span>
                        <span className="text-slate-400">{d.approved}/{d.submitted} approved ({pct}%)</span>
                      </div>
                      <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-700 ${pct>=80?"bg-emerald-500":pct>=50?"bg-amber-400":"bg-rose-400"}`}
                          style={{ width:`${Math.max(pct,2)}%` }}/>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-sm text-slate-400 text-center py-8">No submissions yet.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}