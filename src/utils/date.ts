// src/utils/date.ts

/**
 * 💡 Logic: 
 * When 'new Date(date)' is called on an ISO string from Supabase (UTC),
 * Javascript creates a point in time. Intl.DateTimeFormat then 
 * automatically shifts that point to the user's local system clock.
 */

// 1️⃣ DD/MM/YYYY
export const formatDate = (date: string | Date | null | undefined) => {
  if (!date) return "—";
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    // timeZone: undefined (Defaults to browser local)
  }).format(new Date(date));
};

// 2️⃣ 15 Jan 2024
export const formatDateLong = (date: string | Date | null | undefined) => {
  if (!date) return "—";
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(date));
};

// 3️⃣ 15 January 2024
export const formatDateFull = (date: string | Date | null | undefined) => {
  if (!date) return "—";
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(new Date(date));
};

// 4️⃣ 15 Jan 2024, 10:30 AM (AUTO TIMEZONE)
export const formatDateTime = (date: string | Date | null | undefined) => {
  if (!date) return "—";
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(new Date(date));
};

// 15 Jan 2024, 10:30:45 AM (AUTO TIMEZONE)
export const formatDateTimeFull = (date: string | Date | null | undefined) => {
  if (!date) return "—";
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  }).format(new Date(date));
};

// 6️⃣ YYYY-MM-DD (LOCAL TIME)
export const formatDateToISO = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

// 7️⃣ Helpers for Reports (Strictly YYYY-MM-DD in Local Time)
export const getStartOfMonth = () => {
  const now = new Date();
  return formatDateToISO(new Date(now.getFullYear(), now.getMonth(), 1));
};

export const getToday = () => {
  return formatDateToISO(new Date());
};

// 6️⃣ Jun 30 (For Charts)
export const formatMonthDay = (date: string | Date | null | undefined) => {
  if (!date) return "—";
  return new Intl.DateTimeFormat("en-GB", {
    month: "short",
    day: "numeric",
  }).format(new Date(date));
};

/**
 * 🆕 ADVANCED: Force a specific Timezone (Useful for Admin debugging)
 * Example: formatDateToCanada(order.created_at)
 */
export const formatDateToCanada = (date: string | Date | null | undefined) => {
  if (!date) return "—";
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Toronto", // Forces Toronto time regardless of where you are
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(date));
};