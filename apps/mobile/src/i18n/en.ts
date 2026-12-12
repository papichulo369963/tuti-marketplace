// App text in English (optional language, chosen in Settings).
import type { MessageKey } from "./es";

export const en: Record<MessageKey, string> = {
  "tab.discover": "Discover",
  "tab.orders": "Orders",
  "tab.settings": "Settings",

  "discover.forYou": "For you",
  "discover.seeProduct": "See product",
  "discover.empty.title": "You've seen everything for now",
  "discover.empty.body": "Come back later or try another category.",
  "discover.hint": "Swipe up to see more",

  "badge.protected": "Protected payment",
  "badge.reserved": "Reserved",

  "product.condition": "Condition",
  "product.description": "Description",
  "product.details": "Details",
  "product.defects": "Good to know",
  "product.seller": "Seller",
  "product.sales": "{count} sales",
  "product.responds": "Replies in {time}",
  "product.delivery": "Delivery",
  "product.inHand": "In person in {zone}",
  "product.sellerShips": "Seller ships · {amount}",
  "product.youPay": "You pay {amount} with Protected payment",
  "product.protectedNote": "Your money is held until the product is in your hands.",
  "product.buy": "Buy",
  "product.unavailable": "This product is no longer available",

  "settings.title": "Settings",
  "settings.language": "Language",
  "settings.language.es": "Español",
  "settings.language.en": "English",
  "settings.data": "Data",
  "settings.data.preview": "Test data inside the app (no server)",
  "settings.data.server": "Connected to the Tuti server",

  "common.back": "Back",
  "common.retry": "Try again",
  "common.loading": "Loading…",
  "error.generic": "Something went wrong. Please try again.",
  "error.offline": "We couldn't connect. Check your internet.",
};
