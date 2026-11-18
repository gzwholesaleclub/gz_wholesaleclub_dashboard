const COLORS = ["#2563eb", "#16a34a", "#d97706", "#9333ea", "#db2777", "#0891b2"];

export const colorFor = (index: number) => COLORS[index % COLORS.length];
