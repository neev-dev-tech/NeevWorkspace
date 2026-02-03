import { SignJWT, jwtVerify } from 'jose';

// Define the secret key - should be in env var for production
const SECRET_KEY = process.env.JWT_SECRET || 'super-secret-dev-key-do-not-use-in-prod';
const key = new TextEncoder().encode(SECRET_KEY);

export async function signJWT(payload: Record<string, unknown>) {
    return await new SignJWT(payload)
        .setProtectedHeader({ alg: 'HS256' })
        .setIssuedAt()
        .setExpirationTime('7d')
        .sign(key);
}

export async function verifyJWT(token: string) {
    try {
        const { payload } = await jwtVerify(token, key, {
            algorithms: ['HS256'],
        });
        return payload;
    } catch (_error) {
        return null;
    }
}
