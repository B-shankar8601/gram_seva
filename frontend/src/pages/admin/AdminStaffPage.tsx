import React, { useEffect, useState } from 'react';
import { Edit2, Plus, Trash2, UserCheck, X } from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { ADMIN_NAV_ITEMS } from './AdminDashboard';
import { adminApi, extractErrorMessage } from '../../services/api';
import type { StaffMember } from '../../types';

export const AdminStaffPage: React.FC = () => {
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<StaffMember | null>(null);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    mobileNumber: '',
    employeeCode: '',
    department: 'Public Works & Roads',
    designation: 'Field Engineer',
    assignedVillage: '',
    password: '',
    available: true,
    active: true,
  });

  const loadStaff = async () => {
    setLoading(true);
    try {
      const data = await adminApi.getStaff();
      setStaff(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStaff();
  }, []);

  const openCreateModal = () => {
    setEditing(null);
    setError(null);
    setForm({
      fullName: '',
      email: '',
      mobileNumber: '',
      employeeCode: '',
      department: 'Public Works & Roads',
      designation: 'Field Technician',
      assignedVillage: '',
      password: '',
      available: true,
      active: true,
    });
    setModalOpen(true);
  };

  const openEditModal = (s: StaffMember) => {
    setEditing(s);
    setError(null);
    setForm({
      fullName: s.fullName,
      email: s.email,
      mobileNumber: s.mobileNumber,
      employeeCode: s.employeeCode,
      department: s.department,
      designation: s.designation,
      assignedVillage: s.assignedVillage || '',
      password: '',
      available: s.available,
      active: s.active,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      if (editing) {
        await adminApi.updateStaff(editing.id, {
          fullName: form.fullName,
          email: form.email,
          mobileNumber: form.mobileNumber,
          department: form.department,
          designation: form.designation,
          assignedVillage: form.assignedVillage,
          available: form.available,
          active: form.active,
          newPassword: form.password.trim() || undefined,
        });
        setMessage(`Updated staff account for ${form.fullName}.`);
      } else {
        await adminApi.createStaff({
          fullName: form.fullName,
          email: form.email,
          mobileNumber: form.mobileNumber,
          employeeCode: form.employeeCode,
          department: form.department,
          designation: form.designation,
          assignedVillage: form.assignedVillage,
          password: form.password,
        });
        setMessage(`Created staff account for ${form.fullName}.`);
      }
      setModalOpen(false);
      await loadStaff();
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (s: StaffMember) => {
    if (!window.confirm(`Delete or deactivate staff account for ${s.fullName}?`)) return;
    try {
      const res = await adminApi.deleteStaff(s.id);
      setMessage(res.message);
      await loadStaff();
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  return (
    <DashboardLayout
      portalTitle="Staff Management"
      portalSubtitle="Add field officers, update roles, monitor assignments, and track completed work."
      navItems={ADMIN_NAV_ITEMS}
    >
      <div className="space-y-5">
        {message && (
          <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
            <span>{message}</span>
            <button type="button" onClick={() => setMessage(null)}>
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        <div className="glass-card p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-bold text-gov-navy">
                Panchayat Field Staff ({staff.length})
              </h2>
              <p className="text-xs text-slate-500">
                Manage field engineers, water technicians, and sanitation supervisors.
              </p>
            </div>
            <button type="button" onClick={openCreateModal} className="btn-green">
              <Plus className="h-4 w-4" />
              Add Staff Member
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {loading ? (
              <div className="col-span-full py-10 text-center text-sm text-slate-500">
                Loading staff directory...
              </div>
            ) : (
              staff.map((s) => (
                <div
                  key={s.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm flex flex-col justify-between space-y-4"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="rounded-md bg-gov-navy/10 px-2 py-0.5 text-[11px] font-bold text-gov-navy">
                          {s.employeeCode}
                        </span>
                        <h3 className="mt-1.5 font-display text-base font-bold text-gov-navy">
                          {s.fullName}
                        </h3>
                        <p className="text-xs text-slate-600">
                          {s.designation} • {s.department}
                        </p>
                      </div>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          s.active
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {s.active ? 'Active' : 'Inactive'}
                      </span>
                    </div>

                    <div className="mt-3 space-y-1 text-xs text-slate-500">
                      <div>Email: {s.email}</div>
                      <div>Mobile: {s.mobileNumber}</div>
                      <div>Assigned Village: {s.assignedVillage || 'All Villages'}</div>
                    </div>
                  </div>

                  <div>
                    <div className="grid grid-cols-3 gap-2 rounded-xl bg-slate-50 p-3 text-center">
                      <div>
                        <div className="font-display text-lg font-extrabold text-gov-navy">
                          {s.totalAssigned}
                        </div>
                        <div className="text-[10px] font-semibold text-slate-500 uppercase">
                          Assigned
                        </div>
                      </div>
                      <div>
                        <div className="font-display text-lg font-extrabold text-blue-700">
                          {s.activeTasks}
                        </div>
                        <div className="text-[10px] font-semibold text-slate-500 uppercase">
                          Active
                        </div>
                      </div>
                      <div>
                        <div className="font-display text-lg font-extrabold text-gov-green">
                          {s.completedTasks}
                        </div>
                        <div className="text-[10px] font-semibold text-slate-500 uppercase">
                          Completed
                        </div>
                      </div>
                    </div>

                    <div className="mt-3 flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => openEditModal(s)}
                        className="btn-outline !py-1.5 !px-3 text-xs"
                      >
                        <Edit2 className="h-3.5 w-3.5" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(s)}
                        className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 transition"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Add / Edit Staff Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div className="flex items-center gap-2 font-display text-lg font-bold text-gov-navy">
                <UserCheck className="h-5 w-5 text-gov-green" />
                {editing ? 'Edit Staff Account' : 'Add New Staff Member'}
              </div>
              <button type="button" onClick={() => setModalOpen(false)}>
                <X className="h-5 w-5 text-slate-500" />
              </button>
            </div>

            {error && (
              <div className="rounded-xl bg-rose-50 p-3 text-xs text-rose-700">{error}</div>
            )}

            <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Full Name *
                </label>
                <input
                  value={form.fullName}
                  onChange={(e) => setForm((p) => ({ ...p, fullName: e.target.value }))}
                  className="input-field"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Email Address *
                </label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                  className="input-field"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Mobile Number *
                </label>
                <input
                  value={form.mobileNumber}
                  onChange={(e) => setForm((p) => ({ ...p, mobileNumber: e.target.value }))}
                  className="input-field"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Employee Code *
                </label>
                <input
                  value={form.employeeCode}
                  disabled={!!editing}
                  onChange={(e) => setForm((p) => ({ ...p, employeeCode: e.target.value }))}
                  placeholder="e.g. EMP-PW-103"
                  className="input-field disabled:bg-slate-100"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Assigned Village
                </label>
                <input
                  value={form.assignedVillage}
                  onChange={(e) => setForm((p) => ({ ...p, assignedVillage: e.target.value }))}
                  placeholder="e.g. Sundarpur"
                  className="input-field"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Department *
                </label>
                <input
                  value={form.department}
                  onChange={(e) => setForm((p) => ({ ...p, department: e.target.value }))}
                  className="input-field"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Designation *
                </label>
                <input
                  value={form.designation}
                  onChange={(e) => setForm((p) => ({ ...p, designation: e.target.value }))}
                  className="input-field"
                  required
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {editing ? 'Reset Password (optional)' : 'Login Password *'}
                </label>
                <input
                  type="password"
                  value={form.password}
                  onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
                  placeholder={editing ? 'Leave blank to keep existing password' : 'Min 6 characters'}
                  className="input-field"
                  required={!editing}
                />
              </div>

              {editing && (
                <div className="sm:col-span-2 flex items-center gap-6 pt-1">
                  <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700">
                    <input
                      type="checkbox"
                      checked={form.available}
                      onChange={(e) => setForm((p) => ({ ...p, available: e.target.checked }))}
                    />
                    Available for assignment
                  </label>
                  <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700">
                    <input
                      type="checkbox"
                      checked={form.active}
                      onChange={(e) => setForm((p) => ({ ...p, active: e.target.checked }))}
                    />
                    Account Active
                  </label>
                </div>
              )}

              <div className="sm:col-span-2 flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setModalOpen(false)} className="btn-outline">
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="btn-green">
                  {saving ? 'Saving...' : editing ? 'Save Changes' : 'Create Staff Account'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};
