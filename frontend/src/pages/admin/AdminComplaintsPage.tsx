import React, { useEffect, useState, useCallback } from 'react';
import {
  Download,
  Eye,
  Search,
  UserPlus,
  Edit3,
  X,
} from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { ADMIN_NAV_ITEMS } from './AdminDashboard';
import { StatusBadge } from '../../components/StatusBadge';
import { ComplaintDetailModal } from '../../components/ComplaintDetailModal';
import { adminApi, extractErrorMessage } from '../../services/api';
import { exportComplaintsListPdf } from '../../services/pdfExport';
import {
  COMPLAINT_CATEGORIES,
  COMPLAINT_STATUSES,
  type Complaint,
  type StaffMember,
} from '../../types';

export const AdminComplaintsPage: React.FC = () => {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [staffList, setStaffList] = useState<StaffMember[]>([]);
  const [villages, setVillages] = useState<string[]>([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [totalElements, setTotalElements] = useState(0);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('ALL');
  const [village, setVillage] = useState('ALL');
  const [status, setStatus] = useState('ALL');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  // Modals
  const [detailComplaint, setDetailComplaint] = useState<Complaint | null>(null);
  const [assignTarget, setAssignTarget] = useState<Complaint | null>(null);
  const [assignStaffId, setAssignStaffId] = useState<string>('');
  const [assignRemarks, setAssignRemarks] = useState('');

  const [statusTarget, setStatusTarget] = useState<Complaint | null>(null);
  const [newStatus, setNewStatus] = useState<string>('Under Review');
  const [statusRemarks, setStatusRemarks] = useState('');

  const [actionMsg, setActionMsg] = useState<string | null>(null);
  const [actionErr, setActionErr] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const loadComplaints = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminApi.getComplaints({
        search: search || undefined,
        category,
        village,
        status,
        fromDate: fromDate || undefined,
        toDate: toDate || undefined,
        page,
        size: 10,
      });
      setComplaints(res.content);
      setTotalPages(Math.max(1, res.totalPages));
      setTotalElements(res.totalElements);
    } finally {
      setLoading(false);
    }
  }, [search, category, village, status, fromDate, toDate, page]);

  useEffect(() => {
    loadComplaints();
  }, [loadComplaints]);

  useEffect(() => {
    adminApi.getStaff().then(setStaffList).catch(() => {});
    adminApi.getAnalytics().then((a) => setVillages(a.villages)).catch(() => {});
  }, []);

  const openAssignModal = (c: Complaint) => {
    setAssignTarget(c);
    const activeStaff = staffList.filter((s) => s.active);
    setAssignStaffId(
      c.activeAssignment?.staffId
        ? String(c.activeAssignment.staffId)
        : activeStaff[0]
        ? String(activeStaff[0].id)
        : ''
    );
    setAssignRemarks(c.adminRemarks || '');
    setActionErr(null);
  };

  const handleAssignSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!assignTarget || !assignStaffId) return;
    setSaving(true);
    setActionErr(null);
    try {
      await adminApi.assignComplaint(assignTarget.id, {
        staffId: Number(assignStaffId),
        remarks: assignRemarks,
      });
      setActionMsg(`Assigned ${assignTarget.complaintCode} successfully.`);
      setAssignTarget(null);
      await loadComplaints();
    } catch (err) {
      setActionErr(extractErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const openStatusModal = (c: Complaint) => {
    setStatusTarget(c);
    setNewStatus(c.status);
    setStatusRemarks(c.adminRemarks || '');
    setActionErr(null);
  };

  const handleStatusSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!statusTarget) return;
    setSaving(true);
    setActionErr(null);
    try {
      await adminApi.updateStatus(statusTarget.id, {
        status: newStatus,
        remarks: statusRemarks,
      });
      setActionMsg(`Updated ${statusTarget.complaintCode} status to ${newStatus}.`);
      setStatusTarget(null);
      await loadComplaints();
    } catch (err) {
      setActionErr(extractErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout
      portalTitle="Complaint Management"
      portalSubtitle="Search, filter, assign field staff, inspect GPS locations, and update complaint status."
      navItems={ADMIN_NAV_ITEMS}
    >
      <div className="space-y-5">
        {actionMsg && (
          <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
            <span>{actionMsg}</span>
            <button type="button" onClick={() => setActionMsg(null)}>
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        <div className="glass-card p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-lg font-bold text-gov-navy">
              All Village Complaints ({totalElements})
            </h2>
            <button
              type="button"
              disabled={complaints.length === 0}
              onClick={() => exportComplaintsListPdf(complaints, 'Gram Panchayat Admin — Complaints Report')}
              className="btn-outline !py-2"
            >
              <Download className="h-4 w-4" />
              Export Filtered PDF
            </button>
          </div>

          {/* Filters Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
            <div className="relative lg:col-span-2">
              <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setPage(0);
                  setSearch(e.target.value);
                }}
                placeholder="Search ID, title, citizen, village..."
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
              value={village}
              onChange={(e) => {
                setPage(0);
                setVillage(e.target.value);
              }}
              className="input-field"
            >
              <option value="ALL">All Villages</option>
              {villages.map((v) => (
                <option key={v} value={v}>{v}</option>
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

            <div className="flex gap-2">
              <input
                type="date"
                title="From Date"
                value={fromDate}
                onChange={(e) => {
                  setPage(0);
                  setFromDate(e.target.value);
                }}
                className="input-field !px-2 text-xs"
              />
              <input
                type="date"
                title="To Date"
                value={toDate}
                onChange={(e) => {
                  setPage(0);
                  setToDate(e.target.value);
                }}
                className="input-field !px-2 text-xs"
              />
            </div>
          </div>

          {/* Complaints Table */}
          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs font-bold uppercase tracking-wider text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3">Complaint ID</th>
                  <th className="px-4 py-3">Problem &amp; Category</th>
                  <th className="px-4 py-3">Citizen &amp; Village</th>
                  <th className="px-4 py-3">Assigned Staff</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-10 text-center text-slate-500">
                      Loading complaints...
                    </td>
                  </tr>
                ) : complaints.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-10 text-center text-slate-500">
                      No complaints match your filters.
                    </td>
                  </tr>
                ) : (
                  complaints.map((c) => (
                    <tr key={c.id} className="hover:bg-slate-50/80 transition">
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <div className="font-bold text-gov-blue">{c.complaintCode}</div>
                        <div className="text-[11px] text-slate-400">
                          {new Date(c.reportedAt).toLocaleDateString('en-IN')}
                        </div>
                      </td>
                      <td className="px-4 py-3.5 max-w-xs">
                        <div className="font-semibold text-slate-800 truncate">{c.title}</div>
                        <div className="text-xs text-slate-500">{c.category}</div>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="font-medium text-slate-800">{c.citizen.fullName}</div>
                        <div className="text-xs text-slate-500">
                          {c.villageName} • {c.citizen.mobileNumber}
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        {c.activeAssignment ? (
                          <div>
                            <div className="font-medium text-slate-800">
                              {c.activeAssignment.staffName}
                            </div>
                            <div className="text-xs text-slate-500">
                              {c.activeAssignment.department}
                            </div>
                          </div>
                        ) : (
                          <span className="text-xs font-medium text-amber-700">Unassigned</span>
                        )}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <StatusBadge status={c.status} />
                      </td>
                      <td className="px-4 py-3.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setDetailComplaint(c)}
                            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-gov-navy hover:bg-slate-100"
                            title="View full details, images & GPS"
                          >
                            <Eye className="h-3.5 w-3.5 inline mr-1" />
                            View
                          </button>
                          <button
                            type="button"
                            onClick={() => openAssignModal(c)}
                            className="rounded-lg bg-gov-navy px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-gov-blue"
                          >
                            <UserPlus className="h-3.5 w-3.5 inline mr-1" />
                            Assign
                          </button>
                          <button
                            type="button"
                            onClick={() => openStatusModal(c)}
                            className="rounded-lg bg-gov-green px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-gov-emerald"
                          >
                            <Edit3 className="h-3.5 w-3.5 inline mr-1" />
                            Status
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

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

      {/* View Detail Modal */}
      <ComplaintDetailModal complaint={detailComplaint} onClose={() => setDetailComplaint(null)} />

      {/* Assign Staff Modal */}
      {assignTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <h3 className="font-display text-lg font-bold text-gov-navy">
                  Assign Field Staff
                </h3>
                <p className="text-xs text-slate-500">{assignTarget.complaintCode}</p>
              </div>
              <button type="button" onClick={() => setAssignTarget(null)}>
                <X className="h-5 w-5 text-slate-500" />
              </button>
            </div>

            {actionErr && (
              <div className="rounded-xl bg-rose-50 p-3 text-xs text-rose-700">{actionErr}</div>
            )}

            <form onSubmit={handleAssignSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Select Staff Officer *
                </label>
                <select
                  value={assignStaffId}
                  onChange={(e) => setAssignStaffId(e.target.value)}
                  className="input-field"
                  required
                >
                  <option value="">-- Select Staff --</option>
                  {staffList
                    .filter((s) => s.active)
                    .map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.fullName} — {s.department} ({s.activeTasks} active)
                      </option>
                    ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Assignment Instructions / Remarks
                </label>
                <textarea
                  rows={3}
                  value={assignRemarks}
                  onChange={(e) => setAssignRemarks(e.target.value)}
                  placeholder="Instructions for field visit or priority note..."
                  className="input-field"
                />
              </div>

              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setAssignTarget(null)} className="btn-outline">
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="btn-green">
                  {saving ? 'Assigning...' : 'Confirm Assignment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Update Status Modal */}
      {statusTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <h3 className="font-display text-lg font-bold text-gov-navy">
                  Update Complaint Status
                </h3>
                <p className="text-xs text-slate-500">{statusTarget.complaintCode}</p>
              </div>
              <button type="button" onClick={() => setStatusTarget(null)}>
                <X className="h-5 w-5 text-slate-500" />
              </button>
            </div>

            {actionErr && (
              <div className="rounded-xl bg-rose-50 p-3 text-xs text-rose-700">{actionErr}</div>
            )}

            <form onSubmit={handleStatusSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Complaint Status *
                </label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                  className="input-field"
                >
                  {COMPLAINT_STATUSES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Admin Remarks *
                </label>
                <textarea
                  rows={3}
                  value={statusRemarks}
                  onChange={(e) => setStatusRemarks(e.target.value)}
                  placeholder="Provide official Panchayat remarks for the citizen..."
                  className="input-field"
                  required
                />
              </div>

              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setStatusTarget(null)} className="btn-outline">
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="btn-primary">
                  {saving ? 'Updating...' : 'Save Status Update'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};
