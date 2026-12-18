import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  Clock,
  Download,
  Eye,
  FilePlus2,
  FileSearch,
  FileText,
  Hourglass,
  LayoutDashboard,
  Search,
} from 'lucide-react';
import { DashboardLayout, type NavItem } from '../../layouts/DashboardLayout';
import { StatusBadge } from '../../components/StatusBadge';
import { ComplaintDetailModal } from '../../components/ComplaintDetailModal';
import { citizenApi } from '../../services/api';
import { exportComplaintsListPdf } from '../../services/pdfExport';
import {
  COMPLAINT_CATEGORIES,
  COMPLAINT_STATUSES,
  type CitizenStats,
  type Complaint,
} from '../../types';

export const CITIZEN_NAV_ITEMS: NavItem[] = [
  { label: 'Dashboard', to: '/citizen/dashboard', icon: <LayoutDashboard className="h-4 w-4" /> },
  { label: 'Report a Problem', to: '/citizen/report', icon: <FilePlus2 className="h-4 w-4" /> },
  { label: 'Track Complaint', to: '/citizen/track', icon: <FileSearch className="h-4 w-4" /> },
];

export const CitizenDashboard: React.FC = () => {
  const [stats, setStats] = useState<CitizenStats>({
    totalComplaints: 0,
    pendingComplaints: 0,
    inProgressComplaints: 0,
    resolvedComplaints: 0,
    rejectedComplaints: 0,
  });
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [totalElements, setTotalElements] = useState(0);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('ALL');
  const [category, setCategory] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Complaint | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [statsRes, pageRes] = await Promise.all([
        citizenApi.getStats(),
        citizenApi.getComplaints({ search, status, category, page, size: 8 }),
      ]);
      setStats(statsRes);
      setComplaints(pageRes.content);
      setTotalPages(Math.max(1, pageRes.totalPages));
      setTotalElements(pageRes.totalElements);
    } finally {
      setLoading(false);
    }
  }, [search, status, category, page]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const statCards = [
    {
      label: 'Total Complaints',
      value: stats.totalComplaints,
      icon: <FileText className="h-5 w-5 text-gov-navy" />,
      bg: 'bg-slate-100',
    },
    {
      label: 'Pending Complaints',
      value: stats.pendingComplaints,
      icon: <Hourglass className="h-5 w-5 text-amber-700" />,
      bg: 'bg-amber-50',
    },
    {
      label: 'In Progress',
      value: stats.inProgressComplaints,
      icon: <Clock className="h-5 w-5 text-blue-700" />,
      bg: 'bg-blue-50',
    },
    {
      label: 'Resolved Complaints',
      value: stats.resolvedComplaints,
      icon: <CheckCircle2 className="h-5 w-5 text-emerald-700" />,
      bg: 'bg-emerald-50',
    },
  ];

  return (
    <DashboardLayout
      portalTitle="Citizen Grievance Dashboard"
      portalSubtitle="Monitor your reported village issues and track real-time Panchayat resolution."
      navItems={CITIZEN_NAV_ITEMS}
    >
      <div className="space-y-6">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {statCards.map((card) => (
            <div key={card.label} className="glass-card p-5 flex items-center justify-between">
              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  {card.label}
                </div>
                <div className="mt-1.5 font-display text-3xl font-extrabold text-gov-navy">
                  {card.value}
                </div>
              </div>
              <div className={`rounded-2xl p-3.5 ${card.bg}`}>{card.icon}</div>
            </div>
          ))}
        </div>

        {/* Action + Filters */}
        <div className="glass-card p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-bold text-gov-navy">
                My Submitted Complaints ({totalElements})
              </h2>
              <p className="text-xs text-slate-500">
                Click any complaint to view Before &amp; After photos, GPS pin, and history.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                disabled={complaints.length === 0}
                onClick={() => exportComplaintsListPdf(complaints, 'My Submitted Village Complaints')}
                className="btn-outline !py-2"
              >
                <Download className="h-4 w-4" />
                Export PDF
              </button>
              <Link to="/citizen/report" className="btn-green !py-2">
                <FilePlus2 className="h-4 w-4" />
                Report New Problem
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="relative">
              <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setPage(0);
                  setSearch(e.target.value);
                }}
                placeholder="Search ID, title, or village..."
                className="input-field pl-10"
              />
            </div>

            <select
              value={category}
              onChange={(e) => {
                setPage(0);
                setCategory(e.target.value);
              }}
              className="input-field"
            >
              <option value="ALL">All Categories</option>
              {COMPLAINT_CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>

            <select
              value={status}
              onChange={(e) => {
                setPage(0);
                setStatus(e.target.value);
              }}
              className="input-field"
            >
              <option value="ALL">All Statuses</option>
              {COMPLAINT_STATUSES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          {/* Table */}
          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs font-bold uppercase tracking-wider text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3">Complaint ID</th>
                  <th className="px-4 py-3">Title &amp; Category</th>
                  <th className="px-4 py-3">Village</th>
                  <th className="px-4 py-3">Reported</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-10 text-center text-slate-500">
                      Loading your complaints...
                    </td>
                  </tr>
                ) : complaints.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-10 text-center text-slate-500">
                      No complaints found. Click &ldquo;Report New Problem&rdquo; to submit one.
                    </td>
                  </tr>
                ) : (
                  complaints.map((c) => (
                    <tr key={c.id} className="hover:bg-slate-50/80 transition">
                      <td className="px-4 py-3.5 font-bold text-gov-blue whitespace-nowrap">
                        {c.complaintCode}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="font-semibold text-slate-800">{c.title}</div>
                        <div className="text-xs text-slate-500">{c.category}</div>
                      </td>
                      <td className="px-4 py-3.5 text-slate-700">{c.villageName}</td>
                      <td className="px-4 py-3.5 text-xs text-slate-500 whitespace-nowrap">
                        {new Date(c.reportedAt).toLocaleDateString('en-IN')}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <StatusBadge status={c.status} />
                      </td>
                      <td className="px-4 py-3.5 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => setSelected(c)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-gov-navy hover:bg-gov-navy hover:text-white transition"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          View Details
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between pt-2">
              <span className="text-xs text-slate-500">
                Page {page + 1} of {totalPages}
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={page === 0}
                  onClick={() => setPage((p) => p - 1)}
                  className="btn-outline !py-1.5 !px-3 text-xs"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={page + 1 >= totalPages}
                  onClick={() => setPage((p) => p + 1)}
                  className="btn-outline !py-1.5 !px-3 text-xs"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <ComplaintDetailModal complaint={selected} onClose={() => setSelected(null)} />
    </DashboardLayout>
  );
};
