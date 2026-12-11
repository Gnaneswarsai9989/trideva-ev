/** Festive themes for the public website, chosen in Admin → Themes. */
export type ThemeId = "none" | "auto" | "christmas" | "newyear" | "sankranti" | "diwali" | "holi" | "tricolour";
export type FestiveId = Exclude<ThemeId, "none" | "auto">;
export type Effect = "snow" | "fireworks" | "kites" | "embers" | "colours" | "tricolour";

export type FestiveTheme = {
  id: FestiveId;
  name: string;
  effect: Effect;
  icon: string;
  greeting: string;
  description: string;
  /** Background for the admin preview card. */
  preview: string;
};

export const FESTIVE: FestiveTheme[] = [
  { id: "christmas", name: "Christmas", effect: "snow", icon: "🎄", greeting: "Merry Christmas from Trideva!", description: "Gentle snowfall across the site.", preview: "linear-gradient(160deg,#0f2a44,#1d4f5f 55%,#7a1f2b)" },
  { id: "newyear", name: "New Year", effect: "fireworks", icon: "🎆", greeting: "Happy New Year from Trideva!", description: "Fireworks with a sprinkle of gold confetti.", preview: "linear-gradient(160deg,#0b0d1f,#22164a 60%,#3b2a10)" },
  { id: "sankranti", name: "Sankranti", effect: "kites", icon: "🪁", greeting: "Happy Sankranti from Trideva!", description: "Colourful kites drifting across the sky.", preview: "linear-gradient(160deg,#7cc8f0,#bfe6f7 55%,#ffd27a)" },
  { id: "diwali", name: "Diwali", effect: "embers", icon: "🪔", greeting: "Happy Diwali from Trideva!", description: "Warm golden sparks rising like diya light.", preview: "linear-gradient(160deg,#1a0d05,#4a1d06 60%,#8a3b0a)" },
  { id: "holi", name: "Holi", effect: "colours", icon: "🎨", greeting: "Happy Holi from Trideva!", description: "Soft clouds and specks of Holi colour.", preview: "linear-gradient(160deg,#fff4f8,#f3f0ff 55%,#eafff3)" },
  { id: "tricolour", name: "Republic & Independence Day", effect: "tricolour", icon: "🇮🇳", greeting: "Jai Hind from Trideva!", description: "Saffron, white and green confetti.", preview: "linear-gradient(180deg,#ff9933 0 33%,#f8f8f8 33% 66%,#138808 66%)" },
];

export const festive = (id: string | null | undefined) => FESTIVE.find((t) => t.id === id);

/**
 * Automatic mode: fixed-date festivals only (inclusive month/day ranges, month 1–12).
 * Diwali and Holi move every year, so pick those by hand.
 */
export const AUTO_SCHEDULE: { id: FestiveId; from: [number, number]; to: [number, number]; label: string }[] = [
  { id: "newyear", from: [1, 1], to: [1, 3], label: "1 – 3 Jan" },
  { id: "sankranti", from: [1, 12], to: [1, 17], label: "12 – 17 Jan" },
  { id: "tricolour", from: [1, 24], to: [1, 27], label: "24 – 27 Jan" },
  { id: "tricolour", from: [8, 13], to: [8, 16], label: "13 – 16 Aug" },
  { id: "christmas", from: [12, 15], to: [12, 27], label: "15 – 27 Dec" },
  { id: "newyear", from: [12, 28], to: [12, 31], label: "28 – 31 Dec" },
];

export function autoTheme(date = new Date()): FestiveId | null {
  const md = (date.getMonth() + 1) * 100 + date.getDate();
  const hit = AUTO_SCHEDULE.find((s) => md >= s.from[0] * 100 + s.from[1] && md <= s.to[0] * 100 + s.to[1]);
  return hit?.id ?? null;
}

/** The theme to show right now for a saved setting. */
export function activeTheme(setting: string | undefined, date = new Date()): FestiveTheme | undefined {
  if (!setting || setting === "none") return undefined;
  return festive(setting === "auto" ? autoTheme(date) : setting);
}
