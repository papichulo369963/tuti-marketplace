// Checks a new listing the same way the server does (services/api/app/routers/products.py)
// so the seller sees the problem before sending.
import { rules } from "../config/rules.ts";

export const CONDITIONS = ["Nuevo", "Usado · como nuevo", "Usado · buen estado", "Para repuesto"] as const;
export type Condition = (typeof CONDITIONS)[number];

export type ListingDraft = {
  photos: string[];
  title: string;
  category: string;
  condition: Condition;
  price: string;
  zone: string;
  defect: string;
  description: string;
};

export type ListingProblem =
  | "photos"
  | "title"
  | "category"
  | "price"
  | "zone"
  | "defect"
  | "description"
  | "contact";

// Same patterns as the server: phone numbers, links and emails are not allowed.
const PHONE = /\+?\d[\d\s-]{6,}\d/;
const URL = /(https?:\/\/|www\.|\.com|\.bo|\.net|\.org)/i;
const EMAIL = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/;

export function hasContactInfo(text: string): boolean {
  return PHONE.test(text) || URL.test(text) || EMAIL.test(text);
}

export function needsDefect(condition: Condition): boolean {
  return condition !== "Nuevo";
}

export function parsePrice(input: string): number | null {
  const n = Number(input.replace(/\s/g, "").replace(",", "."));
  return Number.isFinite(n) && n > 0 ? n : null;
}

export function listingProblems(d: ListingDraft): ListingProblem[] {
  const problems: ListingProblem[] = [];
  if (d.photos.length < rules.photosMin) problems.push("photos");
  const title = d.title.trim();
  if (title.length < 3 || title.length > 60) problems.push("title");
  if (!d.category) problems.push("category");
  const price = parsePrice(d.price);
  if (price === null || price < rules.priceMinBob || price > rules.priceMaxBob) problems.push("price");
  if (!d.zone) problems.push("zone");
  if (needsDefect(d.condition) && d.defect.trim().length < 3) problems.push("defect");
  const description = d.description.trim();
  if (description.length < 10 || description.length > 1000) problems.push("description");
  if (hasContactInfo(title) || hasContactInfo(description) || hasContactInfo(d.defect)) problems.push("contact");
  return problems;
}
