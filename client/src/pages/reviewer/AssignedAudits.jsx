import { useState, useEffect } from "react";
import TopBar from "../../components/common/TopBar";
import PageHeader from "../../components/common/PageHeader";
import Badge from "../../components/common/Badge";
import { getAllSubmissions } from "../../services/submission.service";
import { submitReview } from "../../services/review.service";
import {
  CheckCircle, XCircle, MessageSquare, RefreshCw, ChevronDown,
  BookOpen, BarChart2, Percent, Star, TrendingUp, User, FileText
} from "lucide-react";

const statusVariant = { submitted:"info", under_review:"warning", approved:"success", revision_required:"warning", rejected:"danger" };
const statusLabel   = { submitted:"Submitted", under_review:"Under Review", approved:"Approved", revision_required:"Revision Required", rejected:"Rejected" };

const STAR_CRITERIA = [
  { key:"teachingQuality",    label:"Teaching Quality"    },
  { key:"syllabusCompletion", label:"Syllabus Completion" },
  { key:"studentPerformance", label:"Student Performance" },
  { key:"documentation",      label:"Documentation"       },
  { key:"overallRating",      label:"Overall Rating"      },
];

function StarRating({ value, onChange, disabled }) {
  const [hover, setHover] = useState(0);
  return (
    <div className="flex gap-1">
      {[1,2,3,4,5].map(n => (
        <button key={n} type="button" disabled={disabled}
          onMouseEnter={() => !disabled && setHover(n)}
          onMouseLeave={() => setHover(0)}
          onClick={() => onChange(n)}
          className="transition-transform hover:scale-110 disabled:cursor-default">
          <Star size={20}
            className={`transition-colors ${n <= (hover||value) ? "text-amber-400 fill-amber-400" : "text-slate-300"}`}/>
        </button>
      ))}
      {value > 0 && <span className="text-xs text-slate-400 ml-1 self-center">{value}/5</span>}
    </div>
  );
}

function DetailBlock({ label, value }) {
  return (
    <div>
      <p className="text-xs text-slate-400 font-medium">{label}</p>
      <p className="text-sm font-semibold text-slate-800 mt-0.5">{value ?? "—"}</p>
    </div>
  );
}

export default function AssignedAudits() {
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [selected, setSelected] = useState(null);
  const [ratings, setRatings] = useState({});
  const [feedback, setFeedback] = useState({});
  const [verdict, setVerdict] = useState({});
  const [saving, setSaving] = useState(null);
  const [error, setError] = useState("");
  const [successSet, setSuccessSet] = useState(new Set());

  const fetchSubmissions = () => {
    setLoading(true);
    getAllSubmissions()
      .then(r => setSubmissions(r.data.submissions))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchSubmissions(); }, []);

  const setRating = (subId, key, val) =>
    setRatings(p => ({ ...p, [subId]: { ...(p[subId]||{}), [key]: val } }));

  const filtered = filter === "all" ? submissions : submissions.filter(s => s.status === filter);

  const handleReview = async (s) => {
    const v = verdict[s._id];
    const fb = feedback[s._id]?.trim();
    if (!v) { setError("Please select a verdict."); return; }
    if (!fb) { setError("Please enter feedback."); return; }
    const r = ratings[s._id] || {};
    const hasAllRatings = STAR_CRITERIA.every(c => r[c.key]);
    if (!hasAllRatings) { setError("Please rate all 5 criteria."); return; }
    setSaving(s._id); setError("");
    try {
      await submitReview({ submissionId: s._id, verdict: v, feedback: fb, starRatings: r });
      setSuccessSet(p => new Set([...p, s._id]));
      setSelected(null);
      fetchSubmissions();
    } catch(err) {
      setError(err.response?.data?.message || "Review failed");
    } finally { setSaving(null); }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <TopBar/>
      <div className="px-6 py-6">
        <PageHeader
          title="Assigned Audits"
          subtitle={`${submissions.filter(s=>s.status==="under_review").length} pending reviews`}
          actions={<button onClick={fetchSubmissions} className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors"><RefreshCw size={15}/></button>}
        />

        {/* Filter tabs */}
        <div className="flex items-center gap-1 bg-white border border-slate-200 rounded-xl p-1 w-fit mb-5">
          {["all","under_review","approved","revision_required","rejected"].map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${filter===f?"bg-violet-600 text-white":"text-slate-500 hover:bg-slate-100"}`}>
              {f==="all" ? `All (${submissions.length})` : `${statusLabel[f]} (${submissions.filter(s=>s.status===f).length})`}
            </button>
          ))}
        </div>

        {error && <div className="mb-4 bg-rose-50 border border-rose-200 text-rose-600 text-sm rounded-xl px-4 py-3">{error}</div>}

        {loading ? (
          <div className="text-center py-16 text-slate-400 text-sm">
            <div className="w-8 h-8 border-4 border-violet-500 border-t-transparent rounded-full animate-spin mx-auto mb-3"/>
            Loading assigned audits...
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 text-slate-400 text-sm bg-white rounded-2xl border border-slate-100">No audits found.</div>
        ) : (
          <div className="space-y-4">
            {filtered.map(s => (
              <div key={s._id} className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">

                {/* Header row */}
                <div className="flex items-center gap-4 px-5 py-4 cursor-pointer hover:bg-slate-50/50 transition-colors"
                  onClick={() => setSelected(selected===s._id ? null : s._id)}>
                  <div className="w-11 h-11 bg-violet-100 text-violet-700 rounded-full flex items-center justify-center font-bold text-sm flex-shrink-0">
                    {s.faculty?.name?.charAt(0)||"?"}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-bold text-slate-800">{s.faculty?.name}</p>
                    <p className="text-xs text-slate-500">{s.courseCode} — {s.courseName} · {s.department}</p>
                    <p className="text-xs text-slate-400 mt-0.5">{s.auditCycle} · Submitted {new Date(s.submittedAt).toLocaleDateString()}</p>
                  </div>
                  <div className="flex items-center gap-3 flex-shrink-0">
                    <div className="text-right text-xs">
                      <p className="text-emerald-600 font-bold">{s.passPercentage}% Pass</p>
                      <p className="text-slate-400">{s.numberOfStudents} students</p>
                    </div>
                    <Badge label={statusLabel[s.status]||s.status} variant={statusVariant[s.status]||"neutral"}/>
                    <ChevronDown size={15} className={`text-slate-400 transition-transform ${selected===s._id?"rotate-180":""}`}/>
                  </div>
                </div>

                {/* Expanded: full details + review form */}
                {selected === s._id && (
                  <div className="border-t border-slate-100 bg-slate-50/40 px-5 py-5 space-y-5">

                    {/* Faculty Info */}
                    <div>
                      <p className="text-xs font-bold text-violet-600 uppercase tracking-widest mb-3 flex items-center gap-1"><User size={11}/> Faculty Information</p>
                      <div className="grid grid-cols-4 gap-3 bg-white rounded-xl border border-slate-100 p-4">
                        <DetailBlock label="Name" value={s.faculty?.name}/>
                        <DetailBlock label="Email" value={s.faculty?.email}/>
                        <DetailBlock label="Department" value={s.faculty?.department}/>
                        <DetailBlock label="Designation" value={s.faculty?.designation}/>
                      </div>
                    </div>

                    {/* Course Details */}
                    <div>
                      <p className="text-xs font-bold text-violet-600 uppercase tracking-widest mb-3 flex items-center gap-1"><BookOpen size={11}/> Course Details</p>
                      <div className="grid grid-cols-4 gap-3 bg-white rounded-xl border border-slate-100 p-4">
                        <DetailBlock label="Course Name" value={s.courseName}/>
                        <DetailBlock label="Course Code" value={s.courseCode}/>
                        <DetailBlock label="Semester" value={s.semester}/>
                        <DetailBlock label="Academic Year" value={s.academicYear}/>
                        <DetailBlock label="No. of Students" value={s.numberOfStudents}/>
                        <DetailBlock label="Syllabus Completion" value={s.syllabusCompletion != null ? `${s.syllabusCompletion}%` : null}/>
                        <div className="col-span-2">
                          <DetailBlock label="Teaching Methodology" value={s.teachingMethodology}/>
                        </div>
                      </div>
                    </div>

                    {/* Performance */}
                    <div>
                      <p className="text-xs font-bold text-violet-600 uppercase tracking-widest mb-3 flex items-center gap-1"><Percent size={11}/> Student Performance</p>
                      <div className="grid grid-cols-3 gap-3">
                        <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-4 text-center">
                          <p className="text-2xl font-bold text-emerald-600">{s.passPercentage}%</p>
                          <p className="text-xs text-slate-500 mt-0.5">Pass Percentage</p>
                        </div>
                        <div className="bg-rose-50 border border-rose-100 rounded-xl p-4 text-center">
                          <p className="text-2xl font-bold text-rose-500">{s.failPercentage}%</p>
                          <p className="text-xs text-slate-500 mt-0.5">Fail Percentage</p>
                        </div>
                        <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 text-center">
                          <p className="text-2xl font-bold text-slate-600">{s.absentPercentage ?? 0}%</p>
                          <p className="text-xs text-slate-500 mt-0.5">Absent Percentage</p>
                        </div>
                        <div className="bg-white border border-slate-100 rounded-xl p-3 text-center">
                          <p className="text-lg font-bold text-slate-700">{s.highestMark ?? "—"}</p>
                          <p className="text-xs text-slate-400">Highest Mark</p>
                        </div>
                        <div className="bg-white border border-slate-100 rounded-xl p-3 text-center">
                          <p className="text-lg font-bold text-slate-700">{s.lowestMark ?? "—"}</p>
                          <p className="text-xs text-slate-400">Lowest Mark</p>
                        </div>
                        <div className="bg-white border border-slate-100 rounded-xl p-3 text-center">
                          <p className="text-lg font-bold text-slate-700">{s.averageMark ?? "—"}</p>
                          <p className="text-xs text-slate-400">Average Mark</p>
                        </div>
                      </div>
                    </div>

                    {/* Grade Distribution */}
                    {s.gradeDistribution && (
                      <div>
                        <p className="text-xs font-bold text-violet-600 uppercase tracking-widest mb-3 flex items-center gap-1"><BarChart2 size={11}/> Grade Distribution</p>
                        <div className="bg-white rounded-xl border border-slate-100 p-4">
                          <div className="grid grid-cols-7 gap-2 text-center">
                            {Object.entries(s.gradeDistribution).map(([g,v]) => (
                              <div key={g} className="bg-slate-50 rounded-lg py-3">
                                <p className="text-xs font-bold text-slate-400">{g}</p>
                                <p className="text-xl font-bold text-slate-800 mt-1">{v}</p>
                                <p className="text-xs text-slate-400">{s.numberOfStudents>0 ? Math.round((v/s.numberOfStudents)*100) : 0}%</p>
                              </div>
                            ))}
                          </div>
                          {/* Visual bar */}
                          <div className="mt-3 flex h-3 rounded-full overflow-hidden gap-0.5">
                            {Object.entries(s.gradeDistribution).map(([g,v],i) => {
                              const pct = s.numberOfStudents > 0 ? (v/s.numberOfStudents)*100 : 0;
                              const colors = ["bg-emerald-500","bg-emerald-400","bg-blue-400","bg-blue-300","bg-amber-400","bg-orange-400","bg-rose-500"];
                              return pct > 0 ? <div key={g} title={`${g}: ${v}`} className={`${colors[i]} transition-all`} style={{width:`${pct}%`}}/> : null;
                            })}
                          </div>
                        </div>
                      </div>
                    )}

                    {s.remarks && (
                      <div className="bg-white rounded-xl border border-slate-100 p-4">
                        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-1">Faculty Remarks</p>
                        <p className="text-sm text-slate-600 italic">"{s.remarks}"</p>
                      </div>
                    )}

                    {/* ── REVIEW FORM ── only if under_review and not already reviewed */}
                    {s.status === "under_review" && !successSet.has(s._id) && (
                      <div className="bg-white rounded-xl border-2 border-violet-100 p-5 space-y-4">
                        <p className="text-sm font-bold text-violet-700 flex items-center gap-2"><Star size={15}/> Submit Your Review</p>

                        {/* Star ratings */}
                        <div className="space-y-3">
                          {STAR_CRITERIA.map(c => (
                            <div key={c.key} className="flex items-center justify-between">
                              <span className="text-sm text-slate-600 w-44">{c.label}</span>
                              <StarRating
                                value={ratings[s._id]?.[c.key] || 0}
                                onChange={val => setRating(s._id, c.key, val)}
                                disabled={saving === s._id}
                              />
                            </div>
                          ))}
                        </div>

                        {/* Feedback */}
                        <div>
                          <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wide mb-1.5">Feedback / Comments</label>
                          <textarea rows={3} value={feedback[s._id]||""} onChange={e => setFeedback(p=>({...p,[s._id]:e.target.value}))}
                            placeholder="Write your detailed feedback for this audit submission..."
                            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-slate-50 focus:outline-none focus:ring-2 focus:ring-violet-500/20 resize-none"/>
                        </div>

                        {/* Verdict buttons */}
                        <div>
                          <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wide mb-2">Verdict</label>
                          <div className="flex gap-2">
                            {[
                              { v:"approved", label:"Approve", cls:"bg-emerald-600 hover:bg-emerald-700", icon:<CheckCircle size={13}/> },
                              { v:"revision_required", label:"Request Revision", cls:"bg-amber-500 hover:bg-amber-600", icon:<MessageSquare size={13}/> },
                              { v:"rejected", label:"Reject", cls:"bg-rose-500 hover:bg-rose-600", icon:<XCircle size={13}/> },
                            ].map(btn => (
                              <button key={btn.v}
                                onClick={() => { setVerdict(p=>({...p,[s._id]:btn.v})); setError(""); }}
                                className={`flex items-center gap-1.5 text-xs text-white font-semibold px-3 py-2 rounded-xl transition-all border-2 ${
                                  verdict[s._id]===btn.v ? `${btn.cls} border-white ring-2 ring-offset-1 ring-violet-400` : `${btn.cls} border-transparent opacity-70`
                                }`}>
                                {btn.icon} {btn.label}
                              </button>
                            ))}
                          </div>
                        </div>

                        <button onClick={() => handleReview(s)} disabled={saving===s._id}
                          className="w-full bg-violet-600 hover:bg-violet-700 text-white text-sm font-bold py-2.5 rounded-xl transition-colors disabled:opacity-60 flex items-center justify-center gap-2">
                          {saving===s._id ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"/> : <><Star size={14} className="fill-white"/> Submit Review</>}
                        </button>
                      </div>
                    )}

                    {(s.status==="approved"||s.status==="rejected"||s.status==="revision_required"||successSet.has(s._id)) && (
                      <div className="flex items-center gap-2 text-sm font-semibold text-emerald-600 bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3">
                        <CheckCircle size={15}/> This submission has been reviewed.
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}