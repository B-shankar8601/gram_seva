import React from 'react';
import {
  CheckCircle2,
  Clock,
  Eye,
  FileText,
  UserCheck,
  XCircle,
} from 'lucide-react';
import type { ComplaintStatus } from '../types';

const STATUS_STYLES: Record<
  ComplaintStatus,
  { bg: string; text: string; border: string; icon: React.ReactNode }
> = {
  Submitted: {
    bg: 'bg-slate-100',
    text: 'text-slate-700',
    border: 'border-slate-300',
    icon: <FileText className="h-3.5 w-3.5" />,
  },
  'Under Review': {
    bg: 'bg-amber-50',
    text: 'text-amber-800',
    border: 'border-amber-300',
    icon: <Eye className="h-3.5 w-3.5" />,
  },
  Assigned: {
    bg: 'bg-indigo-50',
    text: 'text-indigo-800',
    border: 'border-indigo-300',
    icon: <UserCheck className="h-3.5 w-3.5" />,
  },
  'In Progress': {
    bg: 'bg-blue-50',
    text: 'text-blue-800',
    border: 'border-blue-300',
    icon: <Clock className="h-3.5 w-3.5" />,
  },
  Resolved: {
    bg: 'bg-emerald-50',
    text: 'text-emerald-800',
    border: 'border-emerald-300',
    icon: <CheckCircle2 className="h-3.5 w-3.5" />,
  },
  Rejected: {
    bg: 'bg-rose-50',
    text: 'text-rose-800',
    border: 'border-rose-300',
    icon: <XCircle className="h-3.5 w-3.5" />,
  },
};

export const StatusBadge: React.FC<{ status: ComplaintStatus | string }> = ({ status }) => {
  const style =
    STATUS_STYLES[status as ComplaintStatus] || STATUS_STYLES.Submitted;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${style.bg} ${style.text} ${style.border}`}
    >
      {style.icon}
      {status}
    </span>
  );
};
