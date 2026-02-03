import Link from 'next/link';

export default function DocsPage() {
    return (
        <div className="max-w-4xl mx-auto py-10">
            <h1 className="text-3xl font-bold text-gray-900 mb-6">Documentation</h1>
            <div className="prose prose-slate max-w-none">
                <p className="text-lg text-gray-600 mb-8">
                    Welcome to the NeevGRC documentation. Here you'll find guides and reference material to help you get the most out of the platform.
                </p>

                <div className="grid md:grid-cols-2 gap-6 not-prose">
                    <div className="p-6 bg-white rounded-xl border border-slate-200 shadow-sm hover:border-indigo-500 transition-colors">
                        <h3 className="text-xl font-semibold mb-2">Getting Started</h3>
                        <p className="text-slate-500 mb-4">Learn the basics of setting up your workspace and connecting your first integrations.</p>
                        <Link href="/docs/getting-started" className="text-indigo-600 font-medium hover:underline">Read Guide &rarr;</Link>
                    </div>

                    <div className="p-6 bg-white rounded-xl border border-slate-200 shadow-sm hover:border-indigo-500 transition-colors">
                        <h3 className="text-xl font-semibold mb-2">Frameworks & Controls</h3>
                        <p className="text-slate-500 mb-4">Understanding how to manage compliance frameworks and map controls effectively.</p>
                        <Link href="/docs/frameworks-controls" className="text-indigo-600 font-medium hover:underline">Read Guide &rarr;</Link>
                    </div>

                    <div className="p-6 bg-white rounded-xl border border-slate-200 shadow-sm hover:border-indigo-500 transition-colors">
                        <h3 className="text-xl font-semibold mb-2">Evidence Collection</h3>
                        <p className="text-slate-500 mb-4">Automate evidence gathering and manage your evidence vault.</p>
                        <Link href="/docs/evidence-collection" className="text-indigo-600 font-medium hover:underline">Read Guide &rarr;</Link>
                    </div>

                    <div className="p-6 bg-white rounded-xl border border-slate-200 shadow-sm hover:border-indigo-500 transition-colors">
                        <h3 className="text-xl font-semibold mb-2">Audit Management</h3>
                        <p className="text-slate-500 mb-4">How to run internal and external audits smoothly on the platform.</p>
                        <Link href="/docs/audit-management" className="text-indigo-600 font-medium hover:underline">Read Guide &rarr;</Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
