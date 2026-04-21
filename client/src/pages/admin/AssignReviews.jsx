import { useState, useEffect } from "react";
import TopBar from "../../components/common/TopBar";
import PageHeader from "../../components/common/PageHeader";
import Badge from "../../components/common/Badge";
import { getAllSubmissions, assignReviewer } from "../../services/submission.service";
import { getAllUsers } from "../../services/user.service";
import {
  ClipboardList, UserCheck, RefreshCw, ChevronDown,
  CheckCircle, AlertCircle, Search, Filter
} from "lucide-react";

const statusVariant = {
  submitted: "info",
  under_review: "warning",
  approved: "success",
  revision_required: "amber",
  rejected: "danger",
  draft: "neutral",
};
const statusLabel = {
  submitted: "Submitted",
  under_review: "Under Review",
  approved: "Approved",
  revision_required: "Revision Required",
  rejected: "Rejected",
  draft: "Draft",
};

export default function AssignReviews() {
  const [submissions, setSubmissions] = useState([]);
  const [reviewers, setReviewers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [assigning, setAssigning] = useState(null);
  const [successMap, setSuccessMap] = useState({});
  const [errorMap, setErrorMap] = useState({});
  const [selectedReviewer, setSelectedReviewer] = useState({});
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("submitted");

  const fetchData = async () => {
    setLoading(true);
    try {
      const [subRes, userRes] = await Promise.all([
        getAllSubmissions(),
        getAllUsers({ role: "reviewer" }),
      ]);
      setSubmissions(subRes.data.submissions);
      setReviewers(userRes.data.users.filter((u) => u.isActive));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleAssign = async (submissionId) => {
    const reviewerId = selectedReviewer[submissionId];
    if (!reviewerId) {
      setErrorMap((p) => ({ ...p, [submissionId]: "Please select a reviewer first." }));
      return;
    }
    setAssigning(submissionId);
    setErrorMap((p) => ({ ...p, [submissionId]: "" }));
    try {
      await assignReviewer(submissionId, reviewerId);
      setSuccessMap((p) => ({ ...p, [submissionId]: true }));
      setTimeout(() => setSuccessMap((p) => ({ ...p, [submissionId]: false })), 3000);
      fetchData();
    } catch (err) {
      setErrorMap((p) => ({
        ...p,
        [submissionId]: err.response?.data?.message || "Assignment failed.",
      }));
    } finally {
      setAssigning(null);
    }
  };

  const filtered = submissions.filter((s) => {
    const matchStatus = filterStatus === "all" || s.status === filterStatus;
    const matchSearch =
      !search ||
      s.faculty?.name?.toLowerCase().includes(search.toLowerCase()) ||
      s.course?.name?.toLowerCase().includes(search.toLowerCase()) ||
      s.course?.code?.toLowerCase().includes(search.toLowerCase()) ||
      s.faculty?.department?.toLowerCase().includes(search.toLowerCase());
    return matchStatus && matchSearch;
  });

  return (
    <div className="min-h-screen bg-slate-50">
      <TopBar />
      <div className="px-6 py-6">
        <PageHeader
          title="Assign Reviews"
          subtitle="Assign reviewers to faculty audit submissions"
          actions={
            <button
              onClick={fetchData}
              className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors"
            >
              <RefreshCw size={15} />
            </button>
          }
        />

        {/* Summary bar */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
          {[
            { label: "Total", count: submissions.length, color: "bg-slate-100 text-slate-600" },
            { label: "Awaiting Assignment", count: submissions.filter((s) => s.status === "submitted").length, color: "bg-blue-50 text-blue-600" },
            { label: "Under Review", count: submissions.filter((s) => s.status === "under_review").length, color: "bg-amber-50 text-amber-600" },
            { label: "Completed", count: submissions.filter((s) => ["approved", "rejected"].includes(s.status)).length, color: "bg-emerald-50 text-emerald-600" },
          ].map((s) => (
            <div key={s.label} className={`rounded-2xl px-4 py-3 flex items-center gap-3 border border-white shadow-sm ${s.color}`}>
              <ClipboardList size={18} />
              <div>
                <p className="text-xl font-bold leading-tight">{s.count}</p>
                <p className="text-xs font-medium opacity-70">{s.label}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="flex flex-col md:flex-row md:items-center gap-3 mb-5">
          <div className="relative flex-1 w-full md:max-w-sm">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by faculty, course, department..."
              className="w-full pl-8 pr-4 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>
          <div className="flex items-center gap-1 bg-white border border-slate-200 rounded-xl p-1 overflow-x-auto w-full md:w-auto">
            {["all", "submitted", "under_review", "approved"].map((f) => (
              <button
                key={f}
                onClick={() => setFilterStatus(f)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-all ${
                  filterStatus === f ? "bg-blue-600 text-white" : "text-slate-500 hover:bg-slate-100"
                }`}
              >
                {f === "all" ? "All" : statusLabel[f] || f}
              </button>
            ))}
          </div>
        </div>

        {/* Reviewers info panel */}
        {reviewers.length === 0 && !loading && (
          <div className="mb-5 bg-amber-50 border border-amber-200 text-amber-700 text-sm rounded-2xl px-5 py-4 flex items-center gap-2">
            <AlertCircle size={16} />
            No active reviewers found. Please add reviewer accounts in User Management first.
          </div>
        )}

        {/* Table */}
        {loading ? (
          <div className="text-center py-16 text-slate-400 text-sm">
            <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
            Loading submissions...
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 text-slate-400 text-sm bg-white rounded-2xl border border-slate-100">
            No submissions found for the selected filter.
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50">
                  <th className="text-left px-5 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wide">Faculty</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wide">Course</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wide">Cycle</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wide">Status</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wide">Assigned To</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wide">Assign Reviewer</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filtered.map((s) => (
                  <tr key={s._id} className="hover:bg-slate-50/50 transition-colors">
                    {/* Faculty */}
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-blue-100 text-blue-700 rounded-full flex items-center justify-center font-bold text-xs flex-shrink-0">
                          {s.faculty?.name?.charAt(0) || "?"}
                        </div>
                        <div>
                          <p className="font-semibold text-slate-800 text-sm">{s.faculty?.name}</p>
                          <p className="text-xs text-slate-400">{s.faculty?.department}</p>
                        </div>
                      </div>
                    </td>

                    {/* Course */}
                    <td className="px-5 py-4">
                      <p className="font-medium text-slate-700">{s.course?.code}</p>
                      <p className="text-xs text-slate-400 truncate max-w-[140px]">{s.course?.name}</p>
                    </td>

                    {/* Cycle */}
                    <td className="px-5 py-4">
                      <p className="text-xs text-slate-500 max-w-[120px] truncate">{s.auditCycle?.name}</p>
                      {s.submittedAt && (
                        <p className="text-xs text-slate-400">{new Date(s.submittedAt).toLocaleDateString()}</p>
                      )}
                    </td>

                    {/* Status */}
                    <td className="px-5 py-4">
                      <Badge label={statusLabel[s.status] || s.status} variant={statusVariant[s.status] || "neutral"} />
                    </td>

                    {/* Currently assigned reviewer */}
                    <td className="px-5 py-4">
                      {s.assignedReviewer ? (
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 bg-violet-100 text-violet-700 rounded-full flex items-center justify-center font-bold text-xs">
                            {s.assignedReviewer.name?.charAt(0)}
                          </div>
                          <span className="text-xs font-medium text-slate-600">{s.assignedReviewer.name}</span>
                        </div>
                      ) : (
                        <span className="text-xs text-slate-400 italic">Not assigned</span>
                      )}
                    </td>

                    {/* Assign dropdown + button */}
                    <td className="px-5 py-4">
                      {successMap[s._id] ? (
                        <div className="flex items-center gap-1.5 text-emerald-600 text-xs font-semibold">
                          <CheckCircle size={14} /> Assigned!
                        </div>
                      ) : (
                        <div className="flex items-center gap-2">
                          <div className="relative">
                            <select
                              value={selectedReviewer[s._id] || ""}
                              onChange={(e) =>
                                setSelectedReviewer((p) => ({ ...p, [s._id]: e.target.value }))
                              }
                              className="appearance-none pl-3 pr-7 py-1.5 text-xs border border-slate-200 rounded-lg bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-500/20 text-slate-600 cursor-pointer"
                            >
                              <option value="">Select reviewer</option>
                              {reviewers.map((r) => (
                                <option key={r._id} value={r._id}>
                                  {r.name} {r.department ? `(${r.department})` : ""}
                                </option>
                              ))}
                            </select>
                            <ChevronDown size={12} className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                          </div>
                          <button
                            onClick={() => handleAssign(s._id)}
                            disabled={assigning === s._id || !selectedReviewer[s._id]}
                            className="flex items-center gap-1.5 text-xs bg-blue-600 hover:bg-blue-700 text-white font-semibold px-3 py-1.5 rounded-lg transition-colors disabled:opacity-50 whitespace-nowrap"
                          >
                            <UserCheck size={13} />
                            {assigning === s._id ? "Assigning..." : "Assign"}
                          </button>
                        </div>
                      )}
                      {errorMap[s._id] && (
                        <p className="text-xs text-rose-500 mt-1">{errorMap[s._id]}</p>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}