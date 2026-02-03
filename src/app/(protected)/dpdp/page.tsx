'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { getConsentRecords, getDSRRequests, getProcessingActivities } from '@/actions/dpdp';
import DPDPPageClient from '@/components/dpdp/DPDPPageClient';

export default function DPDPPageDataWrapper() {
    const { user } = useAuth();
    const [data, setData] = useState({
        consent: [],
        dsr: [],
        ropa: []
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function loadData() {
            if (user?.organizationId) {
                const [c, d, r] = await Promise.all([
                    getConsentRecords(user.organizationId),
                    getDSRRequests(user.organizationId),
                    getProcessingActivities(user.organizationId)
                ]);
                setData({ consent: c || [], dsr: d || [], ropa: r || [] });
            }
            setLoading(false);
        }
        loadData();
    }, [user]);

    if (loading) return <div className="p-10 flex justify-center"><div className="animate-spin h-8 w-8 border-2 border-indigo-600 rounded-full border-t-transparent"></div></div>;

    return <DPDPPageClient consentData={data.consent} dsrData={data.dsr} ropaData={data.ropa} />;
}
