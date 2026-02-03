/**
 * Multi-Factor Authentication Service
 * Handles TOTP setup, verification, and backup codes
 */

import speakeasy from 'speakeasy';
import QRCode from 'qrcode';
import { PasswordService } from './password.service';

const APP_NAME = 'NeevGRC';
const BACKUP_CODES_COUNT = 10;

export interface MFASetup {
  secret: string;
  qrCodeUrl: string;
  backupCodes: string[];
}

export class MFAService {
  /**
   * Generate MFA secret and QR code for user
   */
  static async generateMFASetup(userEmail: string): Promise<MFASetup> {
    // Generate secret
    const secret = speakeasy.generateSecret({
      name: `${APP_NAME} (${userEmail})`,
      issuer: APP_NAME,
      length: 32,
    });

    if (!secret.otpauth_url) {
      throw new Error('Failed to generate OTP auth URL');
    }

    // Generate QR code
    const qrCodeUrl = await QRCode.toDataURL(secret.otpauth_url);

    // Generate backup codes
    const backupCodes = this.generateBackupCodes();

    return {
      secret: secret.base32,
      qrCodeUrl,
      backupCodes,
    };
  }

  /**
   * Verify TOTP token
   */
  static verifyToken(secret: string, token: string): boolean {
    return speakeasy.totp.verify({
      secret,
      encoding: 'base32',
      token,
      window: 2, // Allow 2 time steps before/after for clock skew
    });
  }

  /**
   * Generate backup codes
   */
  static generateBackupCodes(): string[] {
    const codes: string[] = [];
    
    for (let i = 0; i < BACKUP_CODES_COUNT; i++) {
      // Generate 8-character alphanumeric code
      const code = Math.random().toString(36).substring(2, 10).toUpperCase();
      codes.push(code);
    }

    return codes;
  }

  /**
   * Hash backup codes for storage
   */
  static async hashBackupCodes(codes: string[]): Promise<string> {
    const hashedCodes = await Promise.all(
      codes.map(code => PasswordService.hash(code))
    );
    return JSON.stringify(hashedCodes);
  }

  /**
   * Verify backup code
   */
  static async verifyBackupCode(
    code: string,
    hashedBackupCodes: string | null
  ): Promise<{ valid: boolean; remainingCodes?: string }> {
    if (!hashedBackupCodes) {
      return { valid: false };
    }

    try {
      const hashedCodes: string[] = JSON.parse(hashedBackupCodes);
      
      for (let i = 0; i < hashedCodes.length; i++) {
        const isValid = await PasswordService.compare(code, hashedCodes[i]);
        
        if (isValid) {
          // Remove used code
          hashedCodes.splice(i, 1);
          
          return {
            valid: true,
            remainingCodes: JSON.stringify(hashedCodes),
          };
        }
      }
      
      return { valid: false };
    } catch (error) {
      console.error('Error verifying backup code:', error);
      return { valid: false };
    }
  }

  /**
   * Check if user has remaining backup codes
   */
  static hasBackupCodes(hashedBackupCodes: string | null): boolean {
    if (!hashedBackupCodes) {
      return false;
    }

    try {
      const codes: string[] = JSON.parse(hashedBackupCodes);
      return codes.length > 0;
    } catch {
      return false;
    }
  }

  /**
   * Get count of remaining backup codes
   */
  static getBackupCodesCount(hashedBackupCodes: string | null): number {
    if (!hashedBackupCodes) {
      return 0;
    }

    try {
      const codes: string[] = JSON.parse(hashedBackupCodes);
      return codes.length;
    } catch {
      return 0;
    }
  }
}
