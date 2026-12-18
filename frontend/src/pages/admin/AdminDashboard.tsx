import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import {
  CheckCircle2,
  ClipboardList,
  Clock,
  FileText,
  Hourglass,
  LayoutDashboard,
  Users,
  XCircle,
  ArrowRight,
} from 'lucide-react';
import { DashboardLayout, type NavItem } from '../../layouts/DashboardLayout';
import { adminApi } from '../../services/api';
import type { AdminAnalytics } from '../../types';

export const ADMIN_NAV_ITEMS: NavItem[] = [
  { label: 'Analytics Overview', to: '/admin/dashboard', icon: <LayoutDashboard className="h-4 w-4" /> },
  { label: 'Manage Complaints', to: '/admin/complaints', icon: <ClipboardList className="h-4 w-4" /> },
  { label: 'Staff Management', to: '/admin/staff', icon: <Users className="h-4 w-4" /> },
];

const PIE_COLORS = ['#D97706', '#2563EB', '#15803D', '#E11D48'];

export const AdminDashboard: React.FC = () => {
  const [analytics, setAnalytics] = useState<AdminAnalytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminApi
      .getAnalytics()
      .then(setAnalytics)
      .finally(() => setLoading(false));
  }, []);

  const statCards = [
    {
      label: 'Total Complaints',
      value: analytics?.totalComplaints ?? 0,
      icon: <FileText className="h-5 w-5 text-gov-navy" />,
      bg: 'bg-slate-100',
    },
    {
      label: 'Pending',
      value: analytics?.pendingComplaints ?? 0,
      icon: <Hourglass className="h-5 w-5 text-amber-700" />,
      bg: 'bg-amber-50',
    },
    {
      label: 'In Progress',
      value: analytics?.inProgressComplaints ?? 0,
      icon: <Clock className="h-5 w-5 text-blue-700" />,
      bg: 'bg-blue-50',
    },
    {
      label: 'Resolved',
      value: analytics?.resolvedComplaints ?? 0,
      icon: <CheckCircle2 className="h-5 w-5 text-emerald-700" />,
      bg: 'bg-emerald-50',
    },
    {
      label: 'Rejected',
      value: analytics?.rejectedComplaints ?? 0,
      icon: <XCircle className="h-5 w-5 text-rose-700" />,
      bg: 'bg-rose-50',
    },
  ];

  return (
    <DashboardLayout
      portalTitle="Gram Panchayat Admin Portal"
      portalSubtitle="Monitor village grievances, staff performance, and real-time resolution analytics."
      navItems={ADMIN_NAV_ITEMS}
    >
      <div className="space-y-6">
        {/* 5 Stat Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {statCards.map((c) => (
            <div key={c.label} className="glass-card p-5 flex items-center justify-between">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  {c.label}
                </div>
                <div className="mt-1 font-display text-3xl font-extrabold text-gov-navy">
                  {loading ? '—' : c.value}
                </div>
              </div>
              <div className={`rounded-2xl p-3 ${c.bg}`}>{c.icon}</div>
            </div>
          ))}
        </div>

        {/* Quick Action Banner */}
        <div className="glass-card p-5 flex flex-wrap items-center justify-between gap-4 bg-gradient-to-r from-gov-navy to-gov-blue text-white border-none">
          <div>
            <h2 className="font-display text-lg font-bold">
              Panchayat Operations &amp; Task Assignment
            </h2>
            <p className="text-xs text-slate-200">
              Review new citizen reports, inspect GPS maps, assign field staff, or export PDF reports.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link
              to="/admin/complaints"
              className="inline-flex items-center gap-2 rounded-xl bg-gov-emerald px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-500 transition"
            >
              Manage Complaints
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/admin/staff"
              className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-xs font-bold text-white hover:bg-white/20 transition"
            >
              Manage Staff
            </Link>
          </div>
        </div>

        {/* Charts Row 1 */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 glass-card p-5">
            <h3 className="font-display text-base font-bold text-gov-navy mb-1">
              Complaints by Category
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Live breakdown across all 8 village service categories
            </p>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={analytics?.byCategory || []}
                  margin={{ top: 8, right: 16, left: -16, bottom: 32 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis
                    dataKey="category"
                    tick={{ fontSize: 10, fill: '#475569' }}
                    angle={-22}
                    textAnchor="end"
                    interval={0}
                  />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#475569' }} />
                  <Tooltip />
                  <Bar dataKey="count" name="Complaints" fill="#19376D" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="lg:col-span-5 glass-card p-5">
            <h3 className="font-display text-base font-bold text-gov-navy mb-1">
              Pending vs Resolved Distribution
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Overall resolution ratio across the Panchayat
            </p>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={analytics?.pendingVsResolved || []}
                    dataKey="value"
                    nameKey="label"
                    cx="50%"
                    cy="48%"
                    innerRadius={56}
                    outerRadius={92}
                    paddingAngle={4}
                  >
                    {(analytics?.pendingVsResolved || []).map((entry, idx) => (
                      <Cell key={entry.label} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Charts Row 2 */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 glass-card p-5">
            <h3 className="font-display text-base font-bold text-gov-navy mb-1">
              Monthly Complaint Statistics
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              6-month trend of reported vs resolved complaints
            </p>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics?.monthlyStats || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#475569' }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#475569' }} />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Bar dataKey="total" name="Total" fill="#1E40AF" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="resolved" name="Resolved" fill="#15803D" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="pending" name="Pending/Active" fill="#D97706" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="lg:col-span-6 glass-card p-5">
            <h3 className="font-display text-base font-bold text-gov-navy mb-1">
              Staff Performance Overview
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Assigned vs In Progress vs Completed tasks per officer
            </p>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics?.staffPerformance || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="staffName" tick={{ fontSize: 11, fill: '#475569' }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#475569' }} />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Bar dataKey="assigned" name="Total Assigned" fill="#19376D" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="inProgress" name="In Progress" fill="#2563EB" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="completed" name="Completed" fill="#16A34A" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};
