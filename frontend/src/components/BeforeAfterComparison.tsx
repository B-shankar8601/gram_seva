import React from 'react';
import { Calendar, Camera, CheckCircle2, AlertTriangle } from 'lucide-react';
import { resolveFileUrl } from '../services/api';
import type { ComplaintImage } from '../types';

interface BeforeAfterProps {
  beforeImages: ComplaintImage[];
  afterImages: ComplaintImage[];
  description: string;
  reportedAt: string;
  resolutionSummary: string | null;
  resolvedAt: string | null;
}

function fmtDate(val: string | null) {
  if (!val) return 'Pending';
  return new Date(val).toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

export const BeforeAfterComparison: React.FC<BeforeAfterProps> = ({
  beforeImages,
  afterImages,
  description,
  reportedAt,
  resolutionSummary,
  resolvedAt,
}) => {
  const beforeImg = beforeImages[0];
  const afterImg = afterImages[0];

  return (
    <div className="rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-50 to-white p-4 sm:p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h4 className="font-display text-base font-bold text-gov-navy">
            Before &amp; After Photographic Evidence
          </h4>
          <p className="text-xs text-slate-500">
            Original citizen evidence and staff resolution photos are stored separately and preserved.
          </p>
        </div>
        <span className="rounded-full bg-gov-navy/10 px-3 py-1 text-xs font-semibold text-gov-navy">
          Verified Visual Audit
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* BEFORE CARD */}
        <div className="rounded-xl border border-rose-200 bg-white overflow-hidden shadow-sm">
          <div className="flex items-center justify-between bg-rose-50 px-4 py-2.5 border-b border-rose-200">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-rose-800">
              <AlertTriangle className="h-4 w-4" />
              BEFORE – REPORTED
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-rose-700">
              <Calendar className="h-3.5 w-3.5" />
              {fmtDate(reportedAt)}
            </span>
          </div>

          <div className="aspect-[16/10] bg-slate-100 flex items-center justify-center overflow-hidden">
            {beforeImg ? (
              <img
                src={resolveFileUrl(beforeImg.imageUrl)}
                alt="Before reported problem"
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex flex-col items-center gap-2 text-slate-400 p-4 text-center">
                <Camera className="h-8 w-8" />
                <span className="text-xs">No original photo uploaded</span>
              </div>
            )}
          </div>

          <div className="p-3.5 space-y-1.5">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Reported Problem Description
            </div>
            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">{description}</p>
            {beforeImages.length > 1 && (
              <div className="pt-2 flex gap-2 overflow-x-auto">
                {beforeImages.map((img) => (
                  <img
                    key={img.id}
                    src={resolveFileUrl(img.imageUrl)}
                    alt={img.originalName}
                    className="h-12 w-16 rounded-lg object-cover border border-slate-200"
                  />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* AFTER CARD */}
        <div className="rounded-xl border border-emerald-200 bg-white overflow-hidden shadow-sm">
          <div className="flex items-center justify-between bg-emerald-50 px-4 py-2.5 border-b border-emerald-200">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-800">
              <CheckCircle2 className="h-4 w-4" />
              AFTER – RESOLVED
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700">
              <Calendar className="h-3.5 w-3.5" />
              {fmtDate(resolvedAt)}
            </span>
          </div>

          <div className="aspect-[16/10] bg-slate-100 flex items-center justify-center overflow-hidden">
            {afterImg ? (
              <img
                src={resolveFileUrl(afterImg.imageUrl)}
                alt="After resolved work"
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex flex-col items-center gap-2 text-slate-400 p-4 text-center">
                <Camera className="h-8 w-8" />
                <span className="text-xs">
                  Resolution photo will appear once field staff completes repair
                </span>
              </div>
            )}
          </div>

          <div className="p-3.5 space-y-1.5">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Resolution Description
            </div>
            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
              {resolutionSummary || 'Work is currently awaiting completion by Panchayat field staff.'}
            </p>
            {afterImages.length > 1 && (
              <div className="pt-2 flex gap-2 overflow-x-auto">
                {afterImages.map((img) => (
                  <img
                    key={img.id}
                    src={resolveFileUrl(img.imageUrl)}
                    alt={img.originalName}
                    className="h-12 w-16 rounded-lg object-cover border border-slate-200"
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
