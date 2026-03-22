/** Ngày theo lịch địa phương, `yyyy-mm-dd` cho `input[type=date]` (Chrome hiển thị theo locale máy). */
export function localCalendarDateYmd(d: Date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** `from` và `to` là chuỗi yyyy-mm-dd từ input[type=date] — giới hạn theo giờ địa phương, gửi API dạng ISO UTC. */
export function dateInputsToUtcIsoRange(from: string, to: string): { from: string; to: string } {
  const start = new Date(`${from}T00:00:00`);
  const end = new Date(`${to}T23:59:59.999`);
  return { from: start.toISOString(), to: end.toISOString() };
}

/** Mặc định báo cáo: hôm nay (theo máy người dùng). */
export function defaultReportRange(): { from: string; to: string } {
  const t = localCalendarDateYmd();
  return { from: t, to: t };
}
