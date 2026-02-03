import { signJWT, verifyJWT } from '../src/lib/auth';

async function main() {
    console.log('Testing JWT Logic...');

    // 1. Valid Token
    const payload = { userId: '123', role: 'ADMIN' };
    const token = await signJWT(payload);
    console.log('Generated Token:', token);

    const decoded = await verifyJWT(token);
    console.log('Decoded Payload:', decoded);

    if (decoded && decoded.userId === '123' && decoded.role === 'ADMIN') {
        console.log('✅ Valid Token verification passed');
    } else {
        console.error('❌ Valid Token verification failed');
        process.exit(1);
    }

    // 2. Tampered Token
    const parts = token.split('.');
    parts[1] = parts[1] + 'tampered'; // Modify payload part
    const tamperedCheck = await verifyJWT(parts.join('.'));

    if (tamperedCheck === null) {
        console.log('✅ Tampered Token correctly rejected');
    } else {
        console.error('❌ Tampered Token WAS NOT rejected');
        process.exit(1);
    }
}

main().catch(console.error);
