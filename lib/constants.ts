export interface CategoryConfig {
  slug: string;
  nameBn: string;
  nameEn: string;
  description: string;
  order: number;
}

export const CATEGORIES: CategoryConfig[] = [
  {
    slug: "sabishesh",
    nameBn: "সবিশেষ",
    nameEn: "Special Translations",
    description: "আকাবির ও সালাফের সিরাতবিষয়ক রচনার বাংলা অনুবাদ।",
    order: 1,
  },
  {
    slug: "punarpath",
    nameBn: "পুনর্পাঠ",
    nameEn: "Classic Re-readings",
    description: "বাংলা ভাষায় রচিত বিখ্যাত ও কালজয়ী সিরাতবিষয়ক রচনা।",
    order: 2,
  },
  {
    slug: "prabandha",
    nameBn: "প্রবন্ধ-নিবন্ধ",
    nameEn: "Essays & Research",
    description: "মৌলিক গবেষণা, বিশ্লেষণ ও চিন্তামূলক লেখা।",
    order: 3,
  },
  {
    slug: "dharabahik-rachana",
    nameBn: "ধারাবাহিক রচনা",
    nameEn: "Serialized Essays",
    description: "পর্বভিত্তিক মৌলিক সিরাত রচনা।",
    order: 4,
  },
  {
    slug: "dharabahik-tarjama",
    nameBn: "ধারাবাহিক তরজমা",
    nameEn: "Serialized Translations",
    description: "বিভিন্ন ভাষার ধ্রুপদী সিরাতগ্রন্থের ধারাবাহিক অনুবাদ।",
    order: 5,
  },
  {
    slug: "seerah-sahitya",
    nameBn: "সিরাত-সাহিত্য",
    nameEn: "Seerah Literature",
    description: "গল্প, কবিতা, নাত, কাসিদা ও অন্যান্য সাহিত্যিক রচনা।",
    order: 6,
  },
  {
    slug: "jibonkotha",
    nameBn: "সিরাত গবেষকদের জীবনকথা",
    nameEn: "Biographies of Biographers",
    description: "প্রাচীন ও আধুনিক সিরাতকার, গবেষক ও মনীষীদের জীবনী।",
    order: 7,
  },
];

const BANGLA_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];

export const BANGLA_MONTHS = [
  "জানুয়ারি",
  "ফেব্রুয়ারি",
  "মার্চ",
  "এপ্রিল",
  "মে",
  "জুন",
  "জুলাই",
  "আগস্ট",
  "সেপ্টেম্বর",
  "অক্টোবর",
  "নভেম্বর",
  "ডিসেম্বর",
];

export function toBanglaDigits(value: number | string): string {
  return String(value).replace(/\d/g, (digit) => BANGLA_DIGITS[Number(digit)] ?? digit);
}

export function formatBanglaDate(dateInput: Date | string): string {
  const date = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  if (Number.isNaN(date.getTime())) return "";
  const day = toBanglaDigits(date.getDate());
  const month = BANGLA_MONTHS[date.getMonth()] ?? "";
  const year = toBanglaDigits(date.getFullYear());
  return `${day} ${month} ${year}`;
}

export function formatBanglaMonthYear(year: number, month: number): string {
  const monthName = BANGLA_MONTHS[month - 1] ?? "";
  return `${monthName} ${toBanglaDigits(year)}`;
}

export function estimateReadingTimeMinutes(htmlOrText: string): number {
  const plainText = htmlOrText.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  const wordCount = plainText ? plainText.split(" ").length : 0;
  return Math.max(1, Math.ceil(wordCount / 180));
}

export function slugifyText(input: string): string {
  const normalized = input
    .trim()
    .toLowerCase()
    .replace(/['"’‘`.,!?()[\]{}:;—–/\\]+/g, " ")
    .replace(/\s+/g, "-")
    .replace(/^-+|-+$/g, "");
  return normalized || `item-${Date.now()}`;
}
