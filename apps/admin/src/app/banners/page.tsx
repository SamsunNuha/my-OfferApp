"use client";

import { useEffect, useState } from "react";
import { collection, getDocs, addDoc, deleteDoc, doc, updateDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";

type Banner = {
  id: string;
  title: string;
  subtitle?: string;
  imageUrl?: string;
  link?: string;
  active: boolean;
  position: number;
  createdAt?: string;
};

export default function BannersPage() {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: "", subtitle: "", imageUrl: "", link: "" });
  const [saving, setSaving] = useState(false);

  const fetchBanners = async () => {
    setLoading(true);
    try {
      const snap = await getDocs(collection(db, "banners"));
      const data = snap.docs.map((d) => ({ id: d.id, ...d.data() } as Banner));
      data.sort((a, b) => (a.position || 0) - (b.position || 0));
      setBanners(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchBanners(); }, []);

  const saveBanner = async () => {
    if (!form.title.trim()) return alert("Title is required");
    setSaving(true);
    try {
      await addDoc(collection(db, "banners"), {
        ...form,
        active: true,
        position: banners.length + 1,
        createdAt: new Date().toISOString(),
      });
      setForm({ title: "", subtitle: "", imageUrl: "", link: "" });
      setShowForm(false);
      await fetchBanners();
    } catch (e) {
      console.error(e);
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (banner: Banner) => {
    await updateDoc(doc(db, "banners", banner.id), { active: !banner.active });
    setBanners((prev) => prev.map((b) => b.id === banner.id ? { ...b, active: !b.active } : b));
  };

  const deleteBanner = async (id: string) => {
    if (!confirm("Delete this banner?")) return;
    await deleteDoc(doc(db, "banners", id));
    setBanners((prev) => prev.filter((b) => b.id !== id));
  };

  return (
    <div className="p-8 min-h-screen bg-zinc-950 text-zinc-100">
      {/* Header */}
      <div className="mb-8 flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">🖼️ Banner Management</h1>
          <p className="text-zinc-400 mt-1 text-sm">Manage promotional banners shown on the home screen</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="px-5 py-2.5 bg-purple-600 hover:bg-purple-500 text-white font-semibold rounded-xl transition-all text-sm shadow-lg shadow-purple-500/20"
        >
          {showForm ? "✕ Cancel" : "+ Add Banner"}
        </button>
      </div>

      {/* Add Form */}
      {showForm && (
        <div className="mb-8 bg-zinc-900 border border-purple-500/30 rounded-2xl p-6 space-y-4">
          <h2 className="text-lg font-bold text-white mb-2">New Banner</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              { key: "title", label: "Title *", placeholder: "e.g. Summer Sale" },
              { key: "subtitle", label: "Subtitle", placeholder: "e.g. Up to 50% off" },
              { key: "imageUrl", label: "Image URL", placeholder: "https://..." },
              { key: "link", label: "Link (optional)", placeholder: "/offers/summer-sale" },
            ].map(({ key, label, placeholder }) => (
              <div key={key}>
                <label className="block text-xs text-zinc-400 mb-1 font-semibold uppercase tracking-wider">{label}</label>
                <input
                  type="text"
                  value={(form as any)[key]}
                  onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                  placeholder={placeholder}
                  className="w-full bg-zinc-800 border border-zinc-700 text-zinc-100 placeholder-zinc-500 px-4 py-2.5 rounded-xl text-sm focus:outline-none focus:border-purple-500"
                />
              </div>
            ))}
          </div>
          {form.imageUrl && (
            <div className="mt-2">
              <p className="text-xs text-zinc-500 mb-1">Preview:</p>
              <img src={form.imageUrl} alt="Banner preview" className="h-28 rounded-xl object-cover border border-zinc-700" onError={(e) => (e.currentTarget.style.display = "none")} />
            </div>
          )}
          <button
            onClick={saveBanner}
            disabled={saving}
            className="mt-2 px-6 py-2.5 bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white font-bold rounded-xl text-sm transition-all"
          >
            {saving ? "Saving..." : "💾 Save Banner"}
          </button>
        </div>
      )}

      {/* Banners Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-44 rounded-2xl bg-zinc-900 animate-pulse border border-zinc-800" />
          ))}
        </div>
      ) : banners.length === 0 ? (
        <div className="text-center py-20 text-zinc-500">
          <div className="text-5xl mb-3">🖼️</div>
          <p className="text-lg font-semibold">No banners yet</p>
          <p className="text-sm mt-1">Click "+ Add Banner" to create your first banner</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {banners.map((banner) => (
            <div key={banner.id} className={`rounded-2xl border overflow-hidden transition-all ${banner.active ? "border-zinc-700 bg-zinc-900/60" : "border-zinc-800 bg-zinc-900/30 opacity-60"}`}>
              {banner.imageUrl ? (
                <img src={banner.imageUrl} alt={banner.title} className="w-full h-36 object-cover" onError={(e) => (e.currentTarget.src = "https://via.placeholder.com/400x200/1a1a2e/7c3aed?text=Banner")} />
              ) : (
                <div className="w-full h-36 bg-gradient-to-br from-purple-900 to-zinc-900 flex items-center justify-center text-4xl">🏷️</div>
              )}
              <div className="p-4">
                <div className="flex items-start justify-between gap-2 mb-1">
                  <h3 className="font-bold text-white text-sm truncate">{banner.title}</h3>
                  <span className={`shrink-0 text-xs font-bold px-2 py-0.5 rounded-full ${banner.active ? "bg-emerald-500/10 text-emerald-400" : "bg-zinc-700 text-zinc-400"}`}>
                    {banner.active ? "Live" : "Off"}
                  </span>
                </div>
                {banner.subtitle && <p className="text-zinc-400 text-xs mb-3">{banner.subtitle}</p>}
                <div className="flex gap-2 mt-3">
                  <button onClick={() => toggleActive(banner)} className="flex-1 py-1.5 text-xs font-semibold rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 border border-zinc-700 transition-all">
                    {banner.active ? "Deactivate" : "Activate"}
                  </button>
                  <button onClick={() => deleteBanner(banner.id)} className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-red-950/30 hover:bg-red-900/40 text-red-400 border border-red-500/20 transition-all">
                    🗑️
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
