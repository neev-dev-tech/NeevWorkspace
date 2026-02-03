import Link from 'next/link';
import { notFound } from 'next/navigation';

export function generateStaticParams() {
    return [
        { slug: 'getting-started' },
        { slug: 'frameworks-controls' },
        { slug: 'evidence-collection' },
        { slug: 'audit-management' },
    ];
}

export default async function GuidePage({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = await params;
    const guides: Record<string, { title: string; content: React.ReactNode }> = {
        'getting-started': {
            title: 'Getting Started',
            content: (
                <div className="space-y-4">
                    <p>Welcome to NeevGRC. This guide will help you set up your initial workspace.</p>
                    <ul className="list-disc pl-5 space-y-2">
                        <li><strong>Step 1:</strong> Configure your Organization details in Settings.</li>
                        <li><strong>Step 2:</strong> Invite team members and assign roles (Control Owner, Auditor, etc.).</li>
                        <li><strong>Step 3:</strong> Connect your first integration (e.g., AWS, GitHub, Jira) to automate evidence collection.</li>
                    </ul>
                </div>
            )
        },
        'frameworks-controls': {
            title: 'Frameworks & Controls',
            content: (
                <div className="space-y-4">
                    <p>Compliance starts with selecting the right frameworks.</p>
                    <ul className="list-disc pl-5 space-y-2">
                        <li>Navigate to the <strong>Compliance &gt; Frameworks</strong> section.</li>
                        <li>Enable frameworks relevant to your business (e.g., SOC 2, ISO 27001).</li>
                        <li>The system will automatically generate the required Controls and Policies.</li>
                        <li>You can customize controls or add custom ones specific to your organization.</li>
                    </ul>
                </div>
            )
        },
        'evidence-collection': {
            title: 'Evidence Collection',
            content: (
                <div className="space-y-4">
                    <p>Automated evidence collection is the core of NeevGRC.</p>
                    <ul className="list-disc pl-5 space-y-2">
                        <li>Link Controls to specific Evidence Tasks.</li>
                        <li>Set recurrence intervals (Daily, Weekly, Monthly) for evidence collection.</li>
                        <li>Use the <strong>Vault</strong> to securely store and organize manual uploads.</li>
                        <li>Review evidence status on the Dashboard to ensure you are audit-ready.</li>
                    </ul>
                </div>
            )
        },
        'audit-management': {
            title: 'Audit Management',
            content: (
                <div className="space-y-4">
                    <p>Streamline your internal and external audits.</p>
                    <ul className="list-disc pl-5 space-y-2">
                        <li>Create a new Audit engagement in the <strong>Audits</strong> section.</li>
                        <li>Assign an External Auditor to the audit scope.</li>
                        <li>The auditor will get restricted access to view evidence and comment on controls.</li>
                        <li>Track audit progress and resolve findings directly within the platform.</li>
                    </ul>
                </div>
            )
        }
    };

    const guide = guides[slug];

    if (!guide) {
        return notFound();
    }

    return (
        <div className="max-w-3xl mx-auto py-10">
            <Link href="/docs" className="text-indigo-600 hover:text-indigo-800 font-medium mb-6 inline-block">
                &larr; Back to Documentation
            </Link>

            <article className="prose prose-slate max-w-none">
                <h1 className="text-3xl font-bold text-gray-900 mb-6">{guide.title}</h1>
                <div className="text-gray-600 leading-relaxed">
                    {guide.content}
                </div>
            </article>
        </div>
    );
}
