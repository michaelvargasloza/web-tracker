import {
  escapeXml,
  getBatteryStatusClass,
  knotsToKmh,
  roundNumber,
  sanitizeExcelText,
  sanitizeFileName,
} from './geo-format.util';

describe('geo-format.util', () => {
  describe('knotsToKmh', () => {
    it('should convert knots to km/h rounded to two decimals', () => {
      expect(knotsToKmh(10)).toBe(18.52);
      expect(knotsToKmh(0)).toBe(0);
      expect(knotsToKmh(undefined)).toBe(0);
    });
  });

  describe('roundNumber', () => {
    it('should round numbers safely and handle nullish values', () => {
      expect(roundNumber(12.3456, 2)).toBe(12.35);
      expect(roundNumber(null, 2)).toBe(0);
    });
  });

  describe('getBatteryStatusClass', () => {
    it('should return the right CSS class for each battery threshold', () => {
      expect(getBatteryStatusClass(undefined)).toBe('battery-empty');
      expect(getBatteryStatusClass(80)).toBe('battery-green');
      expect(getBatteryStatusClass(50)).toBe('battery-green');
      expect(getBatteryStatusClass(35)).toBe('battery-yellow');
      expect(getBatteryStatusClass(10)).toBe('battery-red');
    });
  });

  describe('sanitizeExcelText', () => {
    it('should prefix dangerous formula characters with an apostrophe', () => {
      expect(sanitizeExcelText('=CMD()')).toBe("'=CMD()");
      expect(sanitizeExcelText('+1234')).toBe("'+1234");
      expect(sanitizeExcelText('-100')).toBe("'-100");
      expect(sanitizeExcelText('@SUM(A1)')).toBe("'@SUM(A1)");
      expect(sanitizeExcelText('Av. Arce 123')).toBe('Av. Arce 123');
    });
  });

  describe('escapeXml', () => {
    it('should escape XML entities including CDATA closing angle bracket', () => {
      expect(escapeXml('<Unit & "1">]]>')).toBe('&lt;Unit &amp; &quot;1&quot;&gt;]]&gt;');
    });
  });

  describe('sanitizeFileName', () => {
    it('should replace unsafe filename characters with underscores', () => {
      expect(sanitizeFileName('Unit 01/2026:12')).toBe('Unit_01_2026_12');
    });
  });
});
