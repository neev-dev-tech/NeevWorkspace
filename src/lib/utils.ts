import { ControlStatus } from '@/types/domain';

// ============================================
// STATUS COLORS
// ============================================

export function getStatusColor(status: string) {
    switch (status) {
        case ControlStatus.DRAFT:
        case 'DRAFT':
            return 'bg-slate-100 text-slate-600 border-slate-200';
        case ControlStatus.PENDING_EVIDENCE:
        case 'PENDING':
        case 'PENDING_EVIDENCE':
            return 'bg-amber-50 text-amber-700 border-amber-200';
        case ControlStatus.EVIDENCE_SUBMITTED:
        case 'SUBMITTED':
        case 'EVIDENCE_SUBMITTED':
            return 'bg-blue-50 text-blue-700 border-blue-200';
        case ControlStatus.INTERNAL_REVIEW:
        case 'INTERNAL_REVIEW':
            return 'bg-indigo-50 text-indigo-700 border-indigo-200';
        case ControlStatus.INTERNAL_APPROVED:
        case 'APPROVED':
        case 'INTERNAL_APPROVED':
            return 'bg-emerald-50 text-emerald-700 border-emerald-200';
        case ControlStatus.REJECTED:
        case 'REJECTED':
            return 'bg-red-50 text-red-700 border-red-200';
        case ControlStatus.EXTERNAL_REVIEW:
        case 'EXTERNAL_REVIEW':
            return 'bg-purple-50 text-purple-700 border-purple-200';
        case ControlStatus.EXTERNAL_ACCEPTED:
        case 'EXTERNAL_ACCEPTED':
            return 'bg-green-50 text-green-700 border-green-200';
        case ControlStatus.EXTERNAL_NC_RAISED:
        case 'EXTERNAL_NC_RAISED':
            return 'bg-orange-50 text-orange-700 border-orange-200';
        case ControlStatus.CLOSED:
        case 'CLOSED':
        case 'COMPLETED':
            return 'bg-gray-100 text-gray-800 border-gray-300';
        case 'PASSED':
            return 'bg-emerald-100 text-emerald-700';
        case 'FAILED':
            return 'bg-red-100 text-red-700';
        case 'RUNNING':
            return 'bg-blue-100 text-blue-700';
        default:
            return 'bg-gray-50 text-gray-500';
    }
}

export function formatStatusLabel(status: string) {
    return status.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, c => c.toUpperCase());
}

// ============================================
// DATE UTILITIES
// ============================================

export function formatDate(date: Date | string | null | undefined): string {
    if (!date) return '-';
    const d = typeof date === 'string' ? new Date(date) : date;
    return d.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

export function formatDateTime(date: Date | string | null | undefined): string {
    if (!date) return '-';
    const d = typeof date === 'string' ? new Date(date) : date;
    return d.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

export function formatRelativeTime(date: Date | string | null | undefined): string {
    if (!date) return '-';
    const d = typeof date === 'string' ? new Date(date) : date;
    const now = new Date();
    const diffMs = now.getTime() - d.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return formatDate(d);
}

export function isExpiringSoon(date: Date | string | null | undefined, daysThreshold = 30): boolean {
    if (!date) return false;
    const d = typeof date === 'string' ? new Date(date) : date;
    const now = new Date();
    const diffMs = d.getTime() - now.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    return diffDays >= 0 && diffDays <= daysThreshold;
}

// ============================================
// STRING UTILITIES
// ============================================

export function truncate(str: string, length: number): string {
    if (str.length <= length) return str;
    return str.slice(0, length) + '...';
}

export function capitalize(str: string): string {
    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
}

export function slugify(str: string): string {
    return str
        .toLowerCase()
        .replace(/[^\w\s-]/g, '')
        .replace(/[\s_-]+/g, '-')
        .replace(/^-+|-+$/g, '');
}

export function getInitials(name: string): string {
    return name
        .split(' ')
        .map(part => part.charAt(0).toUpperCase())
        .slice(0, 2)
        .join('');
}

// ============================================
// NUMBER UTILITIES
// ============================================

export function formatNumber(num: number): string {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num.toString();
}

export function formatPercentage(value: number, total: number): string {
    if (total === 0) return '0%';
    return Math.round((value / total) * 100) + '%';
}

export function formatBytes(bytes: number): string {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}

// ============================================
// ARRAY UTILITIES
// ============================================

export function groupBy<T>(array: T[], key: keyof T): Record<string, T[]> {
    return array.reduce((result, item) => {
        const groupKey = String(item[key]);
        if (!result[groupKey]) {
            result[groupKey] = [];
        }
        result[groupKey].push(item);
        return result;
    }, {} as Record<string, T[]>);
}

export function sortBy<T>(array: T[], key: keyof T, order: 'asc' | 'desc' = 'asc'): T[] {
    return [...array].sort((a, b) => {
        const aVal = a[key];
        const bVal = b[key];
        if (aVal < bVal) return order === 'asc' ? -1 : 1;
        if (aVal > bVal) return order === 'asc' ? 1 : -1;
        return 0;
    });
}

// ============================================
// DEBOUNCE & THROTTLE
// ============================================

export function debounce<T extends (...args: unknown[]) => unknown>(
    func: T,
    wait: number
): (...args: Parameters<T>) => void {
    let timeoutId: ReturnType<typeof setTimeout> | null = null;
    return (...args: Parameters<T>) => {
        if (timeoutId) clearTimeout(timeoutId);
        timeoutId = setTimeout(() => func(...args), wait);
    };
}

export function throttle<T extends (...args: unknown[]) => unknown>(
    func: T,
    limit: number
): (...args: Parameters<T>) => void {
    let inThrottle = false;
    return (...args: Parameters<T>) => {
        if (!inThrottle) {
            func(...args);
            inThrottle = true;
            setTimeout(() => (inThrottle = false), limit);
        }
    };
}

// ============================================
// CLASSNAME UTILITY
// ============================================

export function cn(...classes: (string | undefined | null | false)[]): string {
    return classes.filter(Boolean).join(' ');
}

// ============================================
// GENERATE ID
// ============================================

export function generateId(prefix = ''): string {
    const id = Math.random().toString(36).substring(2, 9);
    return prefix ? `${prefix}_${id}` : id;
}
