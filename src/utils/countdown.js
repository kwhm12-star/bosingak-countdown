// 2027-01-01 00:00:00 KST (UTC+9) -> 2026-12-31T15:00:00Z
export const TARGET_UTC_MS = Date.UTC(2026, 11, 31, 15, 0, 0);
export const TOTAL_TOLLS = 33;

export function pad2(n) {
  return String(Math.max(0, Math.floor(n))).padStart(2, '0');
}

export function formatKSTClock(nowMs) {
  const kst = new Date(nowMs + 9 * 3600 * 1000);
  return `KST ${pad2(kst.getUTCHours())}:${pad2(kst.getUTCMinutes())}:${pad2(kst.getUTCSeconds())}`;
}

export function splitDuration(remMs) {
  const totalSec = Math.ceil(Math.max(0, remMs) / 1000);
  return {
    days: Math.floor(totalSec / 86400),
    hours: Math.floor((totalSec % 86400) / 3600),
    minutes: Math.floor((totalSec % 3600) / 60),
    seconds: totalSec % 60,
  };
}
