"use client";

import { useEffect, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "@/lib/firebase";

type Stat = { label: string; value: string | number; change: string; icon: string; color: string };

export default function AnalyticsPage() {
  const [stats, setStats] = useState<Stat[]>([]);
  const [loading, setLoading] = useState(true);
  const [monthlyData] = useState([
    { month: "Jan", offers: 40, users: 120 },
    { month: "Feb", offers: 65, users: 145 },
    { month: "Mar", offers: 80, users: 210 },
    { month: "Apr", offers: 55, users: 180 },
    { month: "May", offers: 95, users: 260 },
    { month: "Jun", offers: 120, users: 310 },
  ]);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [offersSnap, usersSnap] = await Promise.all([
          getDocs(collection(db, "offers")),
          getDocs(collection(db, "users")),
        ]);
        const offerCount = offersSnap.size;
        const userCount = usersSnap.size;
        const storeSet = new Set<string>();
        offersSnap.forEach((d) => { if (d.data().store) storeSet.add(d.data().store); });

        setStats([
          { label: "Total Offers", value: offerCount, change: "+12%", icon: "🏷️", color: "from-purple-600 to-purple-800" },
          { label: "Registered Users", value: userCount, change: "+8%", icon: "👥", color: "from-blue-600 to-blue-800" },
          { label: "Active Stores", value: storeSet.size, change: "+5%", icon: "🏪", color: "from-emerald-600 to-emerald-800" },
          { label: "Conversion Rate", value: "3.4%", change: "+0.2%", icon: "📈", color: "from-orange-600 to-orange-800" },
        ]);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  const maxOffers = Math.max(...monthlyData.map((d) => d.offers));
  const maxUsers = Math.max(...monthlyData.map((d) => d.users));

  return (
    <div className="p-8 min-h-screen bg-zinc-950 text-zinc-100">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white">📊 Analytics & Reports</h1>
        <p className="text-zinc-400 mt-1 text-sm">Platform performance insights and trends</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-10">
        {loading
          ? Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-32 rounded-2xl bg-zinc-900 animate-pulse border border-zinc-800" />
            ))
          : stats.map((s) => (
              <div key={s.label} className={`rounded-2xl bg-gradient-to-br ${s.color} p-5 shadow-lg relative overflow-hidden`}>
                <div className="absolute right-4 top-4 text-3xl opacity-20">{s.icon}</div>
                <p className="text-white/70 text-xs font-semibold uppercase tracking-wider">{s.label}</p>
                <p className="text-white text-4xl font-bold mt-2">{s.value}</p>
                <span className="inline-block mt-2 text-xs font-bold text-white/80 bg-white/10 px-2 py-0.5 rounded-full">{s.change} this month</span>
              </div>
            ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Offers Bar Chart */}
        <div className="bg-zinc-900/60 border border-zinc-800 rounded-2xl p-6">
          <h2 className="text-lg font-bold text-white mb-1">Monthly Offers Published</h2>
          <p className="text-zinc-500 text-xs mb-6">Last 6 months</p>
          <div className="flex items-end gap-3 h-40">
            {monthlyData.map((d) => (
              <div key={d.month} className="flex-1 flex flex-col items-center gap-2">
                <span className="text-zinc-400 text-xs">{d.offers}</span>
                <div
                  className="w-full rounded-t-lg bg-gradient-to-t from-purple-700 to-purple-400 transition-all duration-700"
                  style={{ height: `${(d.offers / maxOffers) * 120}px` }}
                />
                <span className="text-zinc-500 text-xs">{d.month}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Users Bar Chart */}
        <div className="bg-zinc-900/60 border border-zinc-800 rounded-2xl p-6">
          <h2 className="text-lg font-bold text-white mb-1">Monthly User Registrations</h2>
          <p className="text-zinc-500 text-xs mb-6">Last 6 months</p>
          <div className="flex items-end gap-3 h-40">
            {monthlyData.map((d) => (
              <div key={d.month} className="flex-1 flex flex-col items-center gap-2">
                <span className="text-zinc-400 text-xs">{d.users}</span>
                <div
                  className="w-full rounded-t-lg bg-gradient-to-t from-blue-700 to-blue-400 transition-all duration-700"
                  style={{ height: `${(d.users / maxUsers) * 120}px` }}
                />
                <span className="text-zinc-500 text-xs">{d.month}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Top Performing Districts */}
      <div className="bg-zinc-900/60 border border-zinc-800 rounded-2xl p-6">
        <h2 className="text-lg font-bold text-white mb-4">Top Districts by Engagement</h2>
        <div className="space-y-4">
          {[
            { name: "Colombo", value: 85, color: "bg-purple-500" },
            { name: "Kandy", value: 62, color: "bg-blue-500" },
            { name: "Galle", value: 48, color: "bg-emerald-500" },
            { name: "Jaffna", value: 35, color: "bg-orange-500" },
            { name: "Batticaloa", value: 22, color: "bg-pink-500" },
          ].map((d) => (
            <div key={d.name} className="flex items-center gap-4">
              <span className="text-zinc-400 text-sm w-24">{d.name}</span>
              <div className="flex-1 h-2 bg-zinc-800 rounded-full overflow-hidden">
                <div className={`h-full rounded-full ${d.color} transition-all duration-1000`} style={{ width: `${d.value}%` }} />
              </div>
              <span className="text-zinc-400 text-sm w-10 text-right">{d.value}%</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
