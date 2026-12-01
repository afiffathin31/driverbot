import type { IssueCategory, TicketPriority, TicketStatus, FollowUpJobStatus } from '../types/domain';

export function formatTimeWib(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '--:--';
  return d.toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

export function formatDateTimeShort(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '-';
  return d.toLocaleString('id-ID', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

export function formatCurrencyIdr(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatNumberId(num: number): string {
  return new Intl.NumberFormat('id-ID').format(num);
}

export function getStatusMeta(status: TicketStatus): {
  label: string;
  classes: string;
} {
  switch (status) {
    case 'BOT_HANDLED':
      return {
        label: 'Bot Aktif',
        classes: 'bg-teal-50 text-teal-700 border-teal-200',
      };
    case 'WAITING_FOLLOWUP':
      return {
        label: 'Menunggu Follow-up',
        classes: 'bg-amber-50 text-amber-800 border-amber-200',
      };
    case 'ESCALATED':
      return {
        label: 'Eskalasi Agen',
        classes: 'bg-rose-50 text-rose-700 border-rose-200',
      };
    case 'RESOLVED':
      return {
        label: 'Selesai',
        classes: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      };
  }
}

export function getPriorityMeta(priority: TicketPriority): {
  label: string;
  classes: string;
} {
  switch (priority) {
    case 'CRITICAL':
      return { label: 'Critical', classes: 'bg-red-100 text-red-800 border-red-200' };
    case 'HIGH':
      return { label: 'Tinggi', classes: 'bg-orange-100 text-orange-800 border-orange-200' };
    case 'MEDIUM':
      return { label: 'Sedang', classes: 'bg-sky-50 text-sky-700 border-sky-200' };
    case 'LOW':
      return { label: 'Rendah', classes: 'bg-slate-100 text-slate-600 border-slate-200' };
  }
}

export function getFollowUpStatusMeta(status: FollowUpJobStatus): {
  label: string;
  classes: string;
} {
  switch (status) {
    case 'SCHEDULED':
      return { label: 'Terjadwal', classes: 'bg-amber-50 text-amber-800 border-amber-200' };
    case 'SENT':
      return { label: 'Terkirim', classes: 'bg-sky-50 text-sky-700 border-sky-200' };
    case 'RESPONDED':
      return { label: 'Direspons Driver', classes: 'bg-emerald-50 text-emerald-700 border-emerald-200' };
    case 'ESCALATED':
      return { label: 'Dieskalasi SLA', classes: 'bg-rose-50 text-rose-700 border-rose-200' };
    case 'CANCELLED':
      return { label: 'Dibatalkan', classes: 'bg-slate-100 text-slate-500 border-slate-200' };
  }
}

export function getCategoryBadgeClasses(category: IssueCategory): string {
  switch (category) {
    case 'COD':
      return 'bg-indigo-50 text-indigo-700 border-indigo-200';
    case 'GAGAL_KIRIM':
      return 'bg-amber-50 text-amber-800 border-amber-200';
    case 'RUTE_HUB':
      return 'bg-cyan-50 text-cyan-800 border-cyan-200';
    case 'INSENTIF':
      return 'bg-emerald-50 text-emerald-800 border-emerald-200';
    case 'DARURAT':
      return 'bg-rose-50 text-rose-700 border-rose-200';
    case 'UMUM':
      return 'bg-slate-100 text-slate-700 border-slate-200';
  }
}

/**
 * Renders lightweight bold (**text**) and italic (*text*) spans safely in React without dangerouslySetInnerHTML.
 */
export function parseInlineMarkdownSegments(
  text: string,
): Array<{ type: 'text' | 'bold' | 'italic'; value: string }> {
  const regex = /(\*\*[^*]+\*\*|\*[^*]+\*)/g;
  const parts = text.split(regex);
  return parts
    .filter((p) => p.length > 0)
    .map((part) => {
      if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
        return { type: 'bold', value: part.slice(2, -2) };
      }
      if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
        return { type: 'italic', value: part.slice(1, -1) };
      }
      return { type: 'text', value: part };
    });
}
