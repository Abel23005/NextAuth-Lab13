const MAX_ATTEMPTS = 5;
const LOCKOUT_DURATION_MS = 15 * 60 * 1000;

interface AttemptRecord {
  count: number;
  lockedUntil: number | null;
}

const attempts = new Map<string, AttemptRecord>();

function getRecord(email: string): AttemptRecord {
  const key = email.toLowerCase();
  if (!attempts.has(key)) {
    attempts.set(key, { count: 0, lockedUntil: null });
  }
  return attempts.get(key)!;
}

export function isAccountLocked(email: string): boolean {
  const record = getRecord(email);
  if (record.lockedUntil && Date.now() < record.lockedUntil) {
    return true;
  }
  if (record.lockedUntil && Date.now() >= record.lockedUntil) {
    record.count = 0;
    record.lockedUntil = null;
  }
  return false;
}

export function getRemainingLockTime(email: string): number {
  const record = getRecord(email);
  if (!record.lockedUntil) return 0;
  return Math.max(0, record.lockedUntil - Date.now());
}

export function recordFailedAttempt(email: string): void {
  const record = getRecord(email);
  record.count += 1;
  if (record.count >= MAX_ATTEMPTS) {
    record.lockedUntil = Date.now() + LOCKOUT_DURATION_MS;
  }
}

export function resetAttempts(email: string): void {
  const key = email.toLowerCase();
  attempts.delete(key);
}

export function getAttemptCount(email: string): number {
  return getRecord(email).count;
}
