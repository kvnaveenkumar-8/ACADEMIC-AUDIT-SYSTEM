import { useEffect, useState } from "react";
import TopBar from "../../components/common/TopBar";
import PageHeader from "../../components/common/PageHeader";
import Badge from "../../components/common/Badge";
import { getAllCourses } from "../../services/course.service";
import { BookOpen, Clock, Users, RefreshCw } from "lucide-react";

const typeVariant = { Theory: "info", Elective: "violet", Lab: "success", Project: "warning" };

export default function CoursesWorkload() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchCourses = () => {
    setLoading(true);
    getAllCourses()
      .then((res) => setCourses(res.data.courses))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchCourses(); }, []);

  const totalHours = courses.reduce((s, c) => s + (c.hoursPerWeek || 0), 0);
  const totalCredits = courses.reduce((s, c) => s + (c.credits || 0), 0);
  const totalStudents = courses.reduce((s, c) => s + (c.studentCount || 0), 0);

  return (
    <div className="min-h-screen bg-slate-50">
      <TopBar />
      <div className="px-6 py-6">
        <PageHeader
          title="Courses & Workload"
          subtitle="Your assigned courses for the current semester"
          actions={
            <button onClick={fetchCourses} className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors">
              <RefreshCw size={15} />
            </button>
          }
        />

        {/* Summary */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          {[
            { label: "Total Credits", value: totalCredits, icon: BookOpen, color: "bg-emerald-50 border-emerald-100 text-emerald-600" },
            { label: "Hrs / Week", value: totalHours, icon: Clock, color: "bg-blue-50 border-blue-100 text-blue-600" },
            { label: "Total Students", value: totalStudents, icon: Users, color: "bg-violet-50 border-violet-100 text-violet-600" },
          ].map(({ label, value, icon: Icon, color }) => (
            <div key={label} className="bg-white border border-slate-100 rounded-2xl shadow-sm p-4 flex items-center gap-3">
              <div className={`w-10 h-10 rounded-xl border flex items-center justify-center ${color}`}>
                <Icon size={18} />
              </div>
              <div>
                <p className="text-xs text-slate-400">{label}</p>
                <p className="text-xl font-bold text-slate-800">{value}</p>
              </div>
            </div>
          ))}
        </div>

        {loading ? (
          <div className="text-center py-12 text-slate-400 text-sm">Loading courses...</div>
        ) : courses.length === 0 ? (
          <div className="text-center py-12 text-slate-400 text-sm">No courses assigned yet.</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {courses.map((c) => (
              <div key={c._id} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-bold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-md">{c.code}</span>
                      <Badge label={c.type} variant={typeVariant[c.type] || "neutral"} />
                    </div>
                    <h3 className="font-bold text-slate-800">{c.name}</h3>
                    <p className="text-xs text-slate-400 mt-0.5">{c.department} · Semester {c.semester}</p>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-3 mt-4 pt-4 border-t border-slate-50">
                  <div className="text-center">
                    <p className="text-lg font-bold text-slate-700">{c.credits}</p>
                    <p className="text-xs text-slate-400">Credits</p>
                  </div>
                  <div className="text-center border-x border-slate-100">
                    <p className="text-lg font-bold text-slate-700">{c.hoursPerWeek}h</p>
                    <p className="text-xs text-slate-400">Per Week</p>
                  </div>
                  <div className="text-center">
                    <p className="text-lg font-bold text-slate-700">{c.studentCount}</p>
                    <p className="text-xs text-slate-400">Students</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
