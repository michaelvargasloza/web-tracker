const BOLIVIA_UTC_OFFSET_HOURS = -4;
const MS_PER_MINUTE = 60 * 1000;
const MS_PER_HOUR = 60 * MS_PER_MINUTE;

export function formatIsoDateTime(deviceTime: string | null | undefined): string {
  if (!deviceTime) {
    return '';
  }

  const date = new Date(deviceTime);
  if (Number.isNaN(date.getTime())) {
    return '';
  }

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const seconds = String(date.getSeconds()).padStart(2, '0');

  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
}

export function formatBoliviaDateTime(deviceTime: string | null | undefined): string {
  if (!deviceTime) {
    return '';
  }

  const date = new Date(deviceTime);
  if (Number.isNaN(date.getTime())) {
    return '';
  }

  return date.toLocaleString('es-BO', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
}

export function adjustDateToLocalIso(
  date: Date,
  hour: number,
  minute: number,
  second: number
): string {
  const localTimezoneOffsetMs = new Date().getTimezoneOffset() * MS_PER_MINUTE;
  const adjustedDate = new Date(date.getTime());
  adjustedDate.setUTCHours(hour, minute, second, 0);
  return new Date(adjustedDate.getTime() + localTimezoneOffsetMs).toISOString();
}

export function formatBoliviaTimestamp(referenceDate: Date = new Date()): string {
  const localDate = new Date(
    referenceDate.getTime() + BOLIVIA_UTC_OFFSET_HOURS * MS_PER_HOUR
  );
  return localDate.toISOString().slice(0, 19).replace('T', ' ');
}
