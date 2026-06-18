"use client";

import { useEffect, useState } from "react";
import { collection, getDocs, doc, updateDoc, deleteDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";

type User = {
  id: string;
  name?: string;
  email?: string;
  role?: string;
  status?: string;
  createdAt?: string;
  district?: string;
};

const STATUS_COLORS: Record<string, string> = {
  active: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  suspended: "bg-red-500/10 text-red-400 border-red-500/20",
  pending: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
};

const ROLE_COLORS: Record<string, string> = {
  buyer: "bg-blue-500/10 text-blue-400",
  seller: "bg-purple-500/10 text-purple-400",
  admin: "bg-orange-500/10 text-orange-400",
};

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const snap = await getDocs(collection(db, "users"));
      const data = snap.docs.map((d) => ({ id: d.id, ...d.data() } as User));
      setUsers(data);
    } catch (e) {
      console.error("Error fetching users:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchUsers(); }, []);

  const toggleStatus = async (user: User) => {
    const newStatus = user.status === "active" ? "suspended" : "active";
    await updateDoc(doc(db, "users", user.id), { status: newStatus });
    setUsers((prev) => prev.map((u) => u.id === user.id ? { ...u, status: newStatus } : u));
  };

  const deleteUser = async (id: string) => {
    if (!confirm("Delete this user permanently?")) return;
    await deleteDoc(doc(db, "users", id));
    setUsers((prev) => prev.filter((u) => u.id !== id));
  };

  const filtered = users.filter((u) => {
    const matchSearch = (u.name || u.email || "").toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === "all" || u.role === filter || u.status === filter;
    return matchSearch && matchFilter;
  });

  return (
    <div className="p-8 min-h-screen bg-zinc-950 text-zinc-100">
      {/* Header */}
      <div className="mb-8 flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">👥 User Management</h1>
          <p className="text-zinc-400 mt-1 text-sm">Manage all registered buyers and sellers</p>
        </div>
        <div className="flex items-center gap-3 bg-zinc-900 border border-zinc-800 px-4 py-2 rounded-xl">
          <span className="text-zinc-400 text-sm">Total Users:</span>
          <span className="text-white font-bold text-lg">{users.length}</span>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-6">
        <input
          type="text"
          placeholder="🔍 Search by name or email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 min-w-[220px] bg-zinc-900 border border-zinc-800 text-zinc-100 placeholder-zinc-500 px-4 py-2.5 rounded-xl text-sm focus:outline-none focus:border-purple-500 transition-colors"
        />
        {["all", "buyer", "seller", "admin", "active", "suspended"].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-2.5 rounded-xl text-sm font-semibold border transition-all capitalize ${
              filter === f
                ? "bg-purple-600 border-purple-500 text-white"
                : "bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-zinc-200 hover:border-zinc-600"
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-zinc-800 bg-zinc-900">
              <th className="text-left px-6 py-4 text-zinc-400 font-semibold uppercase tracking-wider text-xs">User</th>
              <th className="text-left px-6 py-4 text-zinc-400 font-semibold uppercase tracking-wider text-xs">Role</th>
              <th className="text-left px-6 py-4 text-zinc-400 font-semibold uppercase tracking-wider text-xs">District</th>
              <th className="text-left px-6 py-4 text-zinc-400 font-semibold uppercase tracking-wider text-xs">Status</th>
              <th className="text-left px-6 py-4 text-zinc-400 font-semibold uppercase tracking-wider text-xs">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={5} className="text-center py-12 text-zinc-500">
                  <div className="flex flex-col items-center gap-2">
                    <div className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
                    <span>Loading users...</span>
                  </div>
                </td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={5} className="text-center py-16 text-zinc-500">
                  <div className="text-4xl mb-2">👤</div>
                  <p>No users found</p>
                </td>
              </tr>
            ) : (
              filtered.map((user, i) => (
                <tr key={user.id} className={`border-b border-zinc-800/50 hover:bg-zinc-800/30 transition-colors ${i % 2 === 0 ? "" : "bg-zinc-900/20"}`}>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center text-white font-bold text-sm">
                        {(user.name || user.email || "U")[0].toUpperCase()}
                      </div>
                      <div>
                        <p className="font-semibold text-zinc-100">{user.name || "—"}</p>
                        <p className="text-zinc-500 text-xs">{user.email || "—"}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`text-xs font-bold px-2.5 py-1 rounded-lg capitalize ${ROLE_COLORS[user.role || "buyer"] || "bg-zinc-800 text-zinc-400"}`}>
                      {user.role || "buyer"}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-zinc-400">{user.district || "—"}</td>
                  <td className="px-6 py-4">
                    <span className={`text-xs font-bold px-2.5 py-1 rounded-lg border capitalize ${STATUS_COLORS[user.status || "active"] || "bg-zinc-800 text-zinc-400 border-zinc-700"}`}>
                      {user.status || "active"}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => toggleStatus(user)}
                        className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white border border-zinc-700 transition-all"
                      >
                        {user.status === "active" ? "Suspend" : "Activate"}
                      </button>
                      <button
                        onClick={() => deleteUser(user.id)}
                        className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-red-950/30 hover:bg-red-900/40 text-red-400 border border-red-500/20 transition-all"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
