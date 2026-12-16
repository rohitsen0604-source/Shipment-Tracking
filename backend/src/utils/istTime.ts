const IST_TIMEZONE = "Asia/Kolkata";

export const formatIstDate = (date: Date): string => {
  // en-CA produces YYYY-MM-DD reliably
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: IST_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
};

export const formatIstTime = (date: Date): string => {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: IST_TIMEZONE,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date);
};

export const formatIstDateTime = (date: Date): string => {
  return `${formatIstDate(date)} ${formatIstTime(date)} IST`;
};

export const istDateStartUtc = (yyyyMmDd: string): Date => {
  return new Date(`${yyyyMmDd}T00:00:00.000+05:30`);
};

export const istDateEndUtc = (yyyyMmDd: string): Date => {
  return new Date(`${yyyyMmDd}T23:59:59.999+05:30`);
};
