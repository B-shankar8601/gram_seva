import React, { useState } from 'react';
import { FileSearch, Download } from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { CITIZEN_NAV_ITEMS } from './CitizenDashboard';
import { StatusBadge } from '../../components/StatusBadge';
import { BeforeAfterComparison } from '../../components/BeforeAfterComparison';
import { MapView } from '../../components/MapView';
import { extractErrorMessage, publicApi } from '../../services/api';
import { exportSingleComplaintPdf } from '../../services/pdfExport';
import type { PublicTrackResult } from '../../types';

export const CitizenTrackPage: React.FC = () => {
  const [code, setCode] = useState('');
  const [result, setResult] = useState<PublicTrackResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const data = await publicApi.trackComplaint(code.trim());
      setResult(data);
    } catch (err) {
      setResult(null);
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout
      portalTitle="Track Complaint Status"
      portalSubtitle="Search any Complaint ID to view timeline, remarks, and Before & After evidence."
      navItems={CITIZEN_NAV_ITEMS}
    >
      <div className="mx-auto max-w-5xl space-y-6">
        <form onSubmit={handleTrack} className="glass-card p-5 flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="Enter Complaint ID (e.g. GPS-2026-1001)"
            className="input-field flex-1"
            required
          />
          <button type="submit" disabled={loading} className="btn-green px-6">
            <FileSearch className="h-4 w-4" />
            {loading ? 'Searching...' : 'Track'}
          </button>
        </form>

        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}
          </div>
        )}

        {result && (
          <div className="glass-card p-6 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="rounded-lg bg-gov-navy px-2.5 py-1 text-xs font-bold text-white">
                    {result.complaintCode}
                  </span>
                  <StatusBadge status={result.status} />
                </div>
                <h2 className="mt-1.5 font-display text-xl font-bold text-gov-navy">
                  {result.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => exportSingleComplaintPdf(result)}
                className="btn-outline !py-2"
              >
                <Download className="h-4 w-4" />
                Download PDF
              </button>
            </div>

            <BeforeAfterComparison
              beforeImages={result.beforeImages}
              afterImages={result.afterImages}
              description={result.description}
              reportedAt={result.reportedAt}
              resolutionSummary={result.resolutionSummary}
              resolvedAt={result.resolvedAt}
            />

            <MapView
              latitude={result.latitude}
              longitude={result.longitude}
              label={`${result.complaintCode} — ${result.villageName}`}
            />

            <div className="space-y-2.5">
              <h3 className="font-display text-sm font-bold text-gov-navy">Status History</h3>
              {result.history.map((h) => (
                <div
                  key={h.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs"
                >
                  <div className="flex items-center gap-3">
                    <StatusBadge status={h.status} />
                    <span className="text-slate-700">{h.remarks}</span>
                  </div>
                  <span className="text-slate-500">
                    {new Date(h.changedAt).toLocaleString('en-IN')}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};
