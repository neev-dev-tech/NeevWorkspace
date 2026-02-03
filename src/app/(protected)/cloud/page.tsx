'use client';

import { useState } from 'react';
import { useToast } from '@/components/ui/toast';

interface CloudAccount {
    id: string;
    name: string;
    provider: 'AWS' | 'Azure' | 'GCP';
    accountId: string;
    status: 'connected' | 'disconnected' | 'error';
    resourceCount: number;
    lastSync: string;
}

interface CloudResource {
    id: string;
    name: string;
    type: string;
    provider: 'AWS' | 'Azure' | 'GCP';
    region: string;
    status: 'compliant' | 'non_compliant' | 'unknown';
    lastScanned: string;
    findings: number;
    accountId: string;
}

const mockAccounts: CloudAccount[] = [
    { id: 'acc-1', name: 'Production AWS', provider: 'AWS', accountId: '123456789012', status: 'connected', resourceCount: 3, lastSync: '2 hours ago' },
    { id: 'acc-2', name: 'Azure Enterprise', provider: 'Azure', accountId: 'sub-abc123', status: 'connected', resourceCount: 1, lastSync: '4 hours ago' },
    { id: 'acc-3', name: 'GCP Main Project', provider: 'GCP', accountId: 'my-project-123', status: 'connected', resourceCount: 1, lastSync: 'Never' },
];

const mockResources: CloudResource[] = [
    { id: '1', name: 'prod-database-rds', type: 'RDS Instance', provider: 'AWS', region: 'us-east-1', status: 'compliant', lastScanned: '2 hours ago', findings: 0, accountId: 'acc-1' },
    { id: '2', name: 'user-uploads-bucket', type: 'S3 Bucket', provider: 'AWS', region: 'us-east-1', status: 'non_compliant', lastScanned: '2 hours ago', findings: 3, accountId: 'acc-1' },
    { id: '3', name: 'api-gateway-prod', type: 'API Gateway', provider: 'AWS', region: 'us-west-2', status: 'compliant', lastScanned: '3 hours ago', findings: 0, accountId: 'acc-1' },
    { id: '4', name: 'vm-production-01', type: 'Virtual Machine', provider: 'Azure', region: 'eastus', status: 'compliant', lastScanned: '4 hours ago', findings: 1, accountId: 'acc-2' },
    { id: '5', name: 'gke-cluster-main', type: 'GKE Cluster', provider: 'GCP', region: 'us-central1', status: 'unknown', lastScanned: 'Never', findings: 0, accountId: 'acc-3' },
];

const AWS_REGIONS = [
    'us-east-1', 'us-east-2', 'us-west-1', 'us-west-2',
    'eu-west-1', 'eu-west-2', 'eu-central-1',
    'ap-south-1', 'ap-southeast-1', 'ap-northeast-1'
];

const AZURE_REGIONS = [
    'eastus', 'eastus2', 'westus', 'westus2',
    'centralus', 'northeurope', 'westeurope',
    'southeastasia', 'eastasia', 'centralindia'
];

const GCP_REGIONS = [
    'us-central1', 'us-east1', 'us-west1',
    'europe-west1', 'europe-west2',
    'asia-south1', 'asia-east1', 'asia-northeast1'
];

export default function CloudPage() {
    const { showToast } = useToast();
    const [accounts, setAccounts] = useState<CloudAccount[]>(mockAccounts);
    const [resources, setResources] = useState<CloudResource[]>(mockResources);
    const [filter, setFilter] = useState<'all' | 'AWS' | 'Azure' | 'GCP'>('all');
    const [activeTab, setActiveTab] = useState<'resources' | 'accounts'>('resources');
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isScanning, setIsScanning] = useState(false);

    // Add Cloud Account Form
    const [newAccount, setNewAccount] = useState({
        name: '',
        provider: 'AWS' as 'AWS' | 'Azure' | 'GCP',
        accountId: '',
        accessKeyId: '',
        secretAccessKey: '',
        region: 'us-east-1',
        // Azure specific
        tenantId: '',
        clientId: '',
        clientSecret: '',
        subscriptionId: '',
        // GCP specific
        projectId: '',
        serviceAccountJson: '',
    });

    const filteredResources = resources.filter(r => filter === 'all' || r.provider === filter);
    const filteredAccounts = accounts.filter(a => filter === 'all' || a.provider === filter);

    const stats = {
        total: resources.length,
        compliant: resources.filter(r => r.status === 'compliant').length,
        nonCompliant: resources.filter(r => r.status === 'non_compliant').length,
        findings: resources.reduce((sum, r) => sum + r.findings, 0),
        accounts: accounts.length,
    };

    const getProviderBadge = (provider: string) => {
        switch (provider) {
            case 'AWS': return 'bg-orange-100 text-orange-700';
            case 'Azure': return 'bg-blue-100 text-blue-700';
            case 'GCP': return 'bg-emerald-100 text-emerald-700';
            default: return 'bg-slate-100 text-slate-600';
        }
    };

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'compliant': return 'bg-emerald-100 text-emerald-700';
            case 'non_compliant': return 'bg-red-100 text-red-700';
            case 'connected': return 'bg-emerald-100 text-emerald-700';
            case 'disconnected': return 'bg-slate-100 text-slate-600';
            case 'error': return 'bg-red-100 text-red-700';
            case 'unknown': return 'bg-slate-100 text-slate-600';
            default: return 'bg-slate-100 text-slate-600';
        }
    };

    const getProviderIcon = (provider: string) => {
        switch (provider) {
            case 'AWS':
                return <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor"><path d="M6.763 10.036c0 .296.032.535.088.71.064.176.144.368.256.576.04.063.056.127.056.183 0 .08-.048.16-.152.24l-.503.335a.383.383 0 0 1-.208.072c-.08 0-.16-.04-.239-.112a2.47 2.47 0 0 1-.287-.375 6.18 6.18 0 0 1-.248-.471c-.622.734-1.405 1.101-2.347 1.101-.67 0-1.205-.191-1.596-.574-.391-.384-.59-.894-.59-1.533 0-.678.239-1.23.726-1.644.487-.415 1.133-.623 1.955-.623.272 0 .551.024.846.064.296.04.6.104.918.176v-.583c0-.607-.127-1.03-.375-1.277-.255-.248-.686-.367-1.3-.367-.28 0-.568.031-.863.103-.295.072-.583.16-.862.272a2.287 2.287 0 0 1-.28.104.488.488 0 0 1-.127.023c-.112 0-.168-.08-.168-.247v-.391c0-.128.016-.224.056-.28a.597.597 0 0 1 .224-.167c.279-.144.614-.264 1.005-.36a4.84 4.84 0 0 1 1.246-.151c.95 0 1.644.216 2.091.647.439.43.662 1.085.662 1.963v2.586zm-3.24 1.214c.263 0 .534-.048.822-.144.287-.096.543-.271.758-.51.128-.152.224-.32.272-.512.047-.191.08-.423.08-.694v-.335a6.66 6.66 0 0 0-.735-.136 6.02 6.02 0 0 0-.75-.048c-.535 0-.926.104-1.19.32-.263.215-.39.518-.39.917 0 .375.095.655.295.846.191.2.47.296.838.296zm6.41.862c-.144 0-.24-.024-.304-.08-.064-.048-.12-.16-.168-.311L7.586 5.55a1.398 1.398 0 0 1-.072-.32c0-.128.064-.2.191-.2h.783c.151 0 .255.025.31.08.065.048.113.16.16.312l1.342 5.284 1.245-5.284c.04-.16.088-.264.151-.312a.549.549 0 0 1 .32-.08h.638c.152 0 .256.025.32.08.063.048.12.16.151.312l1.261 5.348 1.381-5.348c.048-.16.104-.264.16-.312a.52.52 0 0 1 .311-.08h.743c.127 0 .2.065.2.2 0 .04-.009.08-.017.128a1.137 1.137 0 0 1-.056.2l-1.923 6.17c-.048.16-.104.264-.168.312a.52.52 0 0 1-.303.08h-.687c-.151 0-.255-.024-.32-.08-.063-.056-.119-.16-.15-.32l-1.238-5.148-1.23 5.14c-.04.16-.087.264-.15.32-.065.056-.177.08-.32.08zm10.256.215c-.415 0-.83-.048-1.229-.143-.399-.096-.71-.2-.918-.32-.128-.071-.215-.151-.247-.223a.563.563 0 0 1-.048-.224v-.407c0-.167.064-.247.183-.247.048 0 .096.008.144.024.048.016.12.048.2.08.271.12.566.215.878.279.319.064.63.096.95.096.502 0 .894-.088 1.165-.264a.86.86 0 0 0 .415-.758.777.777 0 0 0-.215-.559c-.144-.151-.415-.287-.806-.415l-1.157-.36c-.583-.183-1.014-.454-1.277-.813a1.902 1.902 0 0 1-.4-1.158c0-.335.073-.63.216-.886.144-.255.335-.479.575-.654.24-.184.51-.32.83-.415.32-.096.655-.136 1.006-.136.175 0 .359.008.535.032.183.024.35.056.518.088.16.04.312.08.455.127.144.048.256.096.336.144a.69.69 0 0 1 .24.2.43.43 0 0 1 .071.263v.375c0 .168-.064.256-.184.256a.83.83 0 0 1-.303-.096 3.652 3.652 0 0 0-1.532-.311c-.455 0-.815.071-1.062.223-.248.152-.375.383-.375.71 0 .224.08.416.24.567.159.152.454.304.877.44l1.134.358c.574.184.99.44 1.237.767.247.327.367.702.367 1.117 0 .343-.072.655-.207.926-.144.272-.336.511-.583.703-.248.2-.543.343-.886.447-.36.111-.734.167-1.142.167z" /></svg>;
            case 'Azure':
                return <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor"><path d="M5.483 21.004H24L14.025 4.63 9.695 13.21l5.612 7.794H5.483zm0 0L0 15.372l4.907-8.386L11.31 4l-.575 9.004-5.252 7.996z" /></svg>;
            case 'GCP':
                return <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor"><path d="M12.19 2.38a9.344 9.344 0 0 0-9.234 6.893c.053-.02-.055.013 0 0-3.875 2.551-3.922 8.11-.247 10.941l.006-.007-.007.03a6.717 6.717 0 0 0 4.077 1.356h5.173l.03.03h5.192c6.687.053 9.376-8.605 3.835-12.35a9.365 9.365 0 0 0-8.825-6.893zM8.073 19.39a4.387 4.387 0 0 1-2.586-.933 4.377 4.377 0 0 1-1.628-3.343c-.015-.502.068-1.001.244-1.473l.16-.366.387-.106a7.11 7.11 0 0 1 1.9-.256h.044a7.127 7.127 0 0 1 5.906 3.166l.18.276-.18.276a4.475 4.475 0 0 1-4.427 2.759zm11.936-.002h-5.08a6.689 6.689 0 0 0 1.503-2.223l.074-.17.03-.073.006-.015.087-.2a7.11 7.11 0 0 0-6.162-10.16h-.044a7.125 7.125 0 0 0-3.22.77l-.154.08a7.127 7.127 0 0 1 12.08 5.038c0 2.74-1.513 5.072-3.743 6.285l-.148.08.013-.014a6.733 6.733 0 0 1-1.342 2.804l-.1.127.2-.03.02-.003z" /></svg>;
            default:
                return null;
        }
    };

    const handleAddAccount = () => {
        if (!newAccount.name || !newAccount.accountId) {
            showToast('error', 'Please fill in all required fields');
            return;
        }

        const account: CloudAccount = {
            id: `acc-${Date.now()}`,
            name: newAccount.name,
            provider: newAccount.provider,
            accountId: newAccount.accountId,
            status: 'connected',
            resourceCount: 0,
            lastSync: 'Just now',
        };

        setAccounts(prev => [...prev, account]);
        setIsAddModalOpen(false);
        setNewAccount({
            name: '',
            provider: 'AWS',
            accountId: '',
            accessKeyId: '',
            secretAccessKey: '',
            region: 'us-east-1',
            tenantId: '',
            clientId: '',
            clientSecret: '',
            subscriptionId: '',
            projectId: '',
            serviceAccountJson: '',
        });
        showToast('success', `Cloud account "${account.name}" added successfully`);
    };

    const handleRunScan = async () => {
        setIsScanning(true);
        await new Promise(resolve => setTimeout(resolve, 2000));
        setIsScanning(false);
        showToast('success', 'Security scan completed. Found 4 findings.');
    };

    const handleRemoveAccount = (accountId: string) => {
        setAccounts(prev => prev.filter(a => a.id !== accountId));
        setResources(prev => prev.filter(r => r.accountId !== accountId));
        showToast('success', 'Cloud account disconnected');
    };

    return (
        <div className="space-y-6 max-w-[1400px] mx-auto">
            {/* Add Cloud Account Modal */}
            {isAddModalOpen && (
                <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-[100] p-4">
                    <div className="bg-white rounded-2xl w-full max-w-2xl shadow-2xl border border-slate-100 overflow-hidden max-h-[90vh] overflow-y-auto">
                        <div className="px-6 py-4 border-b border-slate-100 bg-gradient-to-r from-indigo-50 to-slate-50 flex justify-between items-center sticky top-0">
                            <div>
                                <h2 className="text-lg font-bold text-slate-900">Add Cloud Account</h2>
                                <p className="text-xs text-slate-500 mt-0.5">Connect your cloud provider for security monitoring</p>
                            </div>
                            <button onClick={() => setIsAddModalOpen(false)} className="text-slate-400 hover:text-slate-600 transition-colors">
                                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
                            </button>
                        </div>

                        <div className="p-6 space-y-6">
                            {/* Provider Selection */}
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-3">Select Cloud Provider</label>
                                <div className="grid grid-cols-3 gap-3">
                                    {(['AWS', 'Azure', 'GCP'] as const).map(provider => (
                                        <button
                                            key={provider}
                                            onClick={() => setNewAccount({ ...newAccount, provider, region: provider === 'AWS' ? 'us-east-1' : provider === 'Azure' ? 'eastus' : 'us-central1' })}
                                            className={`p-4 rounded-xl border-2 transition-all flex flex-col items-center gap-2 ${newAccount.provider === provider
                                                ? 'border-indigo-500 bg-indigo-50'
                                                : 'border-slate-200 hover:border-slate-300'
                                                }`}
                                        >
                                            <div className={`${getProviderBadge(provider)} p-2 rounded-lg`}>
                                                {getProviderIcon(provider)}
                                            </div>
                                            <span className="text-sm font-medium text-slate-700">{provider}</span>
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Account Name */}
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">Account Name *</label>
                                <input
                                    type="text"
                                    value={newAccount.name}
                                    onChange={(e) => setNewAccount({ ...newAccount, name: e.target.value })}
                                    placeholder="e.g., Production AWS"
                                    className="w-full px-4 py-2.5 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                />
                            </div>

                            {/* AWS Specific Fields */}
                            {newAccount.provider === 'AWS' && (
                                <>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-slate-700 mb-1.5">AWS Account ID *</label>
                                            <input
                                                type="text"
                                                value={newAccount.accountId}
                                                onChange={(e) => setNewAccount({ ...newAccount, accountId: e.target.value })}
                                                placeholder="123456789012"
                                                className="w-full px-4 py-2.5 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-slate-700 mb-1.5">Default Region</label>
                                            <select
                                                value={newAccount.region}
                                                onChange={(e) => setNewAccount({ ...newAccount, region: e.target.value })}
                                                className="w-full px-4 py-2.5 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                            >
                                                {AWS_REGIONS.map(r => <option key={r} value={r}>{r}</option>)}
                                            </select>
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-slate-700 mb-1.5">Access Key ID *</label>
                                            <input
                                                type="text"
                                                value={newAccount.accessKeyId}
                                                onChange={(e) => setNewAccount({ ...newAccount, accessKeyId: e.target.value })}
                                                placeholder="AKIAIOSFODNN7EXAMPLE"
                                                className="w-full px-4 py-2.5 border border-slate-200 rounded-lg text-sm font-mono focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-slate-700 mb-1.5">Secret Access Key *</label>
                                            <input
                                                type="password"
                                                value={newAccount.secretAccessKey}
                                                onChange={(e) => setNewAccount({ ...newAccount, secretAccessKey: e.target.value })}
                                                placeholder="••••••••••••••••••••"
                                                className="w-full px-4 py-2.5 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                            />
                                        </div>
                                    </div>
                                    <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg">
                                        <p className="text-sm text-amber-800">
                                            <strong>Recommended:</strong> Create an IAM role with SecurityAudit policy and use cross-account access for better security.
                                        </p>
                                    </div>
                                </>
                            )}

                            {/* Azure Specific Fields */}
                            {newAccount.provider === 'Azure' && (
                                <>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-slate-700 mb-1.5">Subscription ID *</label>
                                            <input
                                                type="text"
                                                value={newAccount.subscriptionId}
                                                onChange={(e) => setNewAccount({ ...newAccount, subscriptionId: e.target.value, accountId: e.target.value })}
                                                placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
                                                className="w-full px-4 py-2.5 border border-slate-200 rounded-lg text-sm font-mono focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-slate-700 mb-1.5">Tenant ID *</label>
                                            <input
                                                type="text"
                                                value={newAccount.tenantId}
                                                onChange={(e) => setNewAccount({ ...newAccount, tenantId: e.target.value })}
                                                placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
                                                className="w-full px-4 py-2.5 border border-slate-200 rounded-lg text-sm font-mono focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                            />
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-slate-700 mb-1.5">Client ID (App ID) *</label>
                                            <input
                                                type="text"
                                                value={newAccount.clientId}
                                                onChange={(e) => setNewAccount({ ...newAccount, clientId: e.target.value })}
                                                placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
                                                className="w-full px-4 py-2.5 border border-slate-200 rounded-lg text-sm font-mono focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-slate-700 mb-1.5">Client Secret *</label>
                                            <input
                                                type="password"
                                                value={newAccount.clientSecret}
                                                onChange={(e) => setNewAccount({ ...newAccount, clientSecret: e.target.value })}
                                                placeholder="••••••••••••••••••••"
                                                className="w-full px-4 py-2.5 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                            />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1.5">Default Region</label>
                                        <select
                                            value={newAccount.region}
                                            onChange={(e) => setNewAccount({ ...newAccount, region: e.target.value })}
                                            className="w-full px-4 py-2.5 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                        >
                                            {AZURE_REGIONS.map(r => <option key={r} value={r}>{r}</option>)}
                                        </select>
                                    </div>
                                    <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                                        <p className="text-sm text-blue-800">
                                            <strong>Required:</strong> Register an App in Azure AD and grant Reader + Security Reader roles on the subscription.
                                        </p>
                                    </div>
                                </>
                            )}

                            {/* GCP Specific Fields */}
                            {newAccount.provider === 'GCP' && (
                                <>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-slate-700 mb-1.5">Project ID *</label>
                                            <input
                                                type="text"
                                                value={newAccount.projectId}
                                                onChange={(e) => setNewAccount({ ...newAccount, projectId: e.target.value, accountId: e.target.value })}
                                                placeholder="my-project-123456"
                                                className="w-full px-4 py-2.5 border border-slate-200 rounded-lg text-sm font-mono focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-slate-700 mb-1.5">Default Region</label>
                                            <select
                                                value={newAccount.region}
                                                onChange={(e) => setNewAccount({ ...newAccount, region: e.target.value })}
                                                className="w-full px-4 py-2.5 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                            >
                                                {GCP_REGIONS.map(r => <option key={r} value={r}>{r}</option>)}
                                            </select>
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1.5">Service Account JSON Key *</label>
                                        <textarea
                                            value={newAccount.serviceAccountJson}
                                            onChange={(e) => setNewAccount({ ...newAccount, serviceAccountJson: e.target.value })}
                                            placeholder='{"type": "service_account", "project_id": "...", ...}'
                                            rows={4}
                                            className="w-full px-4 py-2.5 border border-slate-200 rounded-lg text-sm font-mono focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                        />
                                    </div>
                                    <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-lg">
                                        <p className="text-sm text-emerald-800">
                                            <strong>Required:</strong> Create a service account with Viewer + Security Reviewer roles and download the JSON key.
                                        </p>
                                    </div>
                                </>
                            )}
                        </div>

                        <div className="px-6 py-4 border-t border-slate-100 bg-slate-50/50 flex justify-end gap-3 sticky bottom-0">
                            <button
                                onClick={() => setIsAddModalOpen(false)}
                                className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleAddAccount}
                                className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors flex items-center gap-2"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 5v14" /><path d="M5 12h14" /></svg>
                                Connect Account
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Cloud Security</h1>
                    <p className="text-slate-500 mt-1">Monitor cloud resources and security posture</p>
                </div>
                <div className="flex items-center gap-3">
                    <button
                        onClick={() => setIsAddModalOpen(true)}
                        className="flex items-center gap-2 px-4 py-2.5 border border-slate-200 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-50 transition-colors"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 5v14" /><path d="M5 12h14" /></svg>
                        Add Cloud Account
                    </button>
                    <button
                        onClick={handleRunScan}
                        disabled={isScanning}
                        className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg transition-colors shadow-sm disabled:opacity-50"
                    >
                        {isScanning ? (
                            <>
                                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                Scanning...
                            </>
                        ) : (
                            <>
                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8" /><path d="M21 3v5h-5" /></svg>
                                Run Scan
                            </>
                        )}
                    </button>
                </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm">
                    <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Connected Accounts</p>
                    <p className="text-3xl font-bold text-indigo-600 mt-1">{stats.accounts}</p>
                </div>
                <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm">
                    <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Total Resources</p>
                    <p className="text-3xl font-bold text-slate-900 mt-1">{stats.total}</p>
                </div>
                <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm">
                    <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Compliant</p>
                    <p className="text-3xl font-bold text-emerald-600 mt-1">{stats.compliant}</p>
                </div>
                <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm">
                    <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Non-Compliant</p>
                    <p className="text-3xl font-bold text-red-600 mt-1">{stats.nonCompliant}</p>
                </div>
                <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm">
                    <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Open Findings</p>
                    <p className="text-3xl font-bold text-amber-600 mt-1">{stats.findings}</p>
                </div>
            </div>

            {/* Tabs */}
            <div className="flex items-center gap-4 border-b border-slate-200">
                <button
                    onClick={() => setActiveTab('resources')}
                    className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${activeTab === 'resources'
                        ? 'text-indigo-600 border-indigo-600'
                        : 'text-slate-500 border-transparent hover:text-slate-700'
                        }`}
                >
                    Resources ({resources.length})
                </button>
                <button
                    onClick={() => setActiveTab('accounts')}
                    className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${activeTab === 'accounts'
                        ? 'text-indigo-600 border-indigo-600'
                        : 'text-slate-500 border-transparent hover:text-slate-700'
                        }`}
                >
                    Cloud Accounts ({accounts.length})
                </button>
            </div>

            {/* Filter Tabs */}
            <div className="flex items-center gap-2">
                {(['all', 'AWS', 'Azure', 'GCP'] as const).map(f => (
                    <button
                        key={f}
                        onClick={() => setFilter(f)}
                        className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${filter === f
                            ? 'bg-slate-900 text-white'
                            : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                            }`}
                    >
                        {f === 'all' ? 'All Providers' : f}
                    </button>
                ))}
            </div>

            {/* Resources Table */}
            {activeTab === 'resources' && (
                <div className="bg-white rounded-xl border border-slate-100 overflow-hidden">
                    <table className="w-full">
                        <thead className="bg-slate-50 border-b border-slate-100">
                            <tr>
                                <th className="text-left px-6 py-4 text-xs font-semibold text-slate-600 uppercase tracking-wider">Resource</th>
                                <th className="text-left px-6 py-4 text-xs font-semibold text-slate-600 uppercase tracking-wider">Type</th>
                                <th className="text-left px-6 py-4 text-xs font-semibold text-slate-600 uppercase tracking-wider">Provider</th>
                                <th className="text-left px-6 py-4 text-xs font-semibold text-slate-600 uppercase tracking-wider">Region</th>
                                <th className="text-left px-6 py-4 text-xs font-semibold text-slate-600 uppercase tracking-wider">Status</th>
                                <th className="text-left px-6 py-4 text-xs font-semibold text-slate-600 uppercase tracking-wider">Findings</th>
                                <th className="text-left px-6 py-4 text-xs font-semibold text-slate-600 uppercase tracking-wider">Last Scanned</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {filteredResources.map((resource) => (
                                <tr key={resource.id} className="hover:bg-slate-50/50 transition-colors group">
                                    <td className="px-6 py-4">
                                        <p className="text-sm font-mono text-slate-900 group-hover:text-indigo-600 cursor-pointer">{resource.name}</p>
                                    </td>
                                    <td className="px-6 py-4 text-sm text-slate-600">{resource.type}</td>
                                    <td className="px-6 py-4">
                                        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${getProviderBadge(resource.provider)}`}>
                                            {resource.provider}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-sm text-slate-500">{resource.region}</td>
                                    <td className="px-6 py-4">
                                        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${getStatusBadge(resource.status)}`}>
                                            {resource.status.replace('_', '-')}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">
                                        {resource.findings > 0 ? (
                                            <span className="text-sm font-medium text-red-600">{resource.findings}</span>
                                        ) : (
                                            <span className="text-sm text-slate-400">0</span>
                                        )}
                                    </td>
                                    <td className="px-6 py-4 text-sm text-slate-500">{resource.lastScanned}</td>
                                </tr>
                            ))}
                            {filteredResources.length === 0 && (
                                <tr>
                                    <td colSpan={7} className="px-6 py-16 text-center text-slate-400">
                                        No resources found. Add a cloud account to discover resources.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Accounts Table */}
            {activeTab === 'accounts' && (
                <div className="bg-white rounded-xl border border-slate-100 overflow-hidden">
                    <table className="w-full">
                        <thead className="bg-slate-50 border-b border-slate-100">
                            <tr>
                                <th className="text-left px-6 py-4 text-xs font-semibold text-slate-600 uppercase tracking-wider">Account Name</th>
                                <th className="text-left px-6 py-4 text-xs font-semibold text-slate-600 uppercase tracking-wider">Provider</th>
                                <th className="text-left px-6 py-4 text-xs font-semibold text-slate-600 uppercase tracking-wider">Account ID</th>
                                <th className="text-left px-6 py-4 text-xs font-semibold text-slate-600 uppercase tracking-wider">Status</th>
                                <th className="text-left px-6 py-4 text-xs font-semibold text-slate-600 uppercase tracking-wider">Resources</th>
                                <th className="text-left px-6 py-4 text-xs font-semibold text-slate-600 uppercase tracking-wider">Last Sync</th>
                                <th className="text-right px-6 py-4 text-xs font-semibold text-slate-600 uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {filteredAccounts.map((account) => (
                                <tr key={account.id} className="hover:bg-slate-50/50 transition-colors">
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className={`${getProviderBadge(account.provider)} p-2 rounded-lg`}>
                                                {getProviderIcon(account.provider)}
                                            </div>
                                            <span className="text-sm font-medium text-slate-900">{account.name}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${getProviderBadge(account.provider)}`}>
                                            {account.provider}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-sm font-mono text-slate-600">{account.accountId}</td>
                                    <td className="px-6 py-4">
                                        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${getStatusBadge(account.status)}`}>
                                            {account.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-sm text-slate-600">{account.resourceCount}</td>
                                    <td className="px-6 py-4 text-sm text-slate-500">{account.lastSync}</td>
                                    <td className="px-6 py-4 text-right">
                                        <button
                                            onClick={() => handleRemoveAccount(account.id)}
                                            className="text-red-600 text-xs font-medium hover:underline"
                                        >
                                            Disconnect
                                        </button>
                                    </td>
                                </tr>
                            ))}
                            {filteredAccounts.length === 0 && (
                                <tr>
                                    <td colSpan={7} className="px-6 py-16 text-center">
                                        <div className="flex flex-col items-center gap-4">
                                            <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center">
                                                <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-slate-400"><path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z" /></svg>
                                            </div>
                                            <p className="text-slate-500">No cloud accounts connected</p>
                                            <button
                                                onClick={() => setIsAddModalOpen(true)}
                                                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg transition-colors"
                                            >
                                                Add Cloud Account
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}
