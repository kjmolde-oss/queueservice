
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
