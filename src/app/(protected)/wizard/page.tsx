'use client';

import Link from 'next/link';


const steps = [
    { id: 1, title: 'Organization Setup', description: 'Configure your organization details', completed: true, href: '/organization' },
    { id: 2, title: 'Select Frameworks', description: 'Choose compliance frameworks to track', completed: true, href: '/frameworks' },
    { id: 3, title: 'Connect Integrations', description: 'Link cloud providers and tools', completed: false, href: '/integrations' },
    { id: 4, title: 'Assign Control Owners', description: 'Delegate responsibility for controls', completed: false, href: '/controls' },
    { id: 5, title: 'Upload Policies', description: 'Add your policy documents', completed: false, href: '/policies' },
    { id: 6, title: 'Configure Automated Tests', description: 'Set up continuous monitoring', completed: false, href: '/tests' },
    { id: 7, title: 'Invite Team Members', description: 'Add auditors and stakeholders', completed: false, href: '/organization' },
    { id: 8, title: 'Schedule First Audit', description: 'Plan your certification audit', completed: false, href: '/audits/external' },
];

export default function WizardPage() {
    const completedSteps = steps.filter(s => s.completed).length;
    const progress = Math.round((completedSteps / steps.length) * 100);

    return (
        <div className="space-y-8 max-w-[900px] mx-auto">
            {/* Header */}
            <div className="text-center">
                <h1 className="text-2xl font-bold text-slate-900">Setup Wizard</h1>
                <p className="text-slate-500 mt-2">Complete these steps to get your GRC platform ready</p>
            </div>

            {/* Progress */}
            <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm">
                <div className="flex items-center justify-between mb-3">
                    <span className="text-sm font-medium text-slate-700">Overall Progress</span>
                    <span className="text-sm font-bold text-indigo-600">{progress}%</span>
                </div>
                <progress
                    className="w-full h-3 rounded-full appearance-none [&::-webkit-progress-bar]:rounded-full [&::-webkit-progress-value]:rounded-full [&::-webkit-progress-bar]:bg-slate-100 [&::-moz-progress-bar]:rounded-full
                        [&::-webkit-progress-value]:transition-all [&::-webkit-progress-value]:duration-500
                        [&::-webkit-progress-value]:bg-indigo-600"
                    value={progress}
                    max="100"
                />
                <p className="text-xs text-slate-500 mt-2">{completedSteps} of {steps.length} steps completed</p>
            </div>

            {/* Steps */}
            <div className="space-y-3">
                {steps.map((step) => (
                    <Link
                        key={step.id}
                        href={step.href}
                        className={`block bg-white p-5 rounded-xl border shadow-sm transition-all hover:shadow-md group ${step.completed ? 'border-emerald-200' : 'border-slate-100'
                            }`}
                    >
                        <div className="flex items-center gap-4">
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold transition-colors ${step.completed
                                ? 'bg-emerald-100 text-emerald-600'
                                : 'bg-slate-100 text-slate-500 group-hover:bg-indigo-100 group-hover:text-indigo-600'
                                }`}>
                                {step.completed ? (
                                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5" /></svg>
                                ) : (
                                    step.id
                                )}
                            </div>
                            <div className="flex-1">
                                <h3 className={`text-sm font-semibold ${step.completed ? 'text-emerald-700' : 'text-slate-900 group-hover:text-indigo-600'}`}>
                                    {step.title}
                                </h3>
                                <p className="text-xs text-slate-500 mt-0.5">{step.description}</p>
                            </div>
                            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-slate-300 group-hover:text-indigo-500 transition-colors"><path d="m9 18 6-6-6-6" /></svg>
                        </div>
                    </Link>
                ))}
            </div>

            {/* Help */}
            <div className="bg-indigo-50 p-6 rounded-xl border border-indigo-100 text-center">
                <p className="text-sm text-indigo-800 font-medium">Need help getting started?</p>
                <p className="text-xs text-indigo-600 mt-1">Our team is here to assist you with onboarding.</p>
                <button className="mt-4 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg transition-colors">
                    Contact Support
                </button>
            </div>
        </div>
    );
}
