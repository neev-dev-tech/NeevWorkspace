import * as Sentry from "@sentry/nextjs";

Sentry.init({
    dsn: process.env.NEXT_PUBLIC_SENTRY_DSN || "",

    // Set tracesSampleRate to 1.0 to capture 100% of transactions for performance monitoring.
    // In production, you may want to reduce this.
    tracesSampleRate: process.env.NODE_ENV === 'production' ? 0.1 : 1.0,

    // Capture Replay for 10% of sessions, and 100% on errors
    replaysSessionSampleRate: 0.1,
    replaysOnErrorSampleRate: 1.0,

    // Set environment
    environment: process.env.NODE_ENV,

    // Only enable in production
    enabled: process.env.NODE_ENV === 'production',

    // Additional configuration
    beforeSend(event) {
        // Don't send events for certain conditions
        if (event.exception?.values?.[0]?.type === 'ChunkLoadError') {
            return null; // Ignore chunk load errors
        }
        return event;
    },

    // Ignore common errors
    ignoreErrors: [
        'ResizeObserver loop limit exceeded',
        'ResizeObserver loop completed with undelivered notifications',
        /Loading chunk \d+ failed/,
        'Network request failed',
        'Failed to fetch',
    ],
});
