import { signJWT, verifyJWT } from '@/lib/auth';

describe('Auth Library (JWT)', () => {
    const mockPayload = {
        userId: 'test-user-123',
        email: 'test@example.com',
        role: 'ADMIN'
    };

    it('should sign a JWT token', async () => {
        const token = await signJWT(mockPayload);
        expect(token).toBeDefined();
        expect(typeof token).toBe('string');
        expect(token.split('.').length).toBe(3); // Header.Payload.Signature
    });

    it('should verify a valid JWT token', async () => {
        const token = await signJWT(mockPayload);
        const decoded = await verifyJWT(token);

        expect(decoded).toBeDefined();
        // @ts-ignore - JWTPayload type vs custom payload mismatch in test
        expect(decoded.userId).toBe(mockPayload.userId);
        // @ts-ignore
        expect(decoded.email).toBe(mockPayload.email);
    });

    it('should return null for invalid tokens', async () => {
        const result = await verifyJWT('invalid.token.string');
        expect(result).toBeNull();
    });
});
