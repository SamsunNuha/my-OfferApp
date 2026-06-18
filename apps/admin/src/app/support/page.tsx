"use client";

import { useState } from "react";

type Ticket = {
  id: string;
  user: string;
  email: string;
  subject: string;
  message: string;
  status: "open" | "in_progress" | "resolved" | "closed";
  priority: "low" | "medium" | "high";
  createdAt: string;
  category: string;
};

const MOCK_TICKETS: Ticket[] = [
  { id: "TKT-001", user: "Nimal Perera", email: "nimal@gmail.com", subject: "Cannot redeem offer coupon", message: "I purchased the KFC offer but the coupon code doesn't work at the store. Please help.", status: "open", priority: "high", createdAt: "2026-06-17", category: "Coupon Issue" },
  { id: "TKT-002", user: "Priya Fernando", email: "priya@gmail.com", subject: "Wrong price shown", message: "The app shows Rs.500 but the store charged Rs.800. This is misleading.", status: "in_progress", priority: "high", createdAt: "2026-06-16", category: "Pricing" },
  { id: "TKT-003", user: "Kavinda Ratna", email: "kavinda@gmail.com", subject: "App crashes on payment page", message: "Every time I try to pay, the app closes unexpectedly. Using Android 13.", status: "open", priority: "medium", createdAt: "2026-06-15", category: "Technical" },
  { id: "TKT-004", user: "Amali Jayawardena", email: "amali@gmail.com", subject: "Refund not received", message: "It's been 5 days and my refund of Rs.2500 hasn't appeared in my account.", status: "in_progress", priority: "high", createdAt: "2026-06-14", category: "Refund" },
  { id: "TKT-005", user: "Suresh Silva", email: "suresh@gmail.com", subject: "How to change district?", message: "I moved to Kandy but still seeing Colombo offers. How do I update my location?", status: "resolved", priority: "low", createdAt: "2026-06-13", category: "Account" },
  { id: "TKT-006", user: "Dilini Wijesekara", email: "dilini@gmail.com", subject: "Offer expired before date shown", message: "The app said offer valid till June 20 but it was gone on June 14.", status: "resolved", priority: "medium", createdAt: "2026-06-12", category: "Offer Issue" },
  { id: "TKT-007", user: "Ranjith Gunasekara", email: "ranjith@gmail.com", subject: "Cannot upload store photos", message: "I'm a merchant and I can't upload my product photos. It always fails.", status: "closed", priority: "low", createdAt: "2026-06-11", category: "Merchant" },
];

const STATUS_STYLES: Record<string, string> = {
  open: "bg-red-500/10 text-red-400 border-red-500/20",
  in_progress: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
  resolved: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  closed: "bg-zinc-500/10 text-zinc-400 border-zinc-500/20",
};

const PRIORITY_STYLES: Record<string, string> = {
  high: "bg-red-600 text-white",
  medium: "bg-orange-500 text-white",
  low: "bg-blue-600 text-white",
};

const STATUS_LABELS: Record<string, string> = {
  open: "🔴 Open",
  in_progress: "🟡 In Progress",
  resolved: "🟢 Resolved",
  closed: "⚫ Closed",
};

export default function SupportPage() {
  const [tickets, setTickets] = useState<Ticket[]>(MOCK_TICKETS);
  const [selected, setSelected] = useState<Ticket | null>(null);
  const [filter, setFilter] = useState("all");
  const [reply, setReply] = useState("");

  const updateStatus = (id: string, status: Ticket["status"]) => {
    setTickets((prev) => prev.map((t) => t.id === id ? { ...t, status } : t));
    if (selected?.id === id) setSelected((prev) => prev ? { ...prev, status } : null);
  };

  const filtered = tickets.filter((t) => filter === "all" || t.status === filter);

  const open = tickets.filter((t) => t.status === "open").length;
  const inProgress = tickets.filter((t) => t.status === "in_progress").length;
  const resolved = tickets.filter((t) => t.status === "resolved").length;

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col">
      {/* Header */}
      <div className="p-8 pb-4">
        <h1 className="text-3xl font-bold text-white">💬 Support Desk</h1>
        <p className="text-zinc-400 mt-1 text-sm">Manage customer support tickets</p>
      </div>

      {/* Stats */}
      <div className="px-8 grid grid-cols-3 gap-4 mb-6">
        {[
          { label: "Open", count: open, color: "border-red-500/30 bg-red-500/5 text-red-400" },
          { label: "In Progress", count: inProgress, color: "border-yellow-500/30 bg-yellow-500/5 text-yellow-400" },
          { label: "Resolved", count: resolved, color: "border-emerald-500/30 bg-emerald-500/5 text-emerald-400" },
        ].map((s) => (
          <div key={s.label} className={`rounded-xl border px-5 py-4 ${s.color}`}>
            <p className="text-xs font-semibold uppercase tracking-wider opacity-70">{s.label}</p>
            <p className="text-3xl font-bold mt-1">{s.count}</p>
          </div>
        ))}
      </div>

      {/* Filter bar */}
      <div className="px-8 flex gap-2 mb-4 flex-wrap">
        {["all", "open", "in_progress", "resolved", "closed"].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-xl text-xs font-bold border capitalize transition-all ${
              filter === f ? "bg-purple-600 border-purple-500 text-white" : "bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-zinc-200"
            }`}
          >
            {f.replace("_", " ")}
          </button>
        ))}
      </div>

      {/* Two-pane layout */}
      <div className="flex flex-1 px-8 pb-8 gap-5 min-h-0">
        {/* Ticket list */}
        <div className="w-full max-w-md flex flex-col gap-3 overflow-y-auto pr-1">
          {filtered.map((ticket) => (
            <button
              key={ticket.id}
              onClick={() => setSelected(ticket)}
              className={`text-left p-4 rounded-xl border transition-all ${
                selected?.id === ticket.id
                  ? "border-purple-500/50 bg-purple-500/5"
                  : "border-zinc-800 bg-zinc-900/50 hover:border-zinc-700 hover:bg-zinc-800/40"
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="text-zinc-500 text-xs font-mono">{ticket.id}</span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${PRIORITY_STYLES[ticket.priority]}`}>
                  {ticket.priority}
                </span>
              </div>
              <p className="text-zinc-100 font-semibold text-sm truncate">{ticket.subject}</p>
              <p className="text-zinc-500 text-xs mt-0.5 truncate">{ticket.user} · {ticket.category}</p>
              <div className="flex items-center justify-between mt-2">
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-lg border ${STATUS_STYLES[ticket.status]}`}>
                  {STATUS_LABELS[ticket.status]}
                </span>
                <span className="text-zinc-600 text-[10px]">{ticket.createdAt}</span>
              </div>
            </button>
          ))}
        </div>

        {/* Ticket Detail */}
        {selected ? (
          <div className="flex-1 bg-zinc-900/60 border border-zinc-800 rounded-2xl p-6 flex flex-col overflow-y-auto">
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <span className="text-zinc-500 text-xs font-mono">{selected.id}</span>
                <h2 className="text-xl font-bold text-white mt-1">{selected.subject}</h2>
                <p className="text-zinc-400 text-sm mt-0.5">{selected.user} · {selected.email}</p>
              </div>
              <span className={`shrink-0 text-xs font-bold px-3 py-1 rounded-lg border ${STATUS_STYLES[selected.status]}`}>
                {STATUS_LABELS[selected.status]}
              </span>
            </div>

            <div className="bg-zinc-800/50 rounded-xl p-4 mb-5">
              <p className="text-zinc-400 text-xs font-semibold uppercase tracking-wider mb-2">Message</p>
              <p className="text-zinc-200 text-sm leading-relaxed">{selected.message}</p>
            </div>

            <div className="grid grid-cols-2 gap-3 mb-5">
              {[
                { label: "Category", value: selected.category },
                { label: "Priority", value: selected.priority },
                { label: "Submitted", value: selected.createdAt },
              ].map(({ label, value }) => (
                <div key={label} className="bg-zinc-800/30 rounded-xl px-4 py-3">
                  <p className="text-zinc-500 text-xs">{label}</p>
                  <p className="text-zinc-200 text-sm font-semibold mt-0.5 capitalize">{value}</p>
                </div>
              ))}
            </div>

            {/* Status Actions */}
            <div className="mb-5">
              <p className="text-zinc-500 text-xs font-semibold uppercase tracking-wider mb-2">Update Status</p>
              <div className="flex gap-2 flex-wrap">
                {(["open", "in_progress", "resolved", "closed"] as Ticket["status"][]).map((s) => (
                  <button
                    key={s}
                    onClick={() => updateStatus(selected.id, s)}
                    disabled={selected.status === s}
                    className={`px-3 py-1.5 text-xs font-bold rounded-lg capitalize border transition-all disabled:opacity-40 ${STATUS_STYLES[s]}`}
                  >
                    {s.replace("_", " ")}
                  </button>
                ))}
              </div>
            </div>

            {/* Reply Box */}
            <div className="mt-auto">
              <p className="text-zinc-500 text-xs font-semibold uppercase tracking-wider mb-2">Send Reply</p>
              <textarea
                value={reply}
                onChange={(e) => setReply(e.target.value)}
                placeholder="Type your response to the user..."
                rows={3}
                className="w-full bg-zinc-800 border border-zinc-700 text-zinc-100 placeholder-zinc-500 px-4 py-3 rounded-xl text-sm focus:outline-none focus:border-purple-500 resize-none"
              />
              <button
                onClick={() => { alert(`Reply sent to ${selected.email}`); setReply(""); }}
                disabled={!reply.trim()}
                className="mt-2 px-5 py-2.5 bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white font-bold rounded-xl text-sm transition-all"
              >
                📨 Send Reply
              </button>
            </div>
          </div>
        ) : (
          <div className="flex-1 bg-zinc-900/30 border border-zinc-800 rounded-2xl flex items-center justify-center text-zinc-600">
            <div className="text-center">
              <div className="text-5xl mb-3">💬</div>
              <p className="font-semibold">Select a ticket to view details</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
