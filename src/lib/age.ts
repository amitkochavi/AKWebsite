// Amit's age, computed from his birth date so it is always current and never
// needs manual updating. Body content can include these tokens, replaced at
// render time:
//   {{age}}        current age, e.g. 29
//   {{birthdate}}  birth date in the page language,
//                  e.g. "10 בדצמבר 1997" / "December 10, 1997"
export const BIRTH_YEAR = 1997;
export const BIRTH_MONTH = 12; // December
export const BIRTH_DAY = 10;

export function currentAge(now: Date = new Date()): number {
  let age = now.getUTCFullYear() - BIRTH_YEAR;
  const month = now.getUTCMonth() + 1;
  const day = now.getUTCDate();
  // Subtract a year if this year's birthday has not occurred yet.
  if (month < BIRTH_MONTH || (month === BIRTH_MONTH && day < BIRTH_DAY)) {
    age -= 1;
  }
  return age;
}

/** ISO birth date, e.g. "1997-12-10", for structured data. */
export const BIRTH_DATE_ISO = `${BIRTH_YEAR}-${String(BIRTH_MONTH).padStart(2, "0")}-${String(BIRTH_DAY).padStart(2, "0")}`;

/** Birth date written out in the page language. */
export function formattedBirthDate(locale: string): string {
  const date = new Date(Date.UTC(BIRTH_YEAR, BIRTH_MONTH - 1, BIRTH_DAY));
  return new Intl.DateTimeFormat(locale === "he" ? "he-IL" : "en-US", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

/** Replace the {{age}} and {{birthdate}} tokens in body content. */
export function applyContentTokens(html: string, locale: string = "he"): string {
  if (!html.includes("{{")) return html;
  return html
    .replace(/\{\{\s*age\s*\}\}/g, String(currentAge()))
    .replace(/\{\{\s*birthdate\s*\}\}/g, formattedBirthDate(locale));
}
