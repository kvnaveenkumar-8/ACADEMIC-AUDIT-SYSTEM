import { useEffect, useState } from "react";
import TopBar from "../../components/common/TopBar";
import PageHeader from "../../components/common/PageHeader";
import StatCard from "../../components/common/StatCard";
import Badge from "../../components/common/Badge";
import { getReviewerDashboard } from "../../services/report.service";
import { ClipboardList, CheckCircle, Clock, AlertCircle, TrendingUp } from "lucide-react";

const verdictVariant = { approved: "success", revision_required: "warning", rejected: "danger" };
const verdictLabel = { approved: "Approved", revision_required: "Revision Required", rejected: "Rejected" };

export default function ReviewerDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getReviewerDashboard()
      .then((r) => setStats(r.data.stats))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading)
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-violet-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );

  return (
    <div className="min-h-screen bg-slate-50">
      <TopBar />
      <div className="px-6 py-6">
        <PageHeader title="Reviewer Dashboard" subtitle="Your audit review queue and recent activity" />

        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
          <StatCard title="Assigned" value={stats?.assigned ?? 0} icon={ClipboardList} color="violet" />
          <StatCard title="Completed" value={stats?.completed ?? 0} icon={CheckCircle} color="green" change="This cycle" />
          <StatCard title="Pending" value={stats?.pending ?? 0} icon={Clock} color="amber" />
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
          <h2 className="text-sm font-bold text-slate-700 flex items-center gap-2 mb-4">
            <TrendingUp size={15} className="text-emerald-500" /> Recently Reviewed
          </h2>
          {stats?.recentReviews?.length > 0 ? (
            <div className="space-y-3">
              {stats.recentReviews.map((r) => (
                <div key={r._id} className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl">
                  <div className="w-9 h-9 bg-emerald-100 text-emerald-700 rounded-full flex items-center justify-center">
                    <CheckCircle size={16} />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-slate-800">
                      {r.submission?.faculty?.name} — {r.submission?.course?.code}
                    </p>
                    <p className="text-xs text-slate-400">{r.submission?.auditCycle?.name} · {new Date(r.reviewedAt).toLocaleDateString()}</p>
                  </div>
                  <Badge label={verdictLabel[r.verdict] || r.verdict} variant={verdictVariant[r.verdict] || "neutral"} />
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-400 text-center py-6">No reviews submitted yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}
