/**
 * Account Lockout Service
 * Handles failed login attempts and account locking
 */

import { prisma } from '@/lib/db';

const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_DURATION_MINUTES = 30;

export class AccountLockoutService {
  /**
   * Check if account is currently locked
   */
  static async isLocked(userId: string): Promise<boolean> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { lockedUntil: true },
    });

    if (!user || !user.lockedUntil) {
      return false;
    }

    // Check if lockout has expired
    if (user.lockedUntil < new Date()) {
      // Reset the lockout
      await this.resetLockout(userId);
      return false;
    }

    return true;
  }

  /**
   * Increment failed login attempts
   */
  static async incrementFailedAttempts(userId: string): Promise<void> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { failedLoginAttempts: true },
    });

    if (!user) {
      return;
    }

    const newAttempts = user.failedLoginAttempts + 1;

    // Lock account if max attempts reached
    if (newAttempts >= MAX_FAILED_ATTEMPTS) {
      const lockedUntil = new Date();
      lockedUntil.setMinutes(lockedUntil.getMinutes() + LOCKOUT_DURATION_MINUTES);

      await prisma.user.update({
        where: { id: userId },
        data: {
          failedLoginAttempts: newAttempts,
          lockedUntil,
        },
      });
    } else {
      await prisma.user.update({
        where: { id: userId },
        data: {
          failedLoginAttempts: newAttempts,
        },
      });
    }
  }

  /**
   * Reset failed login attempts
   */
  static async resetLockout(userId: string): Promise<void> {
    await prisma.user.update({
      where: { id: userId },
      data: {
        failedLoginAttempts: 0,
        lockedUntil: null,
      },
    });
  }

  /**
   * Get remaining lockout time in minutes
   */
  static async getRemainingLockoutTime(userId: string): Promise<number> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { lockedUntil: true },
    });

    if (!user || !user.lockedUntil) {
      return 0;
    }

    const now = new Date();
    if (user.lockedUntil < now) {
      return 0;
    }

    const remainingMs = user.lockedUntil.getTime() - now.getTime();
    return Math.ceil(remainingMs / 60000); // Convert to minutes
  }

  /**
   * Get failed attempts count
   */
  static async getFailedAttemptsCount(userId: string): Promise<number> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { failedLoginAttempts: true },
    });

    return user?.failedLoginAttempts || 0;
  }

  /**
   * Manual unlock (admin action)
   */
  static async unlock(userId: string): Promise<void> {
    await this.resetLockout(userId);
  }
}
