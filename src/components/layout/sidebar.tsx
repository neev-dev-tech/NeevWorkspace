"use client";
import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { SystemRole } from '@/types/domain';

// Icons using SVG paths
const Icons = {
    Dashboard: () => (
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect width="7" height="9" x="3" y="3" rx="1" /><rect width="7" height="5" x="14" y="3" rx="1" /><rect width="7" height="9" x="14" y="12" rx="1" /><rect width="7" height="5" x="3" y="16" rx="1" /></svg>
    ),
    Frameworks: () => (
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="3" rx="2" /><path d="M3 9h18" /><path d="M9 21V9" /></svg>
    ),
    Controls: () => (
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.09a2 2 0 0 1-1-1.74v-.47a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" /><circle cx="12" cy="12" r="3" /></svg>
    ),
    Evidence: () => (
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M4 22h14a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v4" /><path d="M14 2v4a2 2 0 0 0 2 2h4" /><path d="m3 15 2 2 4-4" /></svg>
    ),
    Policies: () => (
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" /><path d="M14 2v4a2 2 0 0 0 2 2h4" /><path d="M10 9H8" /><path d="M16 13H8" /><path d="M16 17H8" /></svg>
    ),
    Assets: () => (
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="14" x="2" y="3" rx="2" /><line x1="8" x2="16" y1="21" y2="21" /><line x1="12" x2="12" y1="17" y2="21" /></svg>
    ),
    Risk: () => (
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" /><path d="M12 9v4" /><path d="M12 17h.01" /></svg>
    ),
    Vendors: () => (
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg>
    ),
    Audits: () => (
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2v4a2 2 0 0 0 2 2h4" /><path d="M4 7V4a2 2 0 0 1 2-2h8l6 6v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-1" /><path d="m5 11-3 3 3 3" /><path d="m9 17 3-3-3-3" /></svg>
    ),
    Automations: () => (
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22v-5" /><path d="M9 8V2" /><path d="M15 8V2" /><path d="M18 8v5a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4V8Z" /><path d="M12 22a2 2 0 0 0 2-2v-1" /></svg>
    ),
    Reports: () => (
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" /><polyline points="14 2 14 8 20 8" /><path d="M12 18v-6" /><path d="M8 18v-1" /><path d="M16 18v-3" /></svg>
    ),
    Settings: () => (
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.09a2 2 0 0 1-1-1.74v-.47a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" /><circle cx="12" cy="12" r="3" /></svg>
    ),
    Exceptions: () => (
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" /><line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" /></svg>
    ),
    ChevronDown: () => (
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6" /></svg>
    ),
};

type SubMenuItem = {
    label: string;
    href: string;
};

type MenuItem = {
    label: string;
    href: string;
    icon: React.ComponentType;
    roles: SystemRole[];
    subItems?: SubMenuItem[];
    color?: string;
    bgColor?: string;
    separator?: boolean;
};

const MENU_ITEMS: MenuItem[] = [
    {
        label: 'Dashboard',
        href: '/dashboard',
        icon: Icons.Dashboard,
        roles: Object.values(SystemRole),
        color: 'text-blue-600',
        bgColor: 'bg-blue-50'
    },
    {
        label: 'Frameworks',
        href: '/frameworks',
        icon: Icons.Frameworks,
        roles: [SystemRole.ORG_ADMIN, SystemRole.CONTROL_OWNER, SystemRole.INTERNAL_AUDITOR, SystemRole.EXTERNAL_AUDITOR],
        color: 'text-indigo-600',
        bgColor: 'bg-indigo-50'
    },
    {
        label: 'Controls',
        href: '/controls',
        icon: Icons.Controls,
        roles: [SystemRole.ORG_ADMIN, SystemRole.CONTROL_OWNER, SystemRole.INTERNAL_AUDITOR, SystemRole.EXTERNAL_AUDITOR],
        color: 'text-emerald-600',
        bgColor: 'bg-emerald-50'
    },
    {
        label: 'Assets',
        href: '/assets',
        icon: Icons.Assets,
        roles: [SystemRole.ORG_ADMIN, SystemRole.CONTROL_OWNER],
        color: 'text-slate-600',
        bgColor: 'bg-slate-100'
    },
    {
        label: 'Evidence',
        href: '/evidence',
        icon: Icons.Evidence,
        roles: [SystemRole.ORG_ADMIN, SystemRole.CONTROL_OWNER, SystemRole.INTERNAL_AUDITOR, SystemRole.EXTERNAL_AUDITOR],
        color: 'text-cyan-600',
        bgColor: 'bg-cyan-50'
    },
    {
        label: 'Audits',
        href: '/audits',
        icon: Icons.Audits,
        roles: [SystemRole.ORG_ADMIN, SystemRole.INTERNAL_AUDITOR, SystemRole.EXTERNAL_AUDITOR],
        color: 'text-purple-600',
        bgColor: 'bg-purple-50'
    },
    {
        label: 'Policies',
        href: '/policies',
        icon: Icons.Policies,
        roles: [SystemRole.ORG_ADMIN, SystemRole.CONTROL_OWNER, SystemRole.INTERNAL_AUDITOR],
        color: 'text-violet-600',
        bgColor: 'bg-violet-50'
    },
    {
        label: 'Exceptions',
        href: '/exceptions',
        icon: Icons.Exceptions,
        roles: [SystemRole.ORG_ADMIN, SystemRole.CONTROL_OWNER, SystemRole.INTERNAL_AUDITOR],
        color: 'text-rose-600',
        bgColor: 'bg-rose-50'
    },
    {
        label: 'Automations',
        href: '/integrations',
        icon: Icons.Automations,
        roles: [SystemRole.ORG_ADMIN],
        color: 'text-teal-600',
        bgColor: 'bg-teal-50'
    },
    {
        label: 'Reports',
        href: '/reports',
        icon: Icons.Reports,
        roles: [SystemRole.ORG_ADMIN, SystemRole.INTERNAL_AUDITOR, SystemRole.EXTERNAL_AUDITOR],
        color: 'text-amber-600',
        bgColor: 'bg-amber-50'
    },
    {
        label: 'Admin',
        href: '/organization',
        icon: Icons.Settings,
        roles: [SystemRole.ORG_ADMIN],
        color: 'text-gray-600',
        bgColor: 'bg-gray-100',
        separator: true
    },
];

export function Sidebar() {
    const { user, logout } = useAuth();
    const pathname = usePathname();
    const [expandedItems, setExpandedItems] = useState<string[]>(['Compliance', 'Risk', 'Audits']);
    const [showUserMenu, setShowUserMenu] = useState(false);

    if (!user) return null;

    const handleLogout = () => {
        logout();
        setShowUserMenu(false);
        window.location.href = '/login';
    };

    const visibleItems = MENU_ITEMS.filter(item => item.roles.includes(user.role));

    const toggleExpand = (label: string) => {
        setExpandedItems(prev =>
            prev.includes(label)
                ? prev.filter(i => i !== label)
                : [...prev, label]
        );
    };

    const isItemActive = (item: MenuItem) => {
        if (pathname === item.href) return true;
        if (item.subItems?.some(sub => pathname.startsWith(sub.href))) return true;
        return false;
    };

    return (
        <aside className="w-60 bg-white text-slate-800 flex flex-col h-screen fixed left-0 top-0 border-r border-slate-100 z-50">
            {/* Header / Logo */}
            <div className="p-5 flex items-center gap-3 border-b border-slate-50">
                <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center shadow-sm">
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-white"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" /></svg>
                </div>
                <div>
                    <h1 className="text-base font-bold tracking-tight text-slate-900 leading-none">NeevGRC</h1>
                    <span className="text-[9px] text-slate-400 font-medium uppercase tracking-wider block mt-0.5">Automation</span>
                </div>
            </div>

            {/* Navigation */}
            <nav className="flex-1 overflow-y-auto py-3 px-3 space-y-0.5">
                {visibleItems.map((item, index) => {
                    const isActive = isItemActive(item);
                    const isExpanded = expandedItems.includes(item.label);
                    const hasSubItems = item.subItems && item.subItems.length > 0;
                    const prevItem = index > 0 ? visibleItems[index - 1] : null;
                    const showSeparator = prevItem?.separator;

                    return (
                        <div key={item.label}>
                            {showSeparator && <div className="my-2 border-t border-slate-100" />}
                            {hasSubItems ? (
                                <button
                                    onClick={() => toggleExpand(item.label)}
                                    className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 group ${isActive
                                        ? 'bg-slate-900 text-white'
                                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                                        }`}
                                >
                                    <div className="flex items-center gap-2.5">
                                        <div className={`p-1.5 rounded-md ${isActive ? 'bg-white/10 text-white' : (item.bgColor + ' ' + (item.color || 'text-slate-400'))}`}>
                                            <item.icon />
                                        </div>
                                        {item.label}
                                    </div>
                                    <span className={`transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`}>
                                        <Icons.ChevronDown />
                                    </span>
                                </button>
                            ) : (
                                <Link
                                    href={item.href}
                                    className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 group ${isActive
                                        ? 'bg-slate-900 text-white'
                                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                                        }`}
                                >
                                    <div className={`p-1.5 rounded-md ${isActive ? 'bg-white/10 text-white' : (item.bgColor + ' ' + (item.color || 'text-slate-400'))}`}>
                                        <item.icon />
                                    </div>
                                    {item.label}
                                </Link>
                            )}

                            {/* Sub Items */}
                            {hasSubItems && isExpanded && (
                                <div className="ml-6 mt-1 space-y-0.5 border-l border-slate-100 pl-3">
                                    {item.subItems!.map((sub) => {
                                        const isSubActive = pathname.startsWith(sub.href);
                                        return (
                                            <Link
                                                key={sub.href}
                                                href={sub.href}
                                                className={`block px-3 py-1.5 rounded-md text-sm transition-colors ${isSubActive
                                                    ? 'text-indigo-600 font-medium bg-indigo-50'
                                                    : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
                                                    }`}
                                            >
                                                {sub.label}
                                            </Link>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    );
                })}
            </nav>

            {/* Footer / User */}
            <div className="p-3 border-t border-slate-100 bg-white relative">
                <div
                    data-testid="user-menu-trigger"
                    onClick={() => setShowUserMenu(!showUserMenu)}
                    className="flex items-center gap-2.5 p-2 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer group"
                >
                    <div className="h-8 w-8 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center text-xs font-bold ring-2 ring-white shadow-sm">
                        {user.fullName.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold truncate text-slate-800">{user.fullName}</p>
                        <p className="text-[10px] text-slate-400 truncate capitalize">
                            {user.role.replace('_', ' ').toLowerCase()}
                        </p>
                    </div>
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className={`text-slate-400 transition-transform ${showUserMenu ? 'rotate-90' : ''}`}
                    >
                        <path d="m9 18 6-6-6-6" />
                    </svg>
                </div>

                {/* User Dropdown Menu */}
                {showUserMenu && (
                    <div className="absolute bottom-full left-3 right-3 mb-1 bg-white rounded-lg shadow-lg border border-slate-200 py-1 z-50">
                        <Link
                            href="/organization"
                            className="flex items-center gap-2 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
                            onClick={() => setShowUserMenu(false)}
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
                                <circle cx="12" cy="7" r="4" />
                            </svg>
                            Profile Settings
                        </Link>
                        <div className="border-t border-slate-100 my-1" />
                        <button
                            onClick={handleLogout}
                            className="flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 w-full text-left"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                                <polyline points="16 17 21 12 16 7" />
                                <line x1="21" x2="9" y1="12" y2="12" />
                            </svg>
                            Sign Out
                        </button>
                    </div>
                )}
            </div>
        </aside>
    );
}
