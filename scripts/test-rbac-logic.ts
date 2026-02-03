import { SystemRole } from '../src/types/domain';

// Simulate Middleware Logic
function checkAccess(role: string, path: string): boolean {
    if (path.startsWith('/settings') || path.startsWith('/organization')) {
        const allowedRoles = [SystemRole.PLATFORM_ADMIN, SystemRole.ORG_ADMIN];
        if (!allowedRoles.includes(role as SystemRole)) {
            return false;
        }
    }
    return true;
}

async function main() {
    console.log('Testing RBAC Logic (Middleware Simulation)...');

    // 1. Admin accessing Settings -> Should ALLOW
    if (checkAccess(SystemRole.PLATFORM_ADMIN, '/settings')) {
        console.log('✅ Admin allowed to access /settings');
    } else {
        console.error('❌ Admin BLOCKED from /settings');
        process.exit(1);
    }

    // 2. Viewer accessing Settings -> Should BLOCK
    if (!checkAccess(SystemRole.READ_ONLY_VIEWER, '/settings')) {
        console.log('✅ Viewer blocked from /settings');
    } else {
        console.error('❌ Viewer ALLOWED to access /settings');
        process.exit(1);
    }

    // 3. Viewer accessing Dashboard -> Should ALLOW (Not in restricted list)
    if (checkAccess(SystemRole.READ_ONLY_VIEWER, '/dashboard')) {
        console.log('✅ Viewer allowed to access /dashboard');
    } else {
        console.error('❌ Viewer BLOCKED from /dashboard');
        process.exit(1);
    }
}

main();
