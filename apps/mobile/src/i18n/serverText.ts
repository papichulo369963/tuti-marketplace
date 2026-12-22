// The server writes categories, product conditions and dates in Spanish. This turns those
// fixed words into English when the app is in English; what people write is never changed.
const WORDS: Record<string, string> = {
  Celulares: "Phones",
  Audio: "Audio",
  Computación: "Computers",
  Hogar: "Home",
  Moda: "Fashion",
  Calzado: "Shoes",
  Belleza: "Beauty",
  Deportes: "Sports",
  Nuevo: "New",
  "Usado · como nuevo": "Used · like new",
  "Usado · buen estado": "Used · good condition",
  "Para repuesto": "For parts",
  "recién publicado": "just listed",
};

const MONTHS: Record<string, string> = {
  ene: "Jan", feb: "Feb", mar: "Mar", abr: "Apr", may: "May", jun: "Jun",
  jul: "Jul", ago: "Aug", sep: "Sep", oct: "Oct", nov: "Nov", dic: "Dec",
};

export function serverText(language: "es" | "en", text: string): string {
  if (language === "es") return text;
  if (WORDS[text]) return WORDS[text];
  const ago = /^hace (\d+) (min|h|días?)$/.exec(text);
  if (ago) return `${ago[1]} ${ago[2].startsWith("d") ? (ago[1] === "1" ? "day" : "days") : ago[2]} ago`;
  // "22 dic 2026, 14:05" or "dic 2026"
  return text.replace(/^(\d{1,2} )?([a-z]{3})( \d{4}(?:, \d{2}:\d{2})?)$/, (all, day = "", month, rest) =>
    MONTHS[month] ? `${day}${MONTHS[month]}${rest}` : all);
}
