import { useState, useEffect } from "react";
import TopBar from "../../components/common/TopBar";
import PageHeader from "../../components/common/PageHeader";
import { useAuth } from "../../context/AuthContext";
import { updateProfile } from "../../services/user.service";
import { Mail, Phone, Building2, BookOpen, Pencil, Save, CheckCircle } from "lucide-react";

export default function MyProfile() {
  const { user, login } = useAuth();
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const [profile, setProfile] = useState({
    name: user?.name || "",
    email: user?.email || "",
    phone: user?.phone || "",
    department: user?.department || "",
    designation: user?.designation || "",
    qualification: user?.qualification || "",
    experience: user?.experience || "",
    specialization: user?.specialization || "",
  });

  const handleSave = async () => {
    setSaving(true);
    setError("");
    try {
      const res = await updateProfile({
        name: profile.name,
        phone: profile.phone,
        designation: profile.designation,
        qualification: profile.qualification,
        experience: profile.experience,
        specialization: profile.specialization,
      });
      // Update local storage
      const updated = { ...user, ...res.data.user };
      localStorage.setItem("aams_user", JSON.stringify(updated));
      setEditing(false);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <TopBar />
      <div className="px-6 py-6">
        <PageHeader
          title="My Profile"
          subtitle="View and manage your academic profile"
          actions={
            editing ? (
              <button onClick={handleSave} disabled={saving}
                className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold px-4 py-2 rounded-xl shadow transition-colors disabled:opacity-60">
                <Save size={16} /> {saving ? "Saving..." : "Save Changes"}
              </button>
            ) : (
              <button onClick={() => setEditing(true)}
                className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold px-4 py-2 rounded-xl shadow transition-colors">
                <Pencil size={16} /> Edit Profile
              </button>
            )
          }
        />

        {saved && (
          <div className="mb-5 flex items-center gap-2 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-xl px-4 py-3 text-sm font-medium">
            <CheckCircle size={16} /> Profile updated successfully!
          </div>
        )}
        {error && (
          <div className="mb-5 bg-rose-50 border border-rose-200 text-rose-600 rounded-xl px-4 py-3 text-sm">{error}</div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 flex flex-col items-center text-center">
            <div className="w-24 h-24 bg-gradient-to-br from-emerald-400 to-emerald-700 rounded-2xl flex items-center justify-center text-white font-bold text-3xl shadow-lg mb-4">
              {profile.name.charAt(0)}
            </div>
            <h2 className="text-lg font-bold text-slate-800">{profile.name}</h2>
            <p className="text-sm text-slate-400 mt-0.5">{profile.designation}</p>
            <span className="mt-3 text-xs bg-emerald-100 text-emerald-700 font-semibold px-3 py-1 rounded-full">Faculty</span>
            <div className="w-full mt-6 space-y-3 text-left">
              <div className="flex items-center gap-2 text-sm text-slate-500"><Mail size={14} className="text-slate-400" />{profile.email}</div>
              <div className="flex items-center gap-2 text-sm text-slate-500"><Phone size={14} className="text-slate-400" />{profile.phone || "—"}</div>
              <div className="flex items-center gap-2 text-sm text-slate-500"><Building2 size={14} className="text-slate-400" />{profile.department || "—"}</div>
            </div>
          </div>

          <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
            <h3 className="text-sm font-bold text-slate-600 uppercase tracking-wide mb-4 flex items-center gap-2">
              <BookOpen size={14} /> Academic Information
            </h3>
            <div className="grid grid-cols-2 gap-4">
              {[
                { label: "Full Name", key: "name", editable: true },
                { label: "Email", key: "email", editable: false },
                { label: "Phone", key: "phone", editable: true },
                { label: "Department", key: "department", editable: false },
                { label: "Designation", key: "designation", editable: true },
                { label: "Qualification", key: "qualification", editable: true },
                { label: "Experience", key: "experience", editable: true },
                { label: "Specialization", key: "specialization", editable: true },
              ].map(({ label, key, editable }) => (
                <div key={key}>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wide mb-1">{label}</label>
                  {editing && editable ? (
                    <input value={profile[key]} onChange={(e) => setProfile({ ...profile, [key]: e.target.value })}
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 bg-slate-50" />
                  ) : (
                    <p className="text-sm text-slate-700 font-medium py-2">{profile[key] || "—"}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
