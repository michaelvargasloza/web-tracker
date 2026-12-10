import {
  adjustDateToLocalIso,
  formatBoliviaDateTime,
  formatBoliviaTimestamp,
  formatIsoDateTime,
} from './date-time.util';

describe('date-time.util', () => {
  describe('formatIsoDateTime', () => {
    it('should return empty string when input is empty or invalid', () => {
      expect(formatIsoDateTime('')).toBe('');
      expect(formatIsoDateTime(null)).toBe('');
      expect(formatIsoDateTime('not-a-date')).toBe('');
    });

    it('should format a valid ISO string to YYYY-MM-DD HH:mm:ss', () => {
      const formatted = formatIsoDateTime('2026-05-15T14:30:45.000Z');
      expect(formatted).toMatch(/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/);
    });
  });

  describe('formatBoliviaDateTime', () => {
    it('should return empty string for invalid values', () => {
      expect(formatBoliviaDateTime(undefined)).toBe('');
      expect(formatBoliviaDateTime('invalid')).toBe('');
    });

    it('should format valid date string into readable date-time', () => {
      const formatted = formatBoliviaDateTime('2026-05-15T14:30:45.000Z');
      expect(formatted.length).toBeGreaterThan(0);
    });
  });

  describe('adjustDateToLocalIso', () => {
    it('should return a valid ISO timestamp string', () => {
      const date = new Date(Date.UTC(2026, 4, 15));
      const iso = adjustDateToLocalIso(date, 23, 59, 59);
      expect(iso).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/);
    });
  });

  describe('formatBoliviaTimestamp', () => {
    it('should shift UTC time by -4 hours for Bolivia timestamp', () => {
      const utcReference = new Date('2026-05-15T16:00:00.000Z');
      expect(formatBoliviaTimestamp(utcReference)).toBe('2026-05-15 12:00:00');
    });
  });
});
