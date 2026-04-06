import { useState, useEffect } from "react";
import TopBar from "../../components/common/TopBar";
import PageHeader from "../../components/common/PageHeader";
import Badge from "../../components/common/Badge";
import { getAllCycles, createCycle, updateCycleStatus, deleteCycle } from "../../services/auditCycle.service";
import { Plus, Calendar, Users, ChevronRight, RefreshCw } from "lucide-react";

const BLANK = { name: "", description: "", startDate: "", endDate: "", departments: "" };

export default function AuditCycles() {
  const [cycles, setCycles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(BLANK);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const fetchCycles = () => {
    setLoading(true);
    getAllCycles()
      .then((res) => setCycles(res.data.cycles))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchCycles(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFormError("");
    try {
      const payload = {
        ...form,
        departments: form.departments.split(",").map((d) => d.trim()).filter(Boolean),
      };
      await createCycle(payload);
      setShowForm(false);
      setForm(BLANK);
      fetchCycles();
    } catch (err) {
      setFormError(err.response?.data?.message || "Failed to create cycle");
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      await updateCycleStatus(id, status);
      fetchCycles();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this audit cycle?")) return;
    try {
      await deleteCycle(id);
      fetchCycles();
    } catch (err) {
      alert(err.response?.data?.message || "Delete failed");
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <TopBar />
      <div className="px-6 py-6">
        <PageHeader
          title="Audit Cycles"
          subtitle="Manage and track all academic audit cycles"
          actions={
            <div className="flex gap-2">
              <button onClick={fetchCycles} className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors">
                <RefreshCw size={15} />
              </button>
              <button
                onClick={() => setShowForm(!showForm)}
                className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-4 py-2 rounded-xl shadow transition-colors"
              >
                <Plus size={16} /> New Cycle
              </button>
            </div>
          }
        />

        {showForm && (
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 mb-5">
            <h3 className="text-sm font-bold text-slate-700 mb-4">Create New Audit Cycle</h3>
            <form onSubmit={handleCreate} className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wide mb-1">Cycle Name</label>
                <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Semester I Audit 2026"
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-500/20" />
              </div>
              <div className="col-span-2">
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wide mb-1">Description</label>
                <input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-500/20" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wide mb-1">Start Date</label>
                <input required type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-500/20" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wide mb-1">End Date</label>
                <input required type="date" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-500/20" />
              </div>
              <div className="col-span-2">
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wide mb-1">Departments (comma separated)</label>
                <input value={form.departments} onChange={(e) => setForm({ ...form, departments: e.target.value })}
                  placeholder="Computer Science, Mathematics, Physics"
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-500/20" />
              </div>
              {formError && <div className="col-span-2 text-rose-600 text-xs bg-rose-50 border border-rose-200 px-3 py-2 rounded-xl">{formError}</div>}
              <div className="col-span-2 flex gap-2">
                <button type="submit" disabled={saving}
                  className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-4 py-2 rounded-xl transition-colors disabled:opacity-60">
                  {saving ? "Creating..." : "Create Cycle"}
                </button>
                <button type="button" onClick={() => { setShowForm(false); setFormError(""); setForm(BLANK); }}
                  className="text-sm text-slate-500 hover:text-slate-700 px-4 py-2 rounded-xl hover:bg-slate-100 transition-colors">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {loading ? (
          <div className="text-center py-12 text-slate-400 text-sm">Loading cycles...</div>
        ) : (
          <div className="space-y-4">
            {cycles.length === 0 && <div className="text-center py-12 text-slate-400 text-sm">No audit cycles yet. Create one above.</div>}
            {cycles.map((c) => {
              const pct = c.totalSubmissions > 0 ? Math.round((c.approvedSubmissions / c.totalSubmissions) * 100) : 0;
              return (
                <div key={c._id} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 cursor-pointer hover:shadow-md transition-shadow"
                  onClick={() => setSelected(selected === c._id ? null : c._id)}>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-1">
                        <h3 className="font-bold text-slate-800">{c.name}</h3>
                        <Badge label={c.status} variant={c.status === "active" ? "success" : c.status === "completed" ? "info" : c.status === "cancelled" ? "danger" : "warning"} />
                      </div>
                      <p className="text-sm text-slate-500 mb-2">{c.description}</p>
                      <div className="flex items-center gap-5 text-xs text-slate-400">
                        <span className="flex items-center gap-1"><Calendar size={12} /> {c.startDate?.slice(0, 10)} → {c.endDate?.slice(0, 10)}</span>
                        <span className="flex items-center gap-1"><Users size={12} /> {c.totalSubmissions} submissions</span>
                      </div>
                    </div>
                    <ChevronRight size={18} className={`text-slate-400 ml-4 flex-shrink-0 transition-transform ${selected === c._id ? "rotate-90" : ""}`} />
                  </div>
                  <div className="mt-4">
                    <div className="flex justify-between text-xs mb-1.5">
                      <span className="text-slate-400">Approval progress</span>
                      <span className="font-semibold text-slate-600">{pct}%</span>
                    </div>
                    <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div className={`h-full rounded-full transition-all duration-700 ${c.status === "completed" ? "bg-blue-500" : pct >= 60 ? "bg-emerald-500" : "bg-amber-400"}`}
                        style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                  {selected === c._id && (
                    <div className="mt-4 pt-4 border-t border-slate-100 flex gap-2" onClick={(e) => e.stopPropagation()}>
                      {c.status === "upcoming" && (
                        <button onClick={() => handleStatusChange(c._id, "active")} className="text-xs bg-emerald-50 text-emerald-600 hover:bg-emerald-100 font-semibold px-3 py-1.5 rounded-lg transition-colors">Activate</button>
                      )}
                      {c.status === "active" && (
                        <button onClick={() => handleStatusChange(c._id, "completed")} className="text-xs bg-blue-50 text-blue-600 hover:bg-blue-100 font-semibold px-3 py-1.5 rounded-lg transition-colors">Mark Complete</button>
                      )}
                      {["upcoming", "active"].includes(c.status) && (
                        <button onClick={() => handleStatusChange(c._id, "cancelled")} className="text-xs bg-rose-50 text-rose-500 hover:bg-rose-100 font-semibold px-3 py-1.5 rounded-lg transition-colors">Cancel</button>
                      )}
                      <button onClick={() => handleDelete(c._id)} className="text-xs bg-slate-100 text-slate-500 hover:bg-rose-50 hover:text-rose-500 font-semibold px-3 py-1.5 rounded-lg transition-colors">Delete</button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
