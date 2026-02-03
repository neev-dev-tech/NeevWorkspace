/**
 * Enhanced Authentication Service
 * Handles JWT tokens, refresh tokens, and authentication flow
 */

import { SignJWT, jwtVerify } from 'jose';
import { prisma } from '@/lib/db';

// JWT Configuration
const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-dev-key-do-not-use-in-prod';
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'refresh-secret-dev-key-change-in-prod';

const accessTokenKey = new TextEncoder().encode(JWT_SECRET);
const refreshTokenKey = new TextEncoder().encode(JWT_REFRESH_SECRET);

// Token expiration times
const ACCESS_TOKEN_EXPIRY = '15m'; // 15 minutes
const REFRESH_TOKEN_EXPIRY_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

export interface TokenPayload {
  sub: string; // User ID
  email: string;
  role: string;
  organizationId: string;
  mfaVerified?: boolean;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export class AuthService {
  /**
   * Generate access token (JWT)
   */
  static async generateAccessToken(payload: TokenPayload): Promise<string> {
    return await new SignJWT(payload)
      .setProtectedHeader({ alg: 'HS256', typ: 'JWT' })
      .setIssuedAt()
      .setExpirationTime(ACCESS_TOKEN_EXPIRY)
      .setJti(crypto.randomUUID()) // Unique token ID
      .sign(accessTokenKey);
  }

  /**
   * Generate refresh token
   */
  static async generateRefreshToken(userId: string): Promise<string> {
    const refreshToken = crypto.randomUUID();
    const expiresAt = new Date(Date.now() + REFRESH_TOKEN_EXPIRY_MS);

    // Store in database
    await prisma.refreshToken.create({
      data: {
        token: refreshToken,
        userId,
        expiresAt,
      },
    });

    return refreshToken;
  }

  /**
   * Generate both access and refresh tokens
   */
  static async generateTokens(payload: TokenPayload): Promise<AuthTokens> {
    const [accessToken, refreshToken] = await Promise.all([
      this.generateAccessToken(payload),
      this.generateRefreshToken(payload.sub),
    ]);

    return {
      accessToken,
      refreshToken,
      expiresIn: 900, // 15 minutes in seconds
    };
  }

  /**
   * Verify access token
   */
  static async verifyAccessToken(token: string): Promise<TokenPayload | null> {
    try {
      const { payload } = await jwtVerify(token, accessTokenKey, {
        algorithms: ['HS256'],
      });

      return payload as unknown as TokenPayload;
    } catch (error) {
      return null;
    }
  }

  /**
   * Verify and use refresh token
   */
  static async verifyRefreshToken(token: string): Promise<TokenPayload | null> {
    try {
      // Find token in database
      const refreshToken = await prisma.refreshToken.findUnique({
        where: { token },
        include: { user: true },
      });

      if (!refreshToken) {
        return null;
      }

      // Check if revoked
      if (refreshToken.revoked) {
        return null;
      }

      // Check if expired
      if (refreshToken.expiresAt < new Date()) {
        // Clean up expired token
        await prisma.refreshToken.delete({ where: { id: refreshToken.id } });
        return null;
      }

      // Return user payload
      return {
        sub: refreshToken.user.id,
        email: refreshToken.user.email,
        role: refreshToken.user.role,
        organizationId: refreshToken.user.organizationId,
      };
    } catch (error) {
      console.error('Refresh token verification error:', error);
      return null;
    }
  }

  /**
   * Revoke refresh token
   */
  static async revokeRefreshToken(token: string): Promise<void> {
    try {
      await prisma.refreshToken.update({
        where: { token },
        data: { revoked: true },
      });
    } catch (error) {
      // Token might not exist, which is fine
      console.error('Error revoking refresh token:', error);
    }
  }

  /**
   * Revoke all user's refresh tokens (logout all devices)
   */
  static async revokeAllUserTokens(userId: string): Promise<void> {
    await prisma.refreshToken.updateMany({
      where: { userId, revoked: false },
      data: { revoked: true },
    });
  }

  /**
   * Clean up expired refresh tokens
   */
  static async cleanupExpiredTokens(): Promise<void> {
    const now = new Date();
    await prisma.refreshToken.deleteMany({
      where: {
        OR: [
          { expiresAt: { lt: now } },
          { revoked: true },
        ],
      },
    });
  }

  /**
   * Update last login time
   */
  static async updateLastLogin(userId: string): Promise<void> {
    await prisma.user.update({
      where: { id: userId },
      data: { lastLogin: new Date() },
    });
  }

  /**
   * Validate token format
   */
  static isValidTokenFormat(token: string): boolean {
    // JWT should have 3 parts separated by dots
    const parts = token.split('.');
    return parts.length === 3;
  }
}

// Schedule periodic cleanup of expired tokens
if (typeof setInterval !== 'undefined') {
  // Run cleanup every hour
  setInterval(() => {
    AuthService.cleanupExpiredTokens().catch(console.error);
  }, 60 * 60 * 1000);
}
