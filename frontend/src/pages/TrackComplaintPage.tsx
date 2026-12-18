import React, { useEffect, useState, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  Download,
  FileSearch,
  MapPin,
  UserCheck,
  ShieldCheck,
  Clock,
} from 'lucide-react';
import { Logo } from '../components/Logo';
import { StatusBadge } from '../components/StatusBadge';
import { MapView } from '../components/MapView';
import { BeforeAfterComparison } from '../components/BeforeAfterComparison';
import { extractErrorMessage, publicApi } from '../services/api';
import { exportSingleComplaintPdf } from '../services/pdfExport';
import type { PublicTrackResult } from '../types';

export const TrackComplaintPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialId = searchParams.get('id') || '';
  const [code, setCode] = useState(initialId);
  const [result, setResult] = useState<PublicTrackResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const performSearch = useCallback(async (targetCode: string) => {
    const cleaned = targetCode.trim();
    if (!cleaned) return;
    setLoading(true);
    setError(null);
    try {
      const data = await publicApi.trackComplaint(cleaned);
      setResult(data);
    } catch (err) {
      setResult(null);
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (initialId) {
      performSearch(initialId);
    }
  }, [initialId, performSearch]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) {
      setError('Please enter a Complaint ID.');
      return;
    }
    setSearchParams({ id: code.trim() });
    performSearch(code.trim());
  };

  return (
    <div className="min-h-screen bg-gov-surface">
      <div className="gov-tricolor-bar h-1.5 w-full" />
      <header className="border-b border-slate-200 bg-white/90 backdrop-blur-md">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-3.5 flex items-center justify-between gap-4">
          <Link to="/">
            <Logo />
          </Link>
          <div className="flex items-center gap-2.5">
            <Link to="/" className="btn-outline !py-2">
              <ArrowLeft className="h-4 w-4" />
              Back Home
            </Link>
            <Link to="/login" className="btn-primary !py-2">
              Citizen Login
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 sm:px-6 py-10 space-y-6">
        <div className="glass-card p-6 sm:p-8">
          <div className="max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-widest text-gov-green">
              Real-Time Grievance Tracker
            </span>
            <h1 className="mt-1 font-display text-2xl sm:text-3xl font-extrabold text-gov-navy">
              Track Complaint by Complaint ID
            </h1>
            <p className="mt-1.5 text-sm text-slate-600">
              Enter your unique Complaint ID to view assigned staff, remarks, GPS location, Before &amp; After evidence, and full status history.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-5 flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="Enter Complaint ID (e.g. GPS-2026-1001)"
              className="input-field flex-1"
            />
            <button type="submit" disabled={loading} className="btn-green px-6">
              <FileSearch className="h-4 w-4" />
              {loading ? 'Searching...' : 'Track Complaint'}
            </button>
          </form>

          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span>Sample IDs to test:</span>
            {['GPS-2026-1001', 'GPS-2026-1002', 'GPS-2026-1003'].map((sample) => (
              <button
                key={sample}
                type="button"
                onClick={() => {
                  setCode(sample);
                  setSearchParams({ id: sample });
                  performSearch(sample);
                }}
                className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 font-semibold text-gov-blue hover:bg-blue-50 transition"
              >
                {sample}
              </button>
            ))}
          </div>
        </div>

        {error && (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm font-medium text-rose-700">
            {error}
          </div>
        )}

        {result && (
          <div className="glass-card p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-5">
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="rounded-lg bg-gov-navy px-3 py-1 text-xs font-bold text-white">
                    {result.complaintCode}
                  </span>
                  <StatusBadge status={result.status} />
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                    {result.category}
                  </span>
                </div>
                <h2 className="mt-2 font-display text-xl sm:text-2xl font-extrabold text-gov-navy">
                  {result.title}
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Reported by <strong>{result.citizenName}</strong> • Village:{' '}
                  <strong>{result.villageName}</strong>
                </p>
              </div>

              <button
                type="button"
                onClick={() => exportSingleComplaintPdf(result)}
                className="btn-outline"
              >
                <Download className="h-4 w-4" />
                Download PDF
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-1.5">
                <div className="flex items-center gap-2 text-xs font-bold uppercase text-slate-500">
                  <MapPin className="h-4 w-4 text-gov-green" />
                  Location
                </div>
                <div className="text-sm font-semibold text-slate-800">{result.villageName}</div>
                <div className="text-xs text-slate-600">
                  {result.locationAddress || 'No landmark specified'}
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-1.5">
                <div className="flex items-center gap-2 text-xs font-bold uppercase text-slate-500">
                  <UserCheck className="h-4 w-4 text-gov-blue" />
                  Assigned Staff
                </div>
                <div className="text-sm font-semibold text-slate-800">
                  {result.assignedStaffName || 'Awaiting Assignment'}
                </div>
                <div className="text-xs text-slate-600">
                  {result.assignedStaffDesignation
                    ? `${result.assignedStaffDesignation} (${result.assignedStaffDepartment})`
                    : 'Panchayat office will assign shortly'}
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-1.5">
                <div className="flex items-center gap-2 text-xs font-bold uppercase text-slate-500">
                  <Clock className="h-4 w-4 text-gov-blue" />
                  Timestamps
                </div>
                <div className="text-xs text-slate-700">
                  <strong>Reported:</strong> {new Date(result.reportedAt).toLocaleString('en-IN')}
                </div>
                <div className="text-xs text-slate-700">
                  <strong>Resolved:</strong>{' '}
                  {result.resolvedAt ? new Date(result.resolvedAt).toLocaleString('en-IN') : 'Pending'}
                </div>
              </div>
            </div>

            {result.adminRemarks && (
              <div className="rounded-xl border border-blue-200 bg-blue-50 p-4 flex items-start gap-3">
                <ShieldCheck className="h-5 w-5 text-gov-blue shrink-0 mt-0.5" />
                <div>
                  <div className="text-xs font-bold uppercase text-gov-blue">Admin Remarks</div>
                  <p className="mt-1 text-sm text-slate-700">{result.adminRemarks}</p>
                </div>
              </div>
            )}

            <BeforeAfterComparison
              beforeImages={result.beforeImages}
              afterImages={result.afterImages}
              description={result.description}
              reportedAt={result.reportedAt}
              resolutionSummary={result.resolutionSummary}
              resolvedAt={result.resolvedAt}
            />

            <div>
              <h3 className="font-display text-sm font-bold text-gov-navy mb-2">
                Location Map
              </h3>
              <MapView
                latitude={result.latitude}
                longitude={result.longitude}
                label={`${result.complaintCode} — ${result.villageName}`}
              />
            </div>

            <div>
              <h3 className="font-display text-sm font-bold text-gov-navy mb-3">
                Complaint Status History
              </h3>
              <div className="space-y-3">
                {result.history.map((h) => (
                  <div
                    key={h.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3"
                  >
                    <div className="space-y-1">
                      <StatusBadge status={h.status} />
                      {h.remarks && <p className="text-xs text-slate-700">{h.remarks}</p>}
                    </div>
                    <div className="text-right text-xs text-slate-500">
                      <div>{new Date(h.changedAt).toLocaleString('en-IN')}</div>
                      <div className="text-[11px] text-slate-400">
                        {h.changedByName} ({h.changedByRole})
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
