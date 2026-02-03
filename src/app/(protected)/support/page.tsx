export default function SupportPage() {
    return (
        <div className="max-w-2xl mx-auto py-10">
            <h1 className="text-3xl font-bold text-gray-900 mb-6">Support Center</h1>
            <p className="text-lg text-gray-600 mb-8">
                Need help? Our support team is here to assist you with any questions or issues.
            </p>

            <form className="bg-white p-8 rounded-xl border border-slate-200 shadow-sm space-y-6">
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">Subject</label>
                    <select className="w-full border border-slate-200 p-2.5 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none">
                        <option>Technical Issue</option>
                        <option>Billing Question</option>
                        <option>Feature Request</option>
                        <option>General Inquiry</option>
                    </select>
                </div>

                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">Description</label>
                    <textarea
                        rows={5}
                        className="w-full border border-slate-200 p-3 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                        placeholder="Please describe your issue in detail..."
                    ></textarea>
                </div>

                <div className="pt-2">
                    <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2.5 rounded-lg transition-colors">
                        Submit Ticket
                    </button>
                </div>
            </form>

            <div className="mt-10 text-center">
                <p className="text-slate-500">Or email us directly at</p>
                <a href="mailto:support@neevgrc.com" className="text-indigo-600 font-medium hover:underline">support@neevgrc.com</a>
            </div>
        </div>
    );
}
