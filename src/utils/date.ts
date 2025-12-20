// src/utils/date.ts

// 1️⃣ DD/MM/YYYY
export const formatDate = (date: string | Date) => {
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(new Date(date));
};

// 2️⃣ 15 Jan 2024
export const formatDateLong = (date: string | Date) => {
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(date));
};

// 3️⃣ 15 January 2024
export const formatDateFull = (date: string | Date) => {
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(new Date(date));
};

// 4️⃣ 15 Jan 2024, 10:30 AM
export const formatDateTime = (date: string | Date) => {
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(date));
};