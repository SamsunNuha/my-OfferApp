"use client";

import { useEffect, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "@/lib/firebase";
import Link from "next/link";

export default function Dashboard() {
  const [offerCount, setOfferCount] = useState(0);
  const [userCount, setUserCount] = useState(0);
  const [activeStores, setActiveStores] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [offersSnap, usersSnap] = await Promise.all([
          getDocs(collection(db, "offers")),
          getDocs(collection(db, "users")),
        ]);
        setOfferCount(offersSnap.size);
        setUserCount(usersSnap.size);
        const storeSet = new Set<string>();
        offersSnap.forEach((doc) => {
          const data = doc.data();
          if (data.store) storeSet.add(data.store);
        });
        setActiveStores(storeSet.size);
      } catch (error) {
        console.error("Error fetching stats:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  const stats = [
    { label: "Total Offers", value: offerCount, icon: "🏷️", color: "from-purple-600 to-purple-900", href: "/offers" },
    { label: "Registered Users", value: userCount, icon: "👥", color: "from-blue-600 to-blue-900", href: "/users" },
    { label: "Active Stores", value: activeStores, icon: "🏪", color: "from-emerald-600 to-emerald-900", href: "/offers" },
    { label: "System Status", value: "Live", icon: "✅", color: "from-green-600 to-green-900", href: "/" },
  ];

  const quickLinks = [
    { label: "User Management", icon: "👥", href: "/users", desc: "View and manage all users" },
    { label: "Analytics", icon: "📈", href: "/analytics", desc: "Reports and performance stats" },
    { label: "Banner Manager", icon: "🖼️", href: "/banners", desc: "Home screen banners" },
    { label: "Orders & Payments", icon: "💳", href: "/orders", desc: "Transaction history" },
    { label: "Moderation Queue", icon: "🛡️", href: "/moderation", desc: "Review pending content" },
    { label: "Support Desk", icon: "💬", href: "/support", desc: "Customer support tickets" },
    { label: "Offer Catalogue", icon: "🏷️", href: "/offers", desc: "All active offers" },
    { label: "Categories", icon: "📂", href: "/categories", desc: "Manage offer categories" },
  ];

  const recentActivity = [
    { action: "New user registered", time: "2 min ago", type: "user" },
    { action: "Offer approved: 50% off Pizza", time: "15 min ago", type: "offer" },
    { action: "Support ticket opened", time: "30 min ago", type: "support" },
    { action: "Banner updated: Summer Sale", time: "1 hr ago", type: "banner" },
    { action: "Order completed: Rs.2,500", time: "2 hr ago", type: "order" },
  ];

  const activityIcon: Record<string, string> = {
    user: "👤", offer: "🏷️", support: "💬", banner: "🖼️", order: "💳",
  };

  return (
    <div className="p-8 min-h-screen bg-zinc-950 text-zinc-100">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white">📊 Dashboard Overview</h1>
        <p className="text-zinc-400 mt-1 text-sm">Welcome back! Here's what's happening on OfferHub Sri Lanka.</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-10">
        {loading
          ? Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-32 rounded-2xl bg-zinc-900 animate-pulse border border-zinc-800" />
            ))
          : stats.map((s) => (
              <Link key={s.label} href={s.href} className={`rounded-2xl bg-gradient-to-br ${s.color} p-5 shadow-lg relative overflow-hidden hover:scale-[1.02] transition-transform`}>
                <div className="absolute right-4 top-4 text-4xl opacity-20">{s.icon}</div>
                <p className="text-white/70 text-xs font-semibold uppercase tracking-wider">{s.label}</p>
                <p className="text-white text-4xl font-bold mt-2">{s.value}</p>
              </Link>
            ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quick Links */}
        <div className="lg:col-span-2 bg-zinc-900/50 border border-zinc-800 rounded-2xl p-6">
          <h2 className="text-lg font-bold text-white mb-4">Quick Access</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {quickLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="flex flex-col items-center text-center gap-2 p-4 rounded-xl bg-zinc-800/50 border border-zinc-700/50 hover:border-purple-500/40 hover:bg-purple-500/5 transition-all group"
              >
                <span className="text-3xl group-hover:scale-110 transition-transform">{link.icon}</span>
                <span className="text-zinc-200 text-xs font-semibold leading-tight">{link.label}</span>
                <span className="text-zinc-500 text-[10px] leading-tight hidden sm:block">{link.desc}</span>
              </Link>
            ))}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-zinc-900/50 border border-zinc-800 rounded-2xl p-6">
          <h2 className="text-lg font-bold text-white mb-4">Recent Activity</h2>
          <div className="space-y-3">
            {recentActivity.map((a, i) => (
              <div key={i} className="flex items-start gap-3 py-2 border-b border-zinc-800 last:border-0">
                <span className="text-xl mt-0.5">{activityIcon[a.type]}</span>
                <div>
                  <p className="text-zinc-200 text-sm font-medium">{a.action}</p>
                  <p className="text-zinc-500 text-xs mt-0.5">{a.time}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
