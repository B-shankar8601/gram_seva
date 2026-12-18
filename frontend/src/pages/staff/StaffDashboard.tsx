import React, { useEffect, useState, useCallback } from 'react';
import {
  Camera,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Hourglass,
  ImagePlus,
  LayoutDashboard,
  MapPin,
  Phone,
  Search,
  Trash2,
  Upload,
  User,
} from 'lucide-react';
import { DashboardLayout, type NavItem } from '../../layouts/DashboardLayout';
import { StatusBadge } from '../../components/StatusBadge';
import { MapView } from '../../components/MapView';
import { BeforeAfterComparison } from '../../components/BeforeAfterComparison';
import { CameraCaptureModal } from '../../components/CameraCaptureModal';
import { extractErrorMessage, resolveFileUrl, staffApi } from '../../services/api';
import type { Complaint, StaffStats } from '../../types';

const STAFF_NAV_ITEMS: NavItem[] = [
  { label: 'Assigned Tasks', to: '/staff/dashboard', icon: <LayoutDashboard className="h-4 w-4" /> },
];

export const StaffDashboard: React.FC = () => {
  const [stats, setStats] = useState<StaffStats>({
    assignedTasks: 0,
    pendingTasks: 0,
    workInProgress: 0,
    completedTasks: 0,
  });
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [selected, setSelected] = useState<Complaint | null>(null);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  // Work Update Form
  const [workStatus, setWorkStatus] = useState<'In Progress' | 'Resolved'>('In Progress');
  const [workRemarks, setWorkRemarks] = useState('');
  const [afterFile, setAfterFile] = useState<File | null>(null);
  const [afterPreview, setAfterPreview] = useState<string | null>(null);
  const [cameraOpen, setCameraOpen] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [statsRes, listRes] = await Promise.all([
        staffApi.getStats(),
        staffApi.getAssignedComplaints({
          status: statusFilter,
          search: search || undefined,
        }),
      ]);
      setStats(statsRes);
      setComplaints(listRes);
      setSelected((prev) => {
        if (!prev) return listRes[0] || null;
        return listRes.find((item) => item.id === prev.id) || listRes[0] || null;
      });
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSelectComplaint = (c: Complaint) => {
    setSelected(c);
    setWorkStatus(c.status === 'Resolved' ? 'Resolved' : 'In Progress');
    setWorkRemarks(c.activeAssignment?.workRemarks || '');
    setAfterFile(null);
    setAfterPreview(null);
    setFeedback(null);
    setError(null);
  };

  const handleAfterFileChange = (file: File | null) => {
    setError(null);
    if (!file) {
      setAfterFile(null);
      setAfterPreview(null);
      return;
    }
    const valid = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!valid.includes(file.type.toLowerCase())) {
      setError('Only JPG, JPEG, PNG, and WEBP images are allowed.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('After-repair photo must not exceed 5 MB.');
      return;
    }
    setAfterFile(file);
    setAfterPreview(URL.createObjectURL(file));
  };

  const handleWorkSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setError(null);
    setFeedback(null);

    if (workStatus === 'Resolved' && !afterFile && selected.afterImages.length === 0) {
      setError('Please upload or capture an After-Repair photo before marking as Resolved.');
      return;
    }

    const formData = new FormData();
    formData.append('status', workStatus);
    if (workRemarks.trim()) formData.append('workRemarks', workRemarks.trim());
    if (afterFile) formData.append('afterPhoto', afterFile);

    setSubmitting(true);
    try {
      const updated = await staffApi.updateWorkProgress(selected.id, formData);
      setSelected(updated);
      setAfterFile(null);
      setAfterPreview(null);
      setFeedback(
        `Complaint ${updated.complaintCode} updated to "${updated.status}". Original photo preserved & after-work evidence saved.`
      );
      await loadData();
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const statCards = [
    {
      label: 'Assigned Tasks',
      value: stats.assignedTasks,
      icon: <ClipboardCheck className="h-5 w-5 text-gov-navy" />,
      bg: 'bg-slate-100',
    },
    {
      label: 'Pending Tasks',
      value: stats.pendingTasks,
      icon: <Hourglass className="h-5 w-5 text-amber-700" />,
      bg: 'bg-amber-50',
    },
    {
      label: 'Work in Progress',
      value: stats.workInProgress,
      icon: <Clock className="h-5 w-5 text-blue-700" />,
      bg: 'bg-blue-50',
    },
    {
      label: 'Completed Tasks',
      value: stats.completedTasks,
      icon: <CheckCircle2 className="h-5 w-5 text-emerald-700" />,
      bg: 'bg-emerald-50',
    },
  ];

  return (
    <DashboardLayout
      portalTitle="Field Staff Work Portal"
      portalSubtitle="Inspect assigned complaints, navigate via GPS, and upload After-Repair proof."
      navItems={STAFF_NAV_ITEMS}
    >
      <div className="space-y-6">
        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {statCards.map((c) => (
            <div key={c.label} className="glass-card p-5 flex items-center justify-between">
              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  {c.label}
                </div>
                <div className="mt-1 font-display text-3xl font-extrabold text-gov-navy">
                  {c.value}
                </div>
              </div>
              <div className={`rounded-2xl p-3.5 ${c.bg}`}>{c.icon}</div>
            </div>
          ))}
        </div>

        {/* Workspace Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Task List */}
          <div className="lg:col-span-4 glass-card p-4 space-y-3 h-fit">
            <h2 className="font-display text-base font-bold text-gov-navy">
              My Assigned Complaints
            </h2>

            <div className="relative">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search ID, title, village..."
                className="input-field pl-9 !py-2 text-xs"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="input-field !py-2 text-xs"
            >
              <option value="ALL">All Assigned Tasks</option>
              <option value="Assigned">Pending (Assigned)</option>
              <option value="In Progress">In Progress</option>
              <option value="Resolved">Completed (Resolved)</option>
            </select>

            <div className="space-y-2 max-h-[600px] overflow-y-auto pr-1">
              {loading ? (
                <div className="py-8 text-center text-xs text-slate-500">Loading tasks...</div>
              ) : complaints.length === 0 ? (
                <div className="py-8 text-center text-xs text-slate-500">
                  No assigned complaints found.
                </div>
              ) : (
                complaints.map((c) => {
                  const isActive = selected?.id === c.id;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => handleSelectComplaint(c)}
                      className={`w-full text-left rounded-xl border p-3.5 transition ${
                        isActive
                          ? 'border-gov-green bg-emerald-50/70 shadow-sm'
                          : 'border-slate-200 bg-white hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-gov-blue">{c.complaintCode}</span>
                        <StatusBadge status={c.status} />
                      </div>
                      <div className="mt-1.5 text-sm font-semibold text-slate-800 line-clamp-1">
                        {c.title}
                      </div>
                      <div className="mt-1 text-[11px] text-slate-500">
                        {c.villageName} • {c.category}
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* Right Work Execution & Before/After Panel */}
          <div className="lg:col-span-8 space-y-6">
            {!selected ? (
              <div className="glass-card p-10 text-center text-sm text-slate-500">
                Select an assigned complaint from the left panel to view details and update progress.
              </div>
            ) : (
              <>
                <div className="glass-card p-6 space-y-5">
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 pb-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-lg bg-gov-navy px-2.5 py-1 text-xs font-bold text-white">
                          {selected.complaintCode}
                        </span>
                        <StatusBadge status={selected.status} />
                        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
                          {selected.category}
                        </span>
                      </div>
                      <h2 className="mt-2 font-display text-xl font-extrabold text-gov-navy">
                        {selected.title}
                      </h2>
                    </div>
                  </div>

                  {/* Citizen & Location Info */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-1.5">
                      <div className="flex items-center gap-1.5 text-xs font-bold uppercase text-slate-500">
                        <User className="h-4 w-4 text-gov-blue" />
                        Citizen Details
                      </div>
                      <div className="text-sm font-semibold text-slate-800">
                        {selected.citizen.fullName}
                      </div>
                      <div className="flex items-center gap-1.5 text-xs text-slate-600">
                        <Phone className="h-3.5 w-3.5 text-gov-green" />
                        {selected.citizen.mobileNumber}
                      </div>
                      <div className="text-xs text-slate-500">{selected.citizen.address}</div>
                    </div>

                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-1.5">
                      <div className="flex items-center gap-1.5 text-xs font-bold uppercase text-slate-500">
                        <MapPin className="h-4 w-4 text-gov-green" />
                        Site Location
                      </div>
                      <div className="text-sm font-semibold text-slate-800">
                        {selected.villageName}
                      </div>
                      <div className="text-xs text-slate-600">
                        {selected.locationAddress || 'No street landmark'}
                      </div>
                      <div className="text-xs text-slate-500">
                        Reported: {new Date(selected.reportedAt).toLocaleString('en-IN')}
                      </div>
                    </div>
                  </div>

                  {/* Original Problem Photo + Description */}
                  <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
                    <h3 className="font-display text-sm font-bold text-gov-navy">
                      Reported Problem &amp; Original Photo
                    </h3>
                    <p className="text-sm text-slate-700">{selected.description}</p>
                    {selected.beforeImages.length > 0 && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {selected.beforeImages.map((img) => (
                          <img
                            key={img.id}
                            src={resolveFileUrl(img.imageUrl)}
                            alt="Original problem"
                            className="h-48 w-full rounded-xl object-cover border border-slate-200"
                          />
                        ))}
                      </div>
                    )}
                  </div>

                  {/* GPS Map */}
                  <MapView
                    latitude={selected.latitude}
                    longitude={selected.longitude}
                    label={`${selected.complaintCode} — ${selected.villageName}`}
                    height="220px"
                  />
                </div>

                {/* Staff Work Progress & After-Repair Upload Form */}
                <div className="glass-card p-6 space-y-4">
                  <h3 className="font-display text-lg font-bold text-gov-navy border-b border-slate-200 pb-3">
                    Update Work Status &amp; Upload After-Repair Photo
                  </h3>

                  {feedback && (
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800">
                      {feedback}
                    </div>
                  )}
                  {error && (
                    <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
                      {error}
                    </div>
                  )}

                  <form onSubmit={handleWorkSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Work Status *
                        </label>
                        <select
                          value={workStatus}
                          onChange={(e) =>
                            setWorkStatus(e.target.value as 'In Progress' | 'Resolved')
                          }
                          className="input-field"
                        >
                          <option value="In Progress">In Progress</option>
                          <option value="Resolved">Resolved (Completed)</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          After-Repair Evidence Photo
                        </label>
                        <div className="flex gap-2">
                          <label className="btn-outline cursor-pointer flex-1 !py-2 text-xs">
                            <ImagePlus className="h-4 w-4 text-gov-blue" />
                            Upload Photo
                            <input
                              type="file"
                              accept="image/jpeg,image/png,image/webp"
                              className="hidden"
                              onChange={(e) =>
                                handleAfterFileChange(e.target.files?.[0] || null)
                              }
                            />
                          </label>
                          <button
                            type="button"
                            onClick={() => setCameraOpen(true)}
                            className="btn-primary !py-2 text-xs"
                          >
                            <Camera className="h-4 w-4" />
                            Camera
                          </button>
                        </div>
                      </div>
                    </div>

                    {afterPreview && (
                      <div className="relative w-full max-w-sm rounded-xl overflow-hidden border border-emerald-300">
                        <img
                          src={afterPreview}
                          alt="After repair preview"
                          className="h-44 w-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => handleAfterFileChange(null)}
                          className="absolute right-2 top-2 rounded-lg bg-rose-600 p-1.5 text-white shadow"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    )}

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Work Progress / Resolution Remarks *
                      </label>
                      <textarea
                        rows={3}
                        value={workRemarks}
                        onChange={(e) => setWorkRemarks(e.target.value)}
                        placeholder="Describe repair materials used, inspection outcome, or work progress..."
                        className="input-field"
                        required
                      />
                    </div>

                    <div className="flex justify-end">
                      <button type="submit" disabled={submitting} className="btn-green px-6">
                        <Upload className="h-4 w-4" />
                        {submitting
                          ? 'Saving Update...'
                          : workStatus === 'Resolved'
                          ? 'Mark Complaint Completed'
                          : 'Save Work Progress'}
                      </button>
                    </div>
                  </form>
                </div>

                {/* Live Before & After Comparison */}
                <BeforeAfterComparison
                  beforeImages={selected.beforeImages}
                  afterImages={selected.afterImages}
                  description={selected.description}
                  reportedAt={selected.reportedAt}
                  resolutionSummary={selected.resolutionSummary}
                  resolvedAt={selected.resolvedAt}
                />
              </>
            )}
          </div>
        </div>
      </div>

      <CameraCaptureModal
        open={cameraOpen}
        onClose={() => setCameraOpen(false)}
        onCapture={(file) => handleAfterFileChange(file)}
      />
    </DashboardLayout>
  );
};
