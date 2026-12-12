// App text in plain Spanish (default language). Every key here must exist in en.ts.
// Never use words about the payment technology: users see "Pago protegido" and bolivianos.
export const es = {
  "tab.discover": "Descubrir",
  "tab.orders": "Pedidos",
  "tab.settings": "Ajustes",

  "discover.forYou": "Para ti",
  "discover.seeProduct": "Ver producto",
  "discover.empty.title": "Ya viste todo por ahora",
  "discover.empty.body": "Vuelve más tarde o prueba otra categoría.",
  "discover.hint": "Desliza hacia arriba para ver más",

  "badge.protected": "Pago protegido",
  "badge.reserved": "Reservado",

  "product.condition": "Estado",
  "product.description": "Descripción",
  "product.details": "Detalles",
  "product.defects": "Lo que debes saber",
  "product.seller": "Vendedor",
  "product.sales": "{count} ventas",
  "product.responds": "Responde en {time}",
  "product.delivery": "Entrega",
  "product.inHand": "En mano en {zone}",
  "product.sellerShips": "Envío del vendedor · {amount}",
  "product.youPay": "Pagas {amount} con Pago protegido",
  "product.protectedNote": "Tu dinero queda guardado hasta que tengas el producto en tus manos.",
  "product.buy": "Comprar",
  "product.unavailable": "Este producto ya no está disponible",

  "settings.title": "Ajustes",
  "settings.language": "Idioma",
  "settings.language.es": "Español",
  "settings.language.en": "English",
  "settings.data": "Datos",
  "settings.data.preview": "Datos de prueba dentro de la app (sin servidor)",
  "settings.data.server": "Conectada al servidor de Tuti",

  "common.back": "Volver",
  "common.retry": "Intentar de nuevo",
  "common.loading": "Cargando…",
  "error.generic": "Algo salió mal. Inténtalo de nuevo.",
  "error.offline": "No pudimos conectarnos. Revisa tu internet.",
} as const;

export type MessageKey = keyof typeof es;
