/**
 * Password Security Service
 * Handles password hashing, validation, and history management
 */

import bcrypt from 'bcryptjs';

const SALT_ROUNDS = 12;
const PASSWORD_HISTORY_LIMIT = 5;

export interface PasswordRequirements {
  minLength: number;
  requireUppercase: boolean;
  requireLowercase: boolean;
  requireNumbers: boolean;
  requireSpecialChars: boolean;
}

export const DEFAULT_PASSWORD_REQUIREMENTS: PasswordRequirements = {
  minLength: 12,
  requireUppercase: true,
  requireLowercase: true,
  requireNumbers: true,
  requireSpecialChars: true,
};

export class PasswordService {
  /**
   * Hash a password using bcrypt
   */
  static async hash(password: string): Promise<string> {
    return bcrypt.hash(password, SALT_ROUNDS);
  }

  /**
   * Compare a password with a hash
   */
  static async compare(password: string, hash: string): Promise<boolean> {
    return bcrypt.compare(password, hash);
  }

  /**
   * Validate password against requirements
   */
  static validate(
    password: string,
    requirements: PasswordRequirements = DEFAULT_PASSWORD_REQUIREMENTS
  ): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (password.length < requirements.minLength) {
      errors.push(`Password must be at least ${requirements.minLength} characters long`);
    }

    if (requirements.requireUppercase && !/[A-Z]/.test(password)) {
      errors.push('Password must contain at least one uppercase letter');
    }

    if (requirements.requireLowercase && !/[a-z]/.test(password)) {
      errors.push('Password must contain at least one lowercase letter');
    }

    if (requirements.requireNumbers && !/\d/.test(password)) {
      errors.push('Password must contain at least one number');
    }

    if (requirements.requireSpecialChars && !/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
      errors.push('Password must contain at least one special character');
    }

    // Check for common weak passwords
    const commonPasswords = [
      'password', 'password123', '123456', '12345678', 'qwerty',
      'abc123', 'monkey', '1234567', 'letmein', 'trustno1'
    ];

    if (commonPasswords.includes(password.toLowerCase())) {
      errors.push('Password is too common. Please choose a more secure password');
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }

  /**
   * Check if password was used before (password history)
   */
  static async checkPasswordHistory(
    newPassword: string,
    passwordHistory: string | null
  ): Promise<boolean> {
    if (!passwordHistory) {
      return false; // No history, password is new
    }

    try {
      const historyHashes: string[] = JSON.parse(passwordHistory);
      
      for (const oldHash of historyHashes) {
        const isReused = await this.compare(newPassword, oldHash);
        if (isReused) {
          return true; // Password was used before
        }
      }
      
      return false; // Password is new
    } catch (error) {
      console.error('Error checking password history:', error);
      return false;
    }
  }

  /**
   * Add password to history
   */
  static async addToPasswordHistory(
    currentHash: string,
    existingHistory: string | null
  ): Promise<string> {
    let historyHashes: string[] = [];

    if (existingHistory) {
      try {
        historyHashes = JSON.parse(existingHistory);
      } catch (error) {
        console.error('Error parsing password history:', error);
      }
    }

    // Add current hash to beginning of array
    historyHashes.unshift(currentHash);

    // Keep only last N passwords
    historyHashes = historyHashes.slice(0, PASSWORD_HISTORY_LIMIT);

    return JSON.stringify(historyHashes);
  }

  /**
   * Generate a secure random password
   */
  static generatePassword(length: number = 16): string {
    const uppercase = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const lowercase = 'abcdefghijklmnopqrstuvwxyz';
    const numbers = '0123456789';
    const special = '!@#$%^&*()_+-=[]{}|;:,.<>?';
    const all = uppercase + lowercase + numbers + special;

    let password = '';
    
    // Ensure at least one of each required type
    password += uppercase[Math.floor(Math.random() * uppercase.length)];
    password += lowercase[Math.floor(Math.random() * lowercase.length)];
    password += numbers[Math.floor(Math.random() * numbers.length)];
    password += special[Math.floor(Math.random() * special.length)];

    // Fill the rest randomly
    for (let i = password.length; i < length; i++) {
      password += all[Math.floor(Math.random() * all.length)];
    }

    // Shuffle the password
    return password.split('').sort(() => Math.random() - 0.5).join('');
  }

  /**
   * Generate a password reset token
   */
  static generateResetToken(): string {
    const buffer = Buffer.alloc(32);
    for (let i = 0; i < buffer.length; i++) {
      buffer[i] = Math.floor(Math.random() * 256);
    }
    return buffer.toString('hex');
  }
}
