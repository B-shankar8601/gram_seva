import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Download,
  User,
  Phone,
  MapPin,
  Clock,
  ShieldCheck,
  Wrench,
} from 'lucide-react';
import type { Complaint } from '../types';
import { StatusBadge } from './StatusBadge';
import { MapView } from './MapView';
import { BeforeAfterComparison } from './BeforeAfterComparison';
import { exportSingleComplaintPdf } from '../services/pdfExport';

interface ComplaintDetailModalProps {
  complaint: Complaint | null;
  onClose: () => void;
}

export const ComplaintDetailModal: React.FC<ComplaintDetailModalProps> = ({
  complaint,
  onClose,
}) => {
  return (
    <AnimatePresence>
      {complaint && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-3 sm:p-6 overflow-y-auto">
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            className="relative w-full max-w-4xl max-h-[92vh] overflow-y-auto rounded-2xl bg-white shadow-2xl border border-slate-200"
          >
            {/* Header */}
            <div className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white/95 backdrop-blur-md px-5 py-4">
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="rounded-lg bg-gov-navy px-2.5 py-1 text-xs font-bold tracking-wide text-white">
                    {complaint.complaintCode}
                  </span>
                  <StatusBadge status={complaint.status} />
                  <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                    {complaint.category}
                  </span>
                </div>
                <h3 className="mt-1.5 font-display text-lg sm:text-xl font-bold text-gov-navy">
                  {complaint.title}
                </h3>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => exportSingleComplaintPdf(complaint)}
                  className="btn-outline !py-2 !px-3 text-xs"
                >
                  <Download className="h-4 w-4" />
                  Download PDF
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-xl p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition"
                  aria-label="Close modal"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            <div className="p-5 sm:p-6 space-y-6">
              {/* Info Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                    <User className="h-4 w-4 text-gov-blue" />
                    Citizen Details
                  </div>
                  <div className="text-sm font-semibold text-slate-800">
                    {complaint.citizen.fullName}
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-slate-600">
                    <Phone className="h-3.5 w-3.5 text-gov-green" />
                    {complaint.citizen.mobileNumber}
                  </div>
                  <div className="text-xs text-slate-500">{complaint.citizen.address}</div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                    <MapPin className="h-4 w-4 text-gov-green" />
                    Location &amp; Timing
                  </div>
                  <div className="text-sm font-semibold text-slate-800">
                    Village: {complaint.villageName}
                  </div>
                  <div className="text-xs text-slate-600">
                    {complaint.locationAddress || 'No street landmark added'}
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-slate-500">
                    <Clock className="h-3.5 w-3.5" />
                    {new Date(complaint.reportedAt).toLocaleString('en-IN')}
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                    <Wrench className="h-4 w-4 text-gov-blue" />
                    Assigned Field Staff
                  </div>
                  {complaint.activeAssignment ? (
                    <>
                      <div className="text-sm font-semibold text-slate-800">
                        {complaint.activeAssignment.staffName}
                      </div>
                      <div className="text-xs text-slate-600">
                        {complaint.activeAssignment.designation} •{' '}
                        {complaint.activeAssignment.department}
                      </div>
                      <div className="text-xs text-slate-500">
                        Mobile: {complaint.activeAssignment.staffMobile}
                      </div>
                    </>
                  ) : (
                    <div className="text-xs text-slate-500">
                      Not yet assigned to a field officer.
                    </div>
                  )}
                </div>
              </div>

              {/* Admin Remarks */}
              {complaint.adminRemarks && (
                <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-4 flex items-start gap-3">
                  <ShieldCheck className="h-5 w-5 text-gov-blue shrink-0 mt-0.5" />
                  <div>
                    <div className="text-xs font-bold uppercase tracking-wider text-gov-blue">
                      Panchayat Admin Remarks
                    </div>
                    <p className="mt-1 text-sm text-slate-700">{complaint.adminRemarks}</p>
                  </div>
                </div>
              )}

              {/* Before & After Comparison */}
              <BeforeAfterComparison
                beforeImages={complaint.beforeImages}
                afterImages={complaint.afterImages}
                description={complaint.description}
                reportedAt={complaint.reportedAt}
                resolutionSummary={complaint.resolutionSummary}
                resolvedAt={complaint.resolvedAt}
              />

              {/* GPS Map */}
              <div className="space-y-2">
                <h4 className="font-display text-sm font-bold text-gov-navy">
                  GPS Location Map
                </h4>
                <MapView
                  latitude={complaint.latitude}
                  longitude={complaint.longitude}
                  label={`${complaint.complaintCode} — ${complaint.villageName}`}
                  height="220px"
                />
              </div>

              {/* Status Timeline */}
              <div className="space-y-3">
                <h4 className="font-display text-sm font-bold text-gov-navy">
                  Complete Complaint Status History
                </h4>
                <div className="relative pl-5 space-y-4 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
                  {complaint.history.map((h) => (
                    <div key={h.id} className="relative">
                      <span className="absolute -left-[18px] top-1.5 h-3 w-3 rounded-full border-2 border-white bg-gov-green shadow" />
                      <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <StatusBadge status={h.status} />
                          <span className="text-xs text-slate-500">
                            {new Date(h.changedAt).toLocaleString('en-IN')}
                          </span>
                        </div>
                        {h.remarks && (
                          <p className="mt-1.5 text-xs sm:text-sm text-slate-700">
                            {h.remarks}
                          </p>
                        )}
                        <div className="mt-1 text-[11px] text-slate-400">
                          Updated by {h.changedByName} ({h.changedByRole})
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
