'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { getControls } from '@/actions/controls';
import { createFramework, getFrameworks } from '@/actions/frameworks';
import { SystemRole } from '@/types/domain';
import { useToast } from '@/components/ui/toast';

interface Framework {
    id: string;
    name: string;
    shortName: string;
    description: string;
    controlCount: number;
    progress: number;
    status: 'active' | 'inactive';
    icon: string;
    isCustom?: boolean;
}

interface LibraryFramework {
    id: string;
    name: string;
    description: string;
    category: string;
    controlCount: number;
    icon: string;
}

// Metadata for standard frameworks (icons and official descriptions)
const frameworkMetadata: Record<string, { shortName: string; icon: string; description: string }> = {
    'SOC 2': { shortName: 'AICPA SOC 2', icon: 'SOC', description: 'Service Organization Control 2' },
    'ISO 27001': { shortName: 'ISO 27001', icon: 'ISO', description: 'Information Security Management System' },
    'GDPR': { shortName: 'GDPR', icon: 'GDPR', description: 'General Data Protection Regulation' },
    'PCI DSS': { shortName: 'PCI DSS', icon: 'PCI', description: 'Payment Card Industry Data Security Standard' },
    'HIPAA': { shortName: 'HIPAA', icon: 'HIP', description: 'Health Insurance Portability and Accountability Act' },
    'NIST AI RMF': { shortName: 'NIST AI RMF', icon: 'NIST', description: 'AI Risk Management Framework' },
    'NIST CSF': { shortName: 'NIST CSF', icon: 'NIST', description: 'Cybersecurity Framework' },
};

// Comprehensive library of available frameworks
const frameworkLibrary: LibraryFramework[] = [
    // Security & Privacy
    { id: 'soc2-lib', name: 'SOC 2', description: 'Service Organization Control 2 - Trust Services Criteria', category: 'Security', controlCount: 87, icon: 'SOC' },
    { id: 'soc1', name: 'SOC 1', description: 'Internal Controls over Financial Reporting', category: 'Security', controlCount: 45, icon: 'SOC' },
    { id: 'iso27001-lib', name: 'ISO 27001', description: 'Information Security Management System', category: 'Security', controlCount: 114, icon: 'ISO' },
    { id: 'iso27017', name: 'ISO 27017', description: 'Cloud Security Controls', category: 'Security', controlCount: 37, icon: 'ISO' },
    { id: 'iso27018', name: 'ISO 27018', description: 'Protection of PII in Public Clouds', category: 'Privacy', controlCount: 25, icon: 'ISO' },
    { id: 'iso27701', name: 'ISO 27701', description: 'Privacy Information Management System', category: 'Privacy', controlCount: 49, icon: 'ISO' },
    { id: 'nist-csf', name: 'NIST CSF', description: 'Cybersecurity Framework', category: 'Security', controlCount: 108, icon: 'NIST' },
    { id: 'nist-800-53', name: 'NIST 800-53', description: 'Security and Privacy Controls', category: 'Security', controlCount: 325, icon: 'NIST' },
    { id: 'nist-800-171', name: 'NIST 800-171', description: 'Protecting CUI in Nonfederal Systems', category: 'Security', controlCount: 110, icon: 'NIST' },
    { id: 'cis-controls', name: 'CIS Controls v8', description: 'Center for Internet Security Controls', category: 'Security', controlCount: 153, icon: 'CIS' },

    // Privacy & Data Protection
    { id: 'gdpr-lib', name: 'GDPR', description: 'EU General Data Protection Regulation', category: 'Privacy', controlCount: 52, icon: 'GDPR' },
    { id: 'ccpa', name: 'CCPA/CPRA', description: 'California Consumer Privacy Act', category: 'Privacy', controlCount: 28, icon: 'CCPA' },
    { id: 'lgpd', name: 'LGPD', description: 'Brazil General Data Protection Law', category: 'Privacy', controlCount: 35, icon: 'LGPD' },
    { id: 'pdpa', name: 'PDPA', description: 'Singapore Personal Data Protection Act', category: 'Privacy', controlCount: 32, icon: 'PDPA' },
    { id: 'pipeda', name: 'PIPEDA', description: 'Canada Personal Information Protection', category: 'Privacy', controlCount: 24, icon: 'PIPE' },
    { id: 'appi', name: 'APPI', description: 'Japan Act on Protection of Personal Information', category: 'Privacy', controlCount: 28, icon: 'APPI' },

    // Healthcare
    { id: 'hipaa-lib', name: 'HIPAA', description: 'Health Insurance Portability and Accountability Act', category: 'Healthcare', controlCount: 45, icon: 'HIP' },
    { id: 'hitrust', name: 'HITRUST CSF', description: 'Health Information Trust Alliance', category: 'Healthcare', controlCount: 156, icon: 'HIT' },
    { id: 'hitech', name: 'HITECH', description: 'Health IT for Economic and Clinical Health', category: 'Healthcare', controlCount: 38, icon: 'TECH' },

    // Financial Services
    { id: 'pci-lib', name: 'PCI DSS', description: 'Payment Card Industry Data Security Standard', category: 'Financial', controlCount: 78, icon: 'PCI' },
    { id: 'sox', name: 'SOX', description: 'Sarbanes-Oxley Act', category: 'Financial', controlCount: 42, icon: 'SOX' },
    { id: 'glba', name: 'GLBA', description: 'Gramm-Leach-Bliley Act', category: 'Financial', controlCount: 31, icon: 'GLBA' },
    { id: 'ffiec', name: 'FFIEC', description: 'Federal Financial Institutions Examination Council', category: 'Financial', controlCount: 89, icon: 'FFIE' },
    { id: 'basel', name: 'Basel III', description: 'Banking Supervision Framework', category: 'Financial', controlCount: 54, icon: 'BASE' },

    // Government & Defense
    { id: 'fedramp', name: 'FedRAMP', description: 'Federal Risk and Authorization Management', category: 'Government', controlCount: 325, icon: 'FED' },
    { id: 'fisma', name: 'FISMA', description: 'Federal Information Security Management Act', category: 'Government', controlCount: 156, icon: 'FISM' },
    { id: 'cmmc', name: 'CMMC 2.0', description: 'Cybersecurity Maturity Model Certification', category: 'Government', controlCount: 171, icon: 'CMMC' },
    { id: 'itar', name: 'ITAR', description: 'International Traffic in Arms Regulations', category: 'Government', controlCount: 45, icon: 'ITAR' },
    { id: 'dfars', name: 'DFARS', description: 'Defense Federal Acquisition Regulation', category: 'Government', controlCount: 110, icon: 'DFAR' },

    // Industry Specific
    { id: 'nerc-cip', name: 'NERC CIP', description: 'North American Electric Reliability Corporation', category: 'Energy', controlCount: 98, icon: 'NERC' },
    { id: 'tisax', name: 'TISAX', description: 'Trusted Information Security Assessment Exchange', category: 'Automotive', controlCount: 67, icon: 'TISA' },
    { id: 'swift', name: 'SWIFT CSP', description: 'Customer Security Programme', category: 'Financial', controlCount: 32, icon: 'SWFT' },

    // Cloud & Technology
    { id: 'csa-star', name: 'CSA STAR', description: 'Cloud Security Alliance Security Trust', category: 'Cloud', controlCount: 197, icon: 'CSA' },
    { id: 'aws-waf', name: 'AWS Well-Architected', description: 'AWS Best Practices Framework', category: 'Cloud', controlCount: 68, icon: 'AWS' },
    { id: 'azure-bench', name: 'Azure Security Benchmark', description: 'Microsoft Azure Security Controls', category: 'Cloud', controlCount: 89, icon: 'AZUR' },
    { id: 'gcp-foundation', name: 'GCP Security Foundations', description: 'Google Cloud Platform Security', category: 'Cloud', controlCount: 72, icon: 'GCP' },

    // Risk & Governance
    { id: 'cobit', name: 'COBIT 2019', description: 'Control Objectives for IT', category: 'Governance', controlCount: 40, icon: 'COBI' },
    { id: 'iso31000', name: 'ISO 31000', description: 'Risk Management Guidelines', category: 'Governance', controlCount: 28, icon: 'ISO' },
    { id: 'coso', name: 'COSO ERM', description: 'Enterprise Risk Management Framework', category: 'Governance', controlCount: 23, icon: 'COSO' },
    { id: 'itil', name: 'ITIL 4', description: 'IT Service Management', category: 'Governance', controlCount: 34, icon: 'ITIL' },

    // AI & Emerging Tech
    { id: 'nist-ai', name: 'NIST AI RMF', description: 'AI Risk Management Framework', category: 'AI & ML', controlCount: 34, icon: 'NIST' },
    { id: 'eu-ai-act', name: 'EU AI Act', description: 'European Union AI Regulation', category: 'AI & ML', controlCount: 48, icon: 'EUAI' },
    { id: 'iso42001', name: 'ISO 42001', description: 'AI Management System', category: 'AI & ML', controlCount: 56, icon: 'ISO' },

    // Supply Chain & Third Party
    { id: 'iso28000', name: 'ISO 28000', description: 'Supply Chain Security Management', category: 'Supply Chain', controlCount: 38, icon: 'ISO' },
    { id: 'ctpat', name: 'C-TPAT', description: 'Customs-Trade Partnership Against Terrorism', category: 'Supply Chain', controlCount: 29, icon: 'CTPA' },

    // Quality & Operations
    { id: 'iso9001', name: 'ISO 9001', description: 'Quality Management System', category: 'Quality', controlCount: 51, icon: 'ISO' },
    { id: 'iso22301', name: 'ISO 22301', description: 'Business Continuity Management', category: 'Resilience', controlCount: 34, icon: 'ISO' },
    { id: 'iso20000', name: 'ISO 20000', description: 'IT Service Management', category: 'Operations', controlCount: 42, icon: 'ISO' },
];

// Get unique categories
const categories = [...new Set(frameworkLibrary.map(f => f.category))];

interface ControlMapping {
    frameworkControl: {
        framework: {
            name: string;
        }
    }
}

interface DBControl {
    id: string;
    controlId?: string; // Some parts use controlId, some use controlCode
    controlCode: string;
    title: string;
    description: string | null;
    status: string;
    frameworkIds?: string[]; // Legacy field
    frameworkMappings?: ControlMapping[];
    owner?: {
        fullName: string | null;
    } | null;
}

export default function FrameworksPage() {
    const router = useRouter();
    const { user } = useAuth();
    const { showToast } = useToast();
    const [controls, setControls] = useState<DBControl[]>([]);
    const [customFrameworks, setCustomFrameworks] = useState<Framework[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedFramework, setSelectedFramework] = useState<string | null>(null);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isLibraryOpen, setIsLibraryOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [librarySearch, setLibrarySearch] = useState('');
    const [libraryCategory, setLibraryCategory] = useState<string>('All');
    const [addingFramework, setAddingFramework] = useState<string | null>(null);

    // Form State
    const [formData, setFormData] = useState({
        name: '',
        description: '',
    });

    const fetchCustomFrameworks = useCallback(async () => {
        if (user?.organizationId) {
            const dbFrameworks = await getFrameworks(user.organizationId);
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const mapped: Framework[] = dbFrameworks.map((f: any) => ({
                id: f.id,
                name: f.name,
                shortName: f.name.substring(0, 10),
                description: f.description || '',
                controlCount: 0,
                progress: 0,
                status: 'active',
                icon: 'CUST',
                isCustom: true,
            }));
            setCustomFrameworks(mapped);
        }
    }, [user?.organizationId]);

    useEffect(() => {
        async function fetchData() {
            if (user?.organizationId) {
                const data = await getControls(user.organizationId);
                setControls(data);
                await fetchCustomFrameworks();
            }
            setLoading(false);
        }
        fetchData();
    }, [user?.organizationId, fetchCustomFrameworks]);

    const handleCreateFramework = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user?.organizationId) return;

        setIsSubmitting(true);
        try {
            const result = await createFramework(user.organizationId, formData);
            if (result.success) {
                showToast('success', 'Framework created successfully');
                setIsAddModalOpen(false);
                setFormData({ name: '', description: '' });
                fetchCustomFrameworks();
            } else {
                showToast('error', 'Failed to create framework', result.error);
            }
        } catch {
            showToast('error', 'An error occurred');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleAddFromLibrary = async (fw: LibraryFramework) => {
        if (!user?.organizationId) return;

        setAddingFramework(fw.id);
        try {
            const result = await createFramework(user.organizationId, {
                name: fw.name,
                description: fw.description,
            });
            if (result.success) {
                showToast('success', `${fw.name} added to your frameworks`);
                fetchCustomFrameworks();
            } else {
                showToast('error', 'Failed to add framework', result.error);
            }
        } catch {
            showToast('error', 'An error occurred');
        } finally {
            setAddingFramework(null);
        }
    };



    const getCategoryColor = (category: string) => {
        const colors: Record<string, string> = {
            'Security': 'bg-blue-100 text-blue-700',
            'Privacy': 'bg-purple-100 text-purple-700',
            'Healthcare': 'bg-rose-100 text-rose-700',
            'Financial': 'bg-emerald-100 text-emerald-700',
            'Government': 'bg-slate-100 text-slate-700',
            'Cloud': 'bg-cyan-100 text-cyan-700',
            'Governance': 'bg-amber-100 text-amber-700',
            'AI & ML': 'bg-indigo-100 text-indigo-700',
            'Supply Chain': 'bg-orange-100 text-orange-700',
            'Quality': 'bg-teal-100 text-teal-700',
            'Resilience': 'bg-pink-100 text-pink-700',
            'Operations': 'bg-gray-100 text-gray-700',
            'Energy': 'bg-yellow-100 text-yellow-700',
            'Automotive': 'bg-red-100 text-red-700',
        };
        return colors[category] || 'bg-gray-100 text-gray-700';
    };

    // Filter library frameworks
    const filteredLibrary = frameworkLibrary.filter(fw => {
        const matchesSearch = fw.name.toLowerCase().includes(librarySearch.toLowerCase()) ||
            fw.description.toLowerCase().includes(librarySearch.toLowerCase());
        const matchesCategory = libraryCategory === 'All' || fw.category === libraryCategory;
        return matchesSearch && matchesCategory;
    });

    // Merge DB frameworks with standard metadata
    const allFrameworks = customFrameworks.map(fw => {
        const metadata = frameworkMetadata[fw.name];
        // Find controls for this framework using relational mappings
        const fwControls = controls.filter(c =>
            c.frameworkMappings?.some((m: ControlMapping) => m.frameworkControl?.framework?.name === fw.name)
        );
        const total = fwControls.length;
        const completed = fwControls.filter(c => c.status === 'COMPLIANT' || c.status === 'IMPLEMENTED').length;
        const progress = total > 0 ? Math.round((completed / total) * 100) : 0;

        return {
            ...fw,
            shortName: metadata?.shortName || fw.name,
            icon: metadata?.icon || 'CUST',
            description: metadata?.description || fw.description,
            isCustom: !metadata,
            controlCount: total,
            progress
        };
    });

    if (loading) return (
        <div className="flex items-center justify-center min-h-[400px]">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
        </div>
    );

    return (
        <div className="space-y-6 max-w-[1400px] mx-auto relative">
            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Frameworks</h1>
                    <p className="text-slate-500 mt-1">Manage compliance frameworks and track readiness</p>
                </div>
                {user?.role === SystemRole.ORG_ADMIN && (
                    <div className="flex gap-3">
                        <button
                            onClick={() => setIsAddModalOpen(true)}
                            className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg transition-colors shadow-sm"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14" /><path d="M12 5v14" /></svg>
                            Add Framework
                        </button>
                    </div>
                )}
            </div>

            {/* Two Column Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Frameworks Grid */}
                <div className="lg:col-span-2 space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {allFrameworks.map(fw => (
                            <div
                                key={fw.id}
                                onClick={() => router.push(`/frameworks/${fw.id}`)}
                                className={`bg-white p-5 rounded-xl border shadow-sm cursor-pointer transition-all hover:shadow-md hover:border-indigo-300 ${selectedFramework === fw.id ? 'border-indigo-500 ring-2 ring-indigo-100' : 'border-slate-100'
                                    }`}
                            >
                                <div className="flex items-start gap-4">
                                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-bold text-sm border 
                                        ${fw.isCustom ? 'bg-orange-50 text-orange-600 border-orange-100' : 'bg-indigo-50 text-indigo-600 border-indigo-100'}`}>
                                        {fw.icon}
                                    </div>
                                    <div className="flex-1">
                                        <div className="flex items-center gap-2">
                                            <h3 className="text-base font-bold text-slate-900">{fw.name}</h3>
                                            {fw.isCustom && <span className="text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded font-medium">Custom</span>}
                                        </div>
                                        <p className="text-xs text-slate-500 mt-0.5">{fw.description}</p>
                                    </div>
                                </div>
                                <div className="mt-4">
                                    <div className="flex items-center justify-between mb-2">
                                        <span className="text-xs text-slate-500">{fw.controlCount} Controls</span>
                                        <span className="text-xs font-semibold text-slate-700">{fw.progress}% Ready</span>
                                    </div>
                                    <progress
                                        className={`w-full h-2 rounded-full appearance-none [&::-webkit-progress-bar]:rounded-full [&::-webkit-progress-value]:rounded-full [&::-webkit-progress-bar]:bg-slate-100 [&::-moz-progress-bar]:rounded-full
                                            [&::-webkit-progress-value]:transition-all
                                            ${fw.progress >= 90 ? '[&::-webkit-progress-value]:bg-emerald-500' : ''}
                                            ${fw.progress >= 50 && fw.progress < 90 ? '[&::-webkit-progress-value]:bg-indigo-500' : ''}
                                            ${fw.progress < 50 ? '[&::-webkit-progress-value]:bg-amber-500' : ''}`}
                                        value={fw.progress}
                                        max="100"
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Right Sidebar */}
                <div className="space-y-4">
                    <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm">
                        <div className="flex items-center gap-3 mb-3">
                            <div className="w-10 h-10 bg-slate-100 rounded-lg flex items-center justify-center">
                                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-slate-600"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /><path d="m9 12 2 2 4-4" /></svg>
                            </div>
                            <div>
                                <h3 className="text-base font-bold text-slate-900">Custom Frameworks</h3>
                                <p className="text-xs text-slate-500">Build compliance your way.</p>
                            </div>
                        </div>
                        <button
                            onClick={() => setIsAddModalOpen(true)}
                            className="w-full mt-4 px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-sm font-medium rounded-lg transition-colors">
                            Create Custom
                        </button>
                    </div>

                    <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm">
                        <div className="flex items-center gap-3 mb-3">
                            <div className="w-10 h-10 bg-indigo-50 rounded-lg flex items-center justify-center">
                                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-indigo-600"><rect width="14" height="14" x="8" y="8" rx="2" ry="2" /><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" /></svg>
                            </div>
                            <div>
                                <h3 className="text-base font-bold text-slate-900">All Frameworks</h3>
                                <p className="text-xs text-slate-500">{frameworkLibrary.length}+ frameworks, right out of the box</p>
                            </div>
                        </div>
                        <button
                            onClick={() => setIsLibraryOpen(true)}
                            className="w-full mt-4 px-4 py-2.5 border border-indigo-500 text-indigo-600 text-sm font-medium rounded-lg hover:bg-indigo-50 transition-colors">
                            Browse Library
                        </button>
                    </div>

                    {/* Features List */}
                    <div className="bg-indigo-50 p-5 rounded-xl border border-indigo-100">
                        <h4 className="text-sm font-semibold text-indigo-900 mb-3">Included Features</h4>
                        <ul className="space-y-2 text-xs text-indigo-700">
                            <li className="flex items-center gap-2">
                                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5" /></svg>
                                Predefined risks
                            </li>
                            <li className="flex items-center gap-2">
                                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5" /></svg>
                                Customizable vendor questionnaires
                            </li>
                        </ul>
                    </div>
                </div>
            </div>

            {/* Controls Table */}
            {selectedFramework && (
                <div className="bg-white rounded-xl border border-slate-100 overflow-hidden mt-6">
                    <div className="p-4 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
                        <h3 className="text-base font-bold text-slate-900">
                            {allFrameworks.find(f => f.id === selectedFramework)?.name} Controls
                        </h3>
                        <button onClick={() => setSelectedFramework(null)} className="text-sm text-slate-500 hover:text-slate-700">Close</button>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Control ID</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Title</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Description</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Owner</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {controls
                                    .filter(c => {
                                        const fwName = allFrameworks.find(f => f.id === selectedFramework)?.name;
                                        return fwName && c.frameworkMappings?.some((m: ControlMapping) => m.frameworkControl?.framework?.name === fwName);
                                    })
                                    .map((control) => (
                                        <tr key={control.id} className="hover:bg-slate-50">
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-indigo-600 font-mono">
                                                {control.controlId}
                                            </td>
                                            <td className="px-6 py-4 text-sm text-gray-900 font-medium">
                                                {control.title}
                                            </td>
                                            <td className="px-6 py-4 text-sm text-gray-500 max-w-md">
                                                <div className="line-clamp-2" title={control.description || undefined}>{control.description}</div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className={`px-2 py-1 text-xs font-semibold rounded-full
                                                    ${control.status === 'COMPLIANT' ? 'bg-green-100 text-green-700' :
                                                        control.status === 'AT_RISK' ? 'bg-amber-100 text-amber-700' :
                                                            'bg-slate-100 text-slate-700'}`}>
                                                    {control.status?.replace('_', ' ') || 'DRAFT'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                {control.owner?.fullName || 'Unassigned'}
                                            </td>
                                        </tr>
                                    ))}
                                {controls.filter(c => {
                                    const fwName = allFrameworks.find(f => f.id === selectedFramework)?.name;
                                    return fwName && c.frameworkIds?.includes(fwName);
                                }).length === 0 && (
                                        <tr>
                                            <td colSpan={5} className="px-6 py-12 text-center text-gray-500">
                                                No controls found for this framework.
                                            </td>
                                        </tr>
                                    )}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Add Framework Modal */}
            {isAddModalOpen && (
                <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-[100] p-4">
                    <div role="dialog" aria-modal="true" className="bg-white rounded-xl shadow-xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                            <h2 className="text-lg font-bold text-slate-900">Create Custom Framework</h2>
                            <button
                                onClick={() => setIsAddModalOpen(false)}
                                aria-label="Close"
                                className="text-slate-400 hover:text-slate-600 transition-colors"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
                            </button>
                        </div>

                        <form onSubmit={handleCreateFramework} className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">
                                    Framework Name <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    placeholder="e.g. Internal Security Policy 2024"
                                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">
                                    Description
                                </label>
                                <textarea
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    placeholder="Brief description of this framework..."
                                    rows={3}
                                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all resize-none"
                                />
                            </div>

                            <div className="pt-2 flex justify-end gap-3">
                                <button
                                    type="button"
                                    onClick={() => setIsAddModalOpen(false)}
                                    className="px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 border border-slate-200 rounded-lg transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors disabled:opacity-50 flex items-center gap-2"
                                >
                                    {isSubmitting ? (
                                        <>
                                            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                            Creating...
                                        </>
                                    ) : (
                                        'Create Framework'
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Framework Library Modal */}
            {isLibraryOpen && (
                <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-[100] p-4">
                    <div className="bg-white rounded-xl shadow-xl w-full max-w-4xl max-h-[85vh] overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-gradient-to-r from-indigo-50 to-purple-50">
                            <div>
                                <h2 className="text-lg font-bold text-slate-900">Framework Library</h2>
                                <p className="text-xs text-slate-500 mt-0.5">{frameworkLibrary.length}+ compliance frameworks available</p>
                            </div>
                            <button
                                onClick={() => setIsLibraryOpen(false)}
                                aria-label="Close Library"
                                className="text-slate-400 hover:text-slate-600 transition-colors"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
                            </button>
                        </div>

                        {/* Search and Filter */}
                        <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50">
                            <div className="flex gap-3">
                                <div className="flex-1 relative">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"><circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" /></svg>
                                    <input
                                        type="text"
                                        placeholder="Search frameworks..."
                                        value={librarySearch}
                                        onChange={(e) => setLibrarySearch(e.target.value)}
                                        className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                                    />
                                </div>
                                <select
                                    aria-label="Filter by Category"
                                    value={libraryCategory}
                                    onChange={(e) => setLibraryCategory(e.target.value)}
                                    className="px-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-white"
                                >
                                    <option value="All">All Categories</option>
                                    {categories.map(cat => (
                                        <option key={cat} value={cat}>{cat}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        {/* Framework List */}
                        <div className="overflow-y-auto max-h-[calc(85vh-180px)] p-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {filteredLibrary.map(fw => {
                                    const isAdded = customFrameworks.some(cf => cf.name === fw.name);
                                    const isAdding = addingFramework === fw.id;

                                    return (
                                        <div
                                            key={fw.id}
                                            className="border border-slate-200 rounded-xl p-4 hover:border-indigo-300 hover:shadow-sm transition-all bg-white"
                                        >
                                            <div className="flex items-start gap-3">
                                                <div className="w-10 h-10 rounded-lg bg-indigo-50 flex items-center justify-center text-xs font-bold text-indigo-600 shrink-0">
                                                    {fw.icon}
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-center gap-2">
                                                        <h4 className="text-sm font-semibold text-slate-900 truncate">{fw.name}</h4>
                                                        <span className={`text-[10px] px-1.5 py-0.5 rounded font-medium shrink-0 ${getCategoryColor(fw.category)}`}>
                                                            {fw.category}
                                                        </span>
                                                    </div>
                                                    <p className="text-xs text-slate-500 mt-0.5 line-clamp-2">{fw.description}</p>
                                                    <p className="text-[10px] text-slate-400 mt-1">{fw.controlCount} controls</p>
                                                </div>
                                                <button
                                                    onClick={() => !isAdded && !isAdding && handleAddFromLibrary(fw)}
                                                    disabled={isAdded || isAdding}
                                                    className={`shrink-0 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors flex items-center gap-1 ${isAdded
                                                        ? 'bg-emerald-50 text-emerald-600 cursor-default'
                                                        : isAdding
                                                            ? 'bg-slate-100 text-slate-400'
                                                            : 'bg-indigo-600 text-white hover:bg-indigo-700'
                                                        }`}
                                                >
                                                    {isAdded ? (
                                                        <>
                                                            <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5" /></svg>
                                                            Added
                                                        </>
                                                    ) : isAdding ? (
                                                        <>
                                                            <div className="w-3 h-3 border-2 border-slate-300 border-t-slate-500 rounded-full animate-spin"></div>
                                                            Adding...
                                                        </>
                                                    ) : (
                                                        <>
                                                            <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14" /><path d="M12 5v14" /></svg>
                                                            Add
                                                        </>
                                                    )}
                                                </button>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>

                            {filteredLibrary.length === 0 && (
                                <div className="text-center py-12 text-slate-400">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" className="mx-auto mb-3 opacity-50"><circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" /></svg>
                                    <p className="text-sm">No frameworks found matching your search.</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
