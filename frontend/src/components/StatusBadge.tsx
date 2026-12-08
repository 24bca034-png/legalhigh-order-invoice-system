import {
  Clock,
  CheckCircle2,
  Loader2,
  XCircle,
  RotateCcw,
  AlertTriangle,
} from 'lucide-react';

interface StatusBadgeProps {
  status: string;
}

const STATUS_CONFIG: Record<string, { bg: string; text: string; icon: React.ReactNode; label: string }> = {
  PENDING: {
    bg: 'bg-amber-100 border-amber-300',
    text: 'text-amber-900',
    icon: <Clock className="w-3.5 h-3.5" aria-hidden="true" />,
    label: 'Pending',
  },
  CONFIRMED: {
    bg: 'bg-blue-100 border-blue-300',
    text: 'text-blue-900',
    icon: <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />,
    label: 'Confirmed',
  },
  PROCESSING: {
    bg: 'bg-indigo-100 border-indigo-300',
    text: 'text-indigo-900',
    icon: <Loader2 className="w-3.5 h-3.5" aria-hidden="true" />,
    label: 'Processing',
  },
  COMPLETED: {
    bg: 'bg-emerald-100 border-emerald-300',
    text: 'text-emerald-900',
    icon: <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />,
    label: 'Completed',
  },
  PAID: {
    bg: 'bg-emerald-100 border-emerald-300',
    text: 'text-emerald-900',
    icon: <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />,
    label: 'Paid',
  },
  CANCELLED: {
    bg: 'bg-red-100 border-red-300',
    text: 'text-red-900',
    icon: <XCircle className="w-3.5 h-3.5" aria-hidden="true" />,
    label: 'Cancelled',
  },
  REFUND_REQUESTED: {
    bg: 'bg-orange-100 border-orange-300',
    text: 'text-orange-900',
    icon: <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />,
    label: 'Refund Requested',
  },
  REQUESTED: {
    bg: 'bg-orange-100 border-orange-300',
    text: 'text-orange-900',
    icon: <Clock className="w-3.5 h-3.5" aria-hidden="true" />,
    label: 'Requested',
  },
  PARTIALLY_REFUNDED: {
    bg: 'bg-purple-100 border-purple-300',
    text: 'text-purple-900',
    icon: <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />,
    label: 'Partially Refunded',
  },
  REFUNDED: {
    bg: 'bg-slate-200 border-slate-400',
    text: 'text-slate-900',
    icon: <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />,
    label: 'Refunded',
  },
  PROCESSED: {
    bg: 'bg-emerald-100 border-emerald-300',
    text: 'text-emerald-900',
    icon: <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />,
    label: 'Processed',
  },
  REJECTED: {
    bg: 'bg-red-100 border-red-300',
    text: 'text-red-900',
    icon: <XCircle className="w-3.5 h-3.5" aria-hidden="true" />,
    label: 'Rejected',
  },
};

export function StatusBadge({ status }: StatusBadgeProps) {
  const cfg = STATUS_CONFIG[status] || {
    bg: 'bg-gray-100 border-gray-300',
    text: 'text-gray-900',
    icon: <Clock className="w-3.5 h-3.5" aria-hidden="true" />,
    label: status,
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${cfg.bg} ${cfg.text}`}
    >
      {cfg.icon}
      <span>{cfg.label}</span>
    </span>
  );
}
