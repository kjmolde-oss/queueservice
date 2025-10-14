
export async function retry<T>(
    fn: () => Promise<T>,
    retries = parseInt(process.env.RECEIVE_INSTAPAY_WEBHOOK_MAX_RETRIES || '2', 10),
    delayMs = parseInt(process.env.RECEIVE_INSTAPAY_WEBHOOK_RETRY_DELAY || '500', 10)
  ): Promise<T> {
    let attempt = 0;
    while (true) {
      try {
        return await fn();
      } catch (err) {
        attempt++;
        if (attempt > retries) throw err;
        await new Promise((res) => setTimeout(res, delayMs * 2 ** (attempt - 1)));
      }
    }
  }

export function formatDateYmd(dateInput) {
  const d = new Date(dateInput);
  const year  = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day   = String(d.getDate()).padStart(2, "0");
  return `${year}${month}${day}`;
}

export function isValidYYYYMMDD(dateStr) {
  if (!/^\d{8}$/.test(dateStr)) return false;
  const year = parseInt(dateStr.substring(0, 4), 10);
  const month = parseInt(dateStr.substring(4, 6), 10);
  const day = parseInt(dateStr.substring(6, 8), 10);
  if (month < 1 || month > 12) return false;
  if (day < 1 || day > 31) return false;
  const date = new Date(year, month - 1, day);
  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  );
}

export function isEmpty(value?: any): boolean {
  if (value == null) return true;
  if (typeof value === 'string') return value.trim().length === 0;
  if (Array.isArray(value)) return value.length === 0;
  if (typeof value === 'object') return Object.keys(value).length === 0;
  if (typeof value === 'number') return value === 0;
  if (typeof value === 'boolean') return value === false;

  return false;
}
