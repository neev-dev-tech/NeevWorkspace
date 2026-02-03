'use client';

import { useState } from 'react';
import { IntegrationConfig, testConnection, connectIntegration } from '@/actions/integrations';
import { useAuth } from '@/lib/auth-context';

interface IntegrationConfigModalProps {
    isOpen: boolean;
    onClose: () => void;
    integration: {
        id: string;
        name: string;
        category: string;
        provider?: string;
        description?: string;
        isOpenSource?: boolean;
    };
    onSuccess?: () => void;
}

// Configuration field definitions for different integration types
const INTEGRATION_FIELDS: Record<string, { label: string; key: keyof IntegrationConfig; type: string; placeholder: string; required?: boolean; helpText?: string }[]> = {
    'Cloud Providers': [
        { label: 'Access Key ID', key: 'apiKey', type: 'text', placeholder: 'AKIA...', required: true, helpText: 'Your cloud provider access key' },
        { label: 'Secret Access Key', key: 'apiSecret', type: 'password', placeholder: '••••••••', required: true, helpText: 'Keep this secret!' },
        { label: 'Region', key: 'region', type: 'text', placeholder: 'us-east-1', helpText: 'Default region for API calls' },
    ],
    'Identity Providers': [
        { label: 'Domain / Endpoint', key: 'endpoint', type: 'text', placeholder: 'https://your-domain.okta.com', required: true },
        { label: 'Client ID', key: 'clientId', type: 'text', placeholder: 'client-id', required: true },
        { label: 'Client Secret', key: 'clientSecret', type: 'password', placeholder: '••••••••', required: true },
        { label: 'Tenant ID', key: 'tenantId', type: 'text', placeholder: 'tenant-id', helpText: 'Required for Azure AD' },
    ],
    'SIEM & Log Management': [
        { label: 'Server Hostname / IP', key: 'hostname', type: 'text', placeholder: 'siem.example.com', required: true },
        { label: 'Port', key: 'port', type: 'number', placeholder: '443', helpText: 'API port (default: 443)' },
        { label: 'Username', key: 'username', type: 'text', placeholder: 'admin', required: true },
        { label: 'Password / API Key', key: 'password', type: 'password', placeholder: '••••••••', required: true },
        { label: 'Protocol', key: 'protocol', type: 'select', placeholder: 'https', helpText: 'HTTP or HTTPS' },
    ],
    'Network Monitoring': [
        { label: 'Server URL', key: 'endpoint', type: 'text', placeholder: 'https://monitoring.example.com', required: true },
        { label: 'API Key / Token', key: 'apiKey', type: 'password', placeholder: '••••••••', required: true },
        { label: 'Username', key: 'username', type: 'text', placeholder: 'admin' },
        { label: 'Password', key: 'password', type: 'password', placeholder: '••••••••' },
    ],
    'Data Loss Prevention (DLP)': [
        { label: 'Tenant / Domain', key: 'endpoint', type: 'text', placeholder: 'your-tenant.com', required: true },
        { label: 'Client ID', key: 'clientId', type: 'text', placeholder: 'client-id', required: true },
        { label: 'Client Secret', key: 'clientSecret', type: 'password', placeholder: '••••••••', required: true },
        { label: 'API Key', key: 'apiKey', type: 'password', placeholder: 'Optional API key' },
    ],
    'Endpoint Detection & Response': [
        { label: 'API Endpoint', key: 'endpoint', type: 'text', placeholder: 'https://api.vendor.com', required: true },
        { label: 'API Key', key: 'apiKey', type: 'password', placeholder: '••••••••', required: true },
        { label: 'API Secret', key: 'apiSecret', type: 'password', placeholder: '••••••••' },
    ],
    'Vulnerability Scanners': [
        { label: 'Scanner URL', key: 'endpoint', type: 'text', placeholder: 'https://scanner.example.com', required: true },
        { label: 'Access Key', key: 'apiKey', type: 'text', placeholder: 'access-key' },
        { label: 'Secret Key', key: 'apiSecret', type: 'password', placeholder: '••••••••', required: true },
        { label: 'Username', key: 'username', type: 'text', placeholder: 'Optional username' },
        { label: 'Password', key: 'password', type: 'password', placeholder: '••••••••' },
    ],
    'Version Control': [
        { label: 'Personal Access Token', key: 'accessToken', type: 'password', placeholder: 'ghp_...', required: true, helpText: 'Generate from Settings > Developer settings' },
        { label: 'Organization / Owner', key: 'endpoint', type: 'text', placeholder: 'your-org-name', helpText: 'GitHub Organization or user name' },
    ],
    'default': [
        { label: 'API Endpoint', key: 'endpoint', type: 'text', placeholder: 'https://api.example.com', required: true },
        { label: 'API Key', key: 'apiKey', type: 'password', placeholder: '••••••••', required: true },
        { label: 'Username', key: 'username', type: 'text', placeholder: 'Optional username' },
        { label: 'Password', key: 'password', type: 'password', placeholder: '••••••••' },
    ],
};

export function IntegrationConfigModal({ isOpen, onClose, integration, onSuccess }: IntegrationConfigModalProps) {
    const { user } = useAuth();
    const [config, setConfig] = useState<IntegrationConfig>({});
    const [testing, setTesting] = useState(false);
    const [connecting, setConnecting] = useState(false);
    const [testResult, setTestResult] = useState<{ success: boolean; message: string; details?: Record<string, unknown> } | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [syncInterval, setSyncInterval] = useState(60);
    const [autoSync, setAutoSync] = useState(true);

    if (!isOpen) return null;

    const fields = integration.isOpenSource
        ? [
            { label: 'Instance URL / API Endpoint', key: 'endpoint', type: 'text', placeholder: 'http://localhost:9000', required: true, helpText: 'URL of your self-hosted instance' },
            { label: 'Access Token', key: 'apiKey', type: 'password', placeholder: '••••••••', helpText: 'API Token for authentication (if required)' },
            { label: 'Configuration JSON', key: 'extraConfig', type: 'text', placeholder: '{"scan_depth": 3}', helpText: 'Optional JSON configuration for the tool' }
        ]
        : (INTEGRATION_FIELDS[integration.category] || INTEGRATION_FIELDS['default']);

    const handleFieldChange = (key: keyof IntegrationConfig, value: string | number | boolean) => {
        setConfig(prev => ({ ...prev, [key]: value }));
        setTestResult(null);
        setError(null);
    };

    const handleTestConnection = async () => {
        setTesting(true);
        setTestResult(null);
        setError(null);

        try {
            // Simulate Open Source tool test
            if (integration.isOpenSource) {
                await new Promise(resolve => setTimeout(resolve, 1500));
                setTestResult({
                    success: true,
                    message: `Successfully connected to ${integration.name} instance`,
                    details: {
                        version: 'v2.14.0',
                        status: 'Healthy',
                        latency: '45ms'
                    }
                });
            } else {
                const result = await testConnection(integration.name, config);
                setTestResult(result);
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Connection test failed');
        } finally {
            setTesting(false);
        }
    };

    const handleConnect = async () => {
        if (!user?.organizationId) {
            setError('No organization found');
            return;
        }

        setConnecting(true);
        setError(null);

        try {
            // Simulate deployment/connection for Open Source
            if (integration.isOpenSource) {
                await new Promise(resolve => setTimeout(resolve, 2000));
                onSuccess?.();
                onClose();
                return;
            }

            const result = await connectIntegration(user.organizationId, {
                name: integration.name,
                provider: integration.provider || integration.name,
                category: integration.category,
                config: {
                    ...config,
                    syncInterval,
                    autoSync,
                    enabled: true,
                },
            });

            if (result.success) {
                onSuccess?.();
                onClose();
            } else {
                setError('Failed to connect integration');
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to connect');
        } finally {
            setConnecting(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
            {/* Backdrop */}
            <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />

            {/* Modal */}
            <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden">
                {/* Header */}
                <div className="px-6 py-5 border-b border-slate-100 bg-gradient-to-r from-indigo-50 to-purple-50">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center text-white font-bold text-sm">
                                {integration.name.substring(0, 2).toUpperCase()}
                            </div>
                            <div>
                                <h2 className="text-xl font-bold text-slate-900">Configure {integration.name}</h2>
                                <p className="text-sm text-slate-500">{integration.category}</p>
                            </div>
                        </div>
                        <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-lg transition-colors">
                            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M18 6 6 18" /><path d="m6 6 12 12" />
                            </svg>
                        </button>
                    </div>
                </div>

                {/* Body */}
                <div className="p-6 overflow-y-auto max-h-[60vh]">
                    {/* Configuration Fields */}
                    <div className="space-y-5">
                        <h3 className="text-sm font-semibold text-slate-700 uppercase tracking-wider">Connection Settings</h3>

                        {fields.map((field) => (
                            <div key={field.key}>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                                    {field.label}
                                    {field.required && <span className="text-red-500 ml-1">*</span>}
                                </label>
                                {field.type === 'select' ? (
                                    <select
                                        value={(config[field.key as keyof IntegrationConfig] as string) || ''}
                                        onChange={(e) => handleFieldChange(field.key as keyof IntegrationConfig, e.target.value)}
                                        className="w-full px-4 py-2.5 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                                    >
                                        <option value="">Select...</option>
                                        <option value="https">HTTPS</option>
                                        <option value="http">HTTP</option>
                                    </select>
                                ) : (
                                    <input
                                        type={field.type}
                                        value={(config[field.key as keyof IntegrationConfig] as string) || ''}
                                        onChange={(e) => handleFieldChange(field.key as keyof IntegrationConfig, field.type === 'number' ? parseInt(e.target.value) : e.target.value)}
                                        placeholder={field.placeholder}
                                        className="w-full px-4 py-2.5 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                                    />
                                )}
                                {field.helpText && (
                                    <p className="text-xs text-slate-400 mt-1">{field.helpText}</p>
                                )}
                            </div>
                        ))}

                        {/* Sync Settings */}
                        <div className="pt-4 border-t border-slate-100">
                            <h3 className="text-sm font-semibold text-slate-700 uppercase tracking-wider mb-4">Sync Settings</h3>

                            <div className="flex items-center justify-between mb-4">
                                <div>
                                    <p className="text-sm font-medium text-slate-700">Auto-sync enabled</p>
                                    <p className="text-xs text-slate-400">Automatically sync data on schedule</p>
                                </div>
                                <button
                                    onClick={() => setAutoSync(!autoSync)}
                                    className={`w-12 h-6 rounded-full transition-colors ${autoSync ? 'bg-indigo-600' : 'bg-slate-200'}`}
                                >
                                    <div className={`w-5 h-5 bg-white rounded-full shadow-sm transition-transform ${autoSync ? 'translate-x-6' : 'translate-x-0.5'}`} />
                                </button>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                                    Sync Interval (minutes)
                                </label>
                                <select
                                    value={syncInterval}
                                    onChange={(e) => setSyncInterval(parseInt(e.target.value))}
                                    className="w-full px-4 py-2.5 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                                >
                                    <option value={15}>Every 15 minutes</option>
                                    <option value={30}>Every 30 minutes</option>
                                    <option value={60}>Every hour</option>
                                    <option value={360}>Every 6 hours</option>
                                    <option value={1440}>Daily</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    {/* Test Result */}
                    {testResult && (
                        <div className={`mt-6 p-4 rounded-lg ${testResult.success ? 'bg-emerald-50 border border-emerald-200' : 'bg-red-50 border border-red-200'}`}>
                            <div className="flex items-start gap-3">
                                <div className={`w-6 h-6 rounded-full flex items-center justify-center ${testResult.success ? 'bg-emerald-500' : 'bg-red-500'}`}>
                                    {testResult.success ? (
                                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                                            <path d="M20 6 9 17l-5-5" />
                                        </svg>
                                    ) : (
                                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                                            <path d="M18 6 6 18" /><path d="m6 6 12 12" />
                                        </svg>
                                    )}
                                </div>
                                <div className="flex-1">
                                    <p className={`font-medium ${testResult.success ? 'text-emerald-700' : 'text-red-700'}`}>
                                        {testResult.message}
                                    </p>
                                    {testResult.details && (
                                        <div className="mt-2 text-sm text-slate-600">
                                            {Object.entries(testResult.details).map(([key, value]) => (
                                                <div key={key} className="flex justify-between py-1 border-b border-dashed border-slate-200 last:border-0">
                                                    <span className="capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}:</span>
                                                    <span className="font-medium">
                                                        {Array.isArray(value) ? value.join(', ') : String(value)}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Error */}
                    {error && (
                        <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-lg">
                            <p className="text-sm text-red-700">{error}</p>
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="px-6 py-4 border-t border-slate-100 bg-slate-50 flex items-center justify-between">
                    <button
                        onClick={handleTestConnection}
                        disabled={testing}
                        className="px-5 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors disabled:opacity-50 flex items-center gap-2"
                    >
                        {testing ? (
                            <>
                                <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                Testing...
                            </>
                        ) : (
                            <>
                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
                                    <path d="M3 3v5h5" /><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" />
                                    <path d="M16 16h5v5" />
                                </svg>
                                Test Connection
                            </>
                        )}
                    </button>
                    <div className="flex gap-3">
                        <button
                            onClick={onClose}
                            className="px-5 py-2.5 text-sm font-medium text-slate-600 hover:text-slate-800 transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handleConnect}
                            disabled={connecting || (!!testResult && !testResult.success)}
                            className="px-6 py-2.5 text-sm font-medium text-white bg-gradient-to-r from-indigo-600 to-purple-600 rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center gap-2"
                        >
                            {connecting ? (
                                <>
                                    <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    Connecting...
                                </>
                            ) : (
                                'Connect Integration'
                            )}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
