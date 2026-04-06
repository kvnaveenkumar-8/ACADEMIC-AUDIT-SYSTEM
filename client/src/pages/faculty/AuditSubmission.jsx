import { useState, useEffect } from "react";
import TopBar from "../../components/common/TopBar";
import PageHeader from "../../components/common/PageHeader";
import Badge from "../../components/common/Badge";
import { getAllSubmissions, createSubmission } from "../../services/submission.service";
import { getAllCycles } from "../../services/auditCycle.service";
import {
  Upload, CheckCircle, Clock, FileText, Send,
  RefreshCw, ChevronDown, BookOpen, BarChart2,
  Users, Percent, TrendingUp, AlertCircle
} from "lucide-react";

const statusVariant = { submitted:"info", under_review:"warning", approved:"success", revision_required:"warning", rejected:"danger", draft:"neutral" };
const statusLabel   = { submitted:"Submitted", under_review:"Under Review", approved:"Approved", revision_required:"Revision Required", rejected:"Rejected", draft:"Draft" };

const BLANK = {
  auditCycle:"", courseName:"", courseCode:"", department:"", semester:"", academicYear:"",
  numberOfStudents:"", passPercentage:"", failPercentage:"", absentPercentage:"",
  highestMark:"", lowestMark:"", averageMark:"",
  gradeO:"", gradeAplus:"", gradeA:"", gradeBplus:"", gradeB:"", gradeC:"", gradeF:"",
  teachingMethodology:"", syllabusCompletion:"", remarks:"",
};

const InputField = ({ label, name, value, onChange, type="text", placeholder="", required=false, min, max }) => (
  <div>
    <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wide mb-1">
      {label}{required && <span className="text-rose-400 ml-0.5">*</span>}
    </label>
    <input type={type} name={name} value={value} onChange={onChange} placeholder={placeholder}
      required={required} min={min} max={max}
      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-slate-50 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400" />
  </div>
);

export default function AuditSubmission() {
  const [submissions, setSubmissions] = useState([]);
  const [activeCycles, setActiveCycles] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(BLANK);
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [expandedId, setExpandedId] = useState(null);

  const fetchAll = () => {
    setLoading(true);
    Promise.all([getAllSubmissions(), getAllCycles({ status:"active" })])
      .then(([s, c]) => { setSubmissions(s.data.submissions); setActiveCycles(c.data.cycles); })
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchAll(); }, []);

  const handleChange = (e) => setForm(p => ({ ...p, [e.target.name]: e.target.value }));

  const handleSubmit = async () => {
    const required = ["auditCycle","courseName","courseCode","department","semester","academicYear","numberOfStudents","passPercentage","failPercentage"];
    const missing = required.filter(k => !form[k]);
    if (missing.length) { setError("Please fill all required fields."); return; }
    setSaving(true); setError("");
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k,v]) => { if(v !== "") fd.append(k,v); });
      const gradeDistribution = JSON.stringify({
        O:form.gradeO||0, Aplus:form.gradeAplus||0, A:form.gradeA||0,
        Bplus:form.gradeBplus||0, B:form.gradeB||0, C:form.gradeC||0, F:form.gradeF||0
      });
      fd.set("gradeDistribution", gradeDistribution);
      files.forEach(f => fd.append("documents", f));
      await createSubmission(fd);
      setShowForm(false); setForm(BLANK); setFiles([]);
      setSuccess("Audit submitted successfully!"); setTimeout(() => setSuccess(""), 4000);
      fetchAll();
    } catch(err) { setError(err.response?.data?.message || "Submission failed"); }
    finally { setSaving(false); }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <TopBar />
      <div className="px-6 py-6">
        <PageHeader
          title="Audit Submission"
          subtitle="Submit your course audit details for review"
          actions={
            <div className="flex gap-2">
              <button onClick={fetchAll} className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors"><RefreshCw size={15}/></button>
              <button onClick={() => { setShowForm(!showForm); setError(""); }}
                className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold px-4 py-2 rounded-xl shadow transition-colors">
                <Upload size={16}/> {showForm ? "Cancel" : "New Submission"}
              </button>
            </div>
          }
        />

        {success && (
          <div className="mb-5 flex items-center gap-2 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-2xl px-5 py-3 text-sm font-medium">
            <CheckCircle size={16}/> {success}
          </div>
        )}

        {/* ── SUBMISSION FORM ── */}
        {showForm && (
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 mb-6 space-y-6">
            <h3 className="text-base font-bold text-slate-700 flex items-center gap-2"><FileText size={16}/> New Audit Submission</h3>

            {/* Section 1: Audit & Course Info */}
            <div>
              <p className="text-xs font-bold text-emerald-600 uppercase tracking-widest mb-3 flex items-center gap-1"><BookOpen size={12}/> Course & Cycle Information</p>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wide mb-1">Audit Cycle <span className="text-rose-400">*</span></label>
                  {activeCycles.length > 0 ? (
                    <select name="auditCycle" value={form.auditCycle} onChange={handleChange}
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-slate-50 focus:outline-none focus:ring-2 focus:ring-emerald-500/20">
                      <option value="">Select active cycle</option>
                      {activeCycles.map(c => <option key={c._id} value={c.name}>{c.name}</option>)}
                    </select>
                  ) : (
                    <input name="auditCycle" value={form.auditCycle} onChange={handleChange} required
                      placeholder="e.g. Semester II Audit 2025"
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-slate-50 focus:outline-none focus:ring-2 focus:ring-emerald-500/20" />
                  )}
                </div>
                <InputField label="Course Name" name="courseName" value={form.courseName} onChange={handleChange} placeholder="e.g. Data Structures" required />
                <InputField label="Course Code" name="courseCode" value={form.courseCode} onChange={handleChange} placeholder="e.g. CS301" required />
                <InputField label="Department" name="department" value={form.department} onChange={handleChange} placeholder="e.g. Computer Science" required />
                <InputField label="Semester" name="semester" value={form.semester} onChange={handleChange} placeholder="e.g. IV" required />
                <InputField label="Academic Year" name="academicYear" value={form.academicYear} onChange={handleChange} placeholder="e.g. 2024-25" required />
                <InputField label="No. of Students" name="numberOfStudents" value={form.numberOfStudents} onChange={handleChange} type="number" placeholder="e.g. 60" required min="1" />
                <InputField label="Syllabus Completion (%)" name="syllabusCompletion" value={form.syllabusCompletion} onChange={handleChange} type="number" placeholder="e.g. 95" min="0" max="100" />
              </div>
            </div>

            {/* Section 2: Pass Percentage */}
            <div>
              <p className="text-xs font-bold text-emerald-600 uppercase tracking-widest mb-3 flex items-center gap-1"><Percent size={12}/> Student Performance & Pass Percentage</p>
              <div className="grid grid-cols-3 gap-4">
                <InputField label="Pass %" name="passPercentage" value={form.passPercentage} onChange={handleChange} type="number" placeholder="e.g. 78" required min="0" max="100" />
                <InputField label="Fail %" name="failPercentage" value={form.failPercentage} onChange={handleChange} type="number" placeholder="e.g. 15" required min="0" max="100" />
                <InputField label="Absent %" name="absentPercentage" value={form.absentPercentage} onChange={handleChange} type="number" placeholder="e.g. 7" min="0" max="100" />
                <InputField label="Highest Mark" name="highestMark" value={form.highestMark} onChange={handleChange} type="number" placeholder="e.g. 98" />
                <InputField label="Lowest Mark" name="lowestMark" value={form.lowestMark} onChange={handleChange} type="number" placeholder="e.g. 22" />
                <InputField label="Average Mark" name="averageMark" value={form.averageMark} onChange={handleChange} type="number" placeholder="e.g. 64" />
              </div>
            </div>

            {/* Section 3: Grade Distribution */}
            <div>
              <p className="text-xs font-bold text-emerald-600 uppercase tracking-widest mb-3 flex items-center gap-1"><BarChart2 size={12}/> Grade Distribution (No. of Students)</p>
              <div className="grid grid-cols-7 gap-2">
                {[["O","gradeO"],["A+","gradeAplus"],["A","gradeA"],["B+","gradeBplus"],["B","gradeB"],["C","gradeC"],["F","gradeF"]].map(([label,key])=>(
                  <div key={key}>
                    <label className="block text-xs font-bold text-slate-400 text-center mb-1">{label}</label>
                    <input type="number" min="0" name={key} value={form[key]} onChange={handleChange} placeholder="0"
                      className="w-full px-2 py-2 text-sm text-center border border-slate-200 rounded-xl bg-slate-50 focus:outline-none focus:ring-2 focus:ring-emerald-500/20" />
                  </div>
                ))}
              </div>
            </div>

            {/* Section 4: Teaching Info */}
            <div>
              <p className="text-xs font-bold text-emerald-600 uppercase tracking-widest mb-3 flex items-center gap-1"><TrendingUp size={12}/> Teaching Information</p>
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wide mb-1">Teaching Methodology</label>
                  <textarea name="teachingMethodology" value={form.teachingMethodology} onChange={handleChange} rows={2}
                    placeholder="e.g. Lecture, Flipped classroom, Project-based learning..."
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-slate-50 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 resize-none" />
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wide mb-1">Remarks / Observations</label>
                  <textarea name="remarks" value={form.remarks} onChange={handleChange} rows={2}
                    placeholder="Any additional notes for the reviewer..."
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-slate-50 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 resize-none" />
                </div>
              </div>
            </div>

            {/* Section 5: Documents */}
            <div>
              <p className="text-xs font-bold text-emerald-600 uppercase tracking-widest mb-2 flex items-center gap-1"><Upload size={12}/> Supporting Documents (Optional)</p>
              <input type="file" multiple accept=".pdf,.doc,.docx,.xls,.xlsx"
                onChange={e => setFiles(Array.from(e.target.files))}
                className="w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:bg-emerald-50 file:text-emerald-700 file:font-semibold hover:file:bg-emerald-100" />
              {files.length > 0 && <p className="text-xs text-slate-400 mt-1">{files.length} file(s) selected</p>}
            </div>

            {error && <div className="text-rose-600 text-xs bg-rose-50 border border-rose-200 px-4 py-2 rounded-xl flex items-center gap-2"><AlertCircle size={14}/>{error}</div>}

            <div className="flex gap-2 pt-1">
              <button onClick={handleSubmit} disabled={saving}
                className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition-colors disabled:opacity-60">
                <Send size={14}/> {saving ? "Submitting..." : "Submit Audit"}
              </button>
              <button onClick={() => { setShowForm(false); setError(""); setForm(BLANK); setFiles([]); }}
                className="text-sm text-slate-500 hover:text-slate-700 px-4 py-2.5 rounded-xl hover:bg-slate-100 transition-colors">
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* ── SUBMISSION HISTORY ── */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100">
            <h3 className="text-sm font-bold text-slate-700">Submission History</h3>
          </div>
          {loading ? (
            <div className="text-center py-12 text-slate-400 text-sm">Loading submissions...</div>
          ) : submissions.length === 0 ? (
            <div className="text-center py-12 text-slate-400 text-sm">No submissions yet. Click "New Submission" to start.</div>
          ) : (
            <div className="divide-y divide-slate-50">
              {submissions.map(s => (
                <div key={s._id}>
                  <div
                    className="px-5 py-4 flex items-center gap-4 hover:bg-slate-50/50 cursor-pointer transition-colors"
                    onClick={() => setExpandedId(expandedId === s._id ? null : s._id)}
                  >
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${s.status==="approved"?"bg-emerald-50":s.status==="under_review"?"bg-amber-50":"bg-slate-100"}`}>
                      {s.status==="approved" ? <CheckCircle size={18} className="text-emerald-600"/> : <Clock size={18} className="text-amber-500"/>}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-slate-800">{s.courseCode} — {s.courseName}</p>
                      <p className="text-xs text-slate-400 mt-0.5">{s.auditCycle} · {s.department} · {new Date(s.submittedAt).toLocaleDateString()}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="text-right text-xs text-slate-400">
                        <p>Pass: <span className="font-bold text-emerald-600">{s.passPercentage}%</span></p>
                        <p>Students: {s.numberOfStudents}</p>
                      </div>
                      <Badge label={statusLabel[s.status]||s.status} variant={statusVariant[s.status]||"neutral"} />
                      <ChevronDown size={15} className={`text-slate-400 transition-transform ${expandedId===s._id?"rotate-180":""}`}/>
                    </div>
                  </div>

                  {/* Expanded detail view */}
                  {expandedId === s._id && (
                    <div className="px-5 pb-5 bg-slate-50/50 border-t border-slate-100">
                      <div className="grid grid-cols-3 gap-4 mt-4">
                        <div className="bg-white rounded-xl border border-slate-100 p-4">
                          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-2">Course Details</p>
                          <div className="space-y-1 text-sm">
                            <p><span className="text-slate-400">Code:</span> <span className="font-medium">{s.courseCode}</span></p>
                            <p><span className="text-slate-400">Semester:</span> <span className="font-medium">{s.semester}</span></p>
                            <p><span className="text-slate-400">Year:</span> <span className="font-medium">{s.academicYear}</span></p>
                            <p><span className="text-slate-400">Students:</span> <span className="font-medium">{s.numberOfStudents}</span></p>
                            <p><span className="text-slate-400">Syllabus:</span> <span className="font-medium">{s.syllabusCompletion ?? "—"}%</span></p>
                          </div>
                        </div>
                        <div className="bg-white rounded-xl border border-slate-100 p-4">
                          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-2">Performance</p>
                          <div className="space-y-1 text-sm">
                            <p><span className="text-slate-400">Pass:</span> <span className="font-bold text-emerald-600">{s.passPercentage}%</span></p>
                            <p><span className="text-slate-400">Fail:</span> <span className="font-bold text-rose-500">{s.failPercentage}%</span></p>
                            <p><span className="text-slate-400">Absent:</span> <span className="font-medium">{s.absentPercentage ?? 0}%</span></p>
                            <p><span className="text-slate-400">Highest:</span> <span className="font-medium">{s.highestMark ?? "—"}</span></p>
                            <p><span className="text-slate-400">Average:</span> <span className="font-medium">{s.averageMark ?? "—"}</span></p>
                          </div>
                        </div>
                        <div className="bg-white rounded-xl border border-slate-100 p-4">
                          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-2">Grade Distribution</p>
                          <div className="grid grid-cols-4 gap-1">
                            {Object.entries(s.gradeDistribution||{}).map(([g,v])=>(
                              <div key={g} className="text-center">
                                <p className="text-xs font-bold text-slate-500">{g}</p>
                                <p className="text-sm font-bold text-slate-800">{v}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                      {s.remarks && <p className="text-xs text-slate-500 mt-3 italic">"{s.remarks}"</p>}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}