"use client";

import { useEffect, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "@/lib/firebase";

type Order = {
  id: string;
  buyerName?: string;
  buyerEmail?: string;
  offerTitle?: string;
  amount?: number;
  status?: string;
  paymentMethod?: string;
  createdAt?: string;
};

const STATUS_STYLES: Record<string, string> = {
  completed: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  pending: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
  failed: "bg-red-500/10 text-red-400 border-red-500/20",
  refunded: "bg-blue-500/10 text-blue-400 border-blue-500/20",
};

// Mock data since real orders may not exist yet
const MOCK_ORDERS: Order[] = [
  { id: "ord_001", buyerName: "Nimal Perera", buyerEmail: "nimal@gmail.com", offerTitle: "50% Off Pizza at Dominos", amount: 1200, status: "completed", paymentMethod: "Visa", createdAt: "2026-06-15" },
  { id: "ord_002", buyerName: "Suresh Silva", buyerEmail: "suresh@gmail.com", offerTitle: "Buy 1 Get 1 KFC Burger", amount: 800, status: "pending", paymentMethod: "Visa", createdAt: "2026-06-14" },
  { id: "ord_003", buyerName: "Priya Fernando", buyerEmail: "priya@gmail.com", offerTitle: "30% Off at Cool Planet", amount: 2500, status: "completed", paymentMethod: "Visa", createdAt: "2026-06-13" },
  { id: "ord_004", buyerName: "Kavinda Ratna", buyerEmail: "kavinda@gmail.com", offerTitle: "Free Dessert Deal", amount: 350, status: "failed", paymentMethod: "Visa", createdAt: "2026-06-12" },
  { id: "ord_005", buyerName: "Amali Jayawardena", buyerEmail: "amali@gmail.com", offerTitle: "Spa Package 40% Off", amount: 5000, status: "refunded", paymentMethod: "Visa", createdAt: "2026-06-11" },
];

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>(MOCK_ORDERS);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");

  const totalRevenue = orders.filter((o) => o.status === "completed").reduce((acc, o) => acc + (o.amount || 0), 0);
  const totalPending = orders.filter((o) => o.status === "pending").length;
  const totalCompleted = orders.filter((o) => o.status === "completed").length;

  const filtered = orders.filter((o) => {
    const matchSearch = (o.buyerName || o.offerTitle || "").toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === "all" || o.status === filter;
    return matchSearch && matchFilter;
  });

  return (
    <div className="p-8 min-h-screen bg-zinc-950 text-zinc-100">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white">💳 Orders & Transactions</h1>
        <p className="text-zinc-400 mt-1 text-sm">Track all payments and order activity</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8">
        <div className="bg-gradient-to-br from-emerald-700 to-emerald-900 rounded-2xl p-5 relative overflow-hidden">
          <div className="absolute right-4 top-4 text-3xl opacity-20">💰</div>
          <p className="text-emerald-200 text-xs font-semibold uppercase tracking-wider">Total Revenue</p>
          <p className="text-white text-3xl font-bold mt-1">Rs. {totalRevenue.toLocaleString()}</p>
        </div>
        <div className="bg-gradient-to-br from-yellow-700 to-yellow-900 rounded-2xl p-5 relative overflow-hidden">
          <div className="absolute right-4 top-4 text-3xl opacity-20">⏳</div>
          <p className="text-yellow-200 text-xs font-semibold uppercase tracking-wider">Pending Orders</p>
          <p className="text-white text-3xl font-bold mt-1">{totalPending}</p>
        </div>
        <div className="bg-gradient-to-br from-blue-700 to-blue-900 rounded-2xl p-5 relative overflow-hidden">
          <div className="absolute right-4 top-4 text-3xl opacity-20">✅</div>
          <p className="text-blue-200 text-xs font-semibold uppercase tracking-wider">Completed Orders</p>
          <p className="text-white text-3xl font-bold mt-1">{totalCompleted}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-6">
        <input
          type="text"
          placeholder="🔍 Search by buyer or offer..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 min-w-[220px] bg-zinc-900 border border-zinc-800 text-zinc-100 placeholder-zinc-500 px-4 py-2.5 rounded-xl text-sm focus:outline-none focus:border-purple-500"
        />
        {["all", "completed", "pending", "failed", "refunded"].map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`px-4 py-2.5 rounded-xl text-sm font-semibold border capitalize transition-all ${
              filter === s ? "bg-purple-600 border-purple-500 text-white" : "bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-zinc-200"
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-zinc-800 bg-zinc-900">
              <th className="text-left px-6 py-4 text-zinc-400 font-semibold uppercase tracking-wider text-xs">Order ID</th>
              <th className="text-left px-6 py-4 text-zinc-400 font-semibold uppercase tracking-wider text-xs">Buyer</th>
              <th className="text-left px-6 py-4 text-zinc-400 font-semibold uppercase tracking-wider text-xs">Offer</th>
              <th className="text-left px-6 py-4 text-zinc-400 font-semibold uppercase tracking-wider text-xs">Amount</th>
              <th className="text-left px-6 py-4 text-zinc-400 font-semibold uppercase tracking-wider text-xs">Payment</th>
              <th className="text-left px-6 py-4 text-zinc-400 font-semibold uppercase tracking-wider text-xs">Status</th>
              <th className="text-left px-6 py-4 text-zinc-400 font-semibold uppercase tracking-wider text-xs">Date</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((order, i) => (
              <tr key={order.id} className={`border-b border-zinc-800/50 hover:bg-zinc-800/30 transition-colors ${i % 2 === 0 ? "" : "bg-zinc-900/20"}`}>
                <td className="px-6 py-4 text-purple-400 font-mono text-xs">{order.id}</td>
                <td className="px-6 py-4">
                  <p className="font-semibold text-zinc-100">{order.buyerName}</p>
                  <p className="text-zinc-500 text-xs">{order.buyerEmail}</p>
                </td>
                <td className="px-6 py-4 text-zinc-300 max-w-[180px] truncate">{order.offerTitle}</td>
                <td className="px-6 py-4 font-bold text-emerald-400">Rs. {(order.amount || 0).toLocaleString()}</td>
                <td className="px-6 py-4">
                  <span className="bg-blue-500/10 text-blue-300 text-xs font-bold px-2.5 py-1 rounded-lg border border-blue-500/20 flex items-center gap-1 w-fit">
                    💳 {order.paymentMethod}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <span className={`text-xs font-bold px-2.5 py-1 rounded-lg border capitalize ${STATUS_STYLES[order.status || "pending"]}`}>
                    {order.status}
                  </span>
                </td>
                <td className="px-6 py-4 text-zinc-500 text-xs">{order.createdAt}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
