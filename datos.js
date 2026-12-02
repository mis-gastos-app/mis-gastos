// Categorías e items iniciales, sacados del Excel «Presupuesto Mensual».
// Se cargan solo la primera vez; después todo se edita desde la app.
window.DATOS_INICIALES = {
  categorias: [
    ["gustitos", "Gustitos", "🍔"],
    ["mercado", "Mercado", "🛒"],
    ["transporte", "Transporte", "🚕"],
    ["casa", "Casa", "🏠"],
    ["servicios", "Servicios", "💡"],
    ["salud", "Salud", "💊"],
    ["belleza", "Belleza", "💅"],
    ["deporte", "Gym y baile", "💃"],
    ["salidas", "Salidas", "🎬"],
    ["compras", "Compras", "🛍️"],
    ["regalos", "Regalos", "🎁"],
    ["estudios", "Estudios", "🎓"],
    ["deudas", "Deudas", "💳"],
    ["viajes", "Viajes", "✈️"],
    ["otros", "Otros", "📦"],
  ],
  items: {
    gustitos: [["KFC", "🍔"], ["Pollo a la brasa", "🍗"], ["Chicharrón", "🥪"], ["Sushi", "🍣"], ["Makis", "🍣"],
      ["Starbucks", "☕"], ["McDonald's", "🍟"], ["Hamburguesa", "🍔"], ["Alfajores", "🍪"], ["Trago", "🍹"],
      ["Yuquitas", "🍟"], ["Almuerzo", "🍱"], ["Pan con pollo y jugo", "🥪"], ["Mil hojas", "🍰"], ["Delivery", "🛵"]],
    mercado: [["Mercado", "🥬"], ["Despensa", "🧺"], ["Comida de la semana", "🍲"], ["Huevos", "🥚"], ["Yogurt", "🥛"],
      ["Leche de almendras", "🥛"], ["Salmón", "🐟"], ["Granola", "🥣"], ["Pan", "🥖"], ["Frutas", "🍓"]],
    transporte: [["Taxi", "🚕"], ["Mototaxi", "🛺"], ["Bus", "🚌"]],
    casa: [["Renta", "🏠"], ["Limpieza", "🧽"], ["Detergente", "🧴"], ["Mejora del hogar", "🛠️"], ["Organizador", "🗂️"],
      ["Foco", "💡"], ["Toalla", "🛁"]],
    servicios: [["Luz", "💡"], ["Agua", "💧"], ["Celular", "📱"], ["Recarga de celular", "📶"], ["Internet", "🌐"],
      ["Spotify", "🎧"], ["TV suscripción", "📺"]],
    salud: [["Farmacia", "💊"], ["Medicinas", "💊"], ["Vitaminas", "🌿"], ["Psicóloga", "🧠"], ["Terapia", "🫶"],
      ["Clínica / Dentista", "🦷"], ["Exámenes médicos", "🩺"], ["Podóloga", "🦶"], ["Proteína en polvo", "🥤"],
      ["Masajes", "💆‍♀️"]],
    belleza: [["Salón de belleza", "💇‍♀️"], ["Corte de cabello", "✂️"], ["Skin care", "🧴"], ["Maquillaje", "💄"],
      ["Champú", "🧴"], ["Crema", "🧴"], ["Perfumería", "🌸"], ["Desodorante", "🌸"]],
    deporte: [["Smart Fit", "🏋️‍♀️"], ["Baile", "💃"]],
    salidas: [["Cine", "🎬"], ["Conciertos / obras", "🎭"], ["Salidas a bailar", "🪩"], ["Karaoke", "🎤"]],
    compras: [["Ropa", "👗"], ["Ropa interior", "🩱"], ["Temu", "📦"], ["Bazar", "🛍️"], ["Accesorios de celular", "🔌"]],
    regalos: [["Regalo", "🎁"]],
    estudios: [["Maestría", "🎓"], ["Fotocopias", "📄"]],
    deudas: [["Tarjeta de crédito", "💳"], ["Seguro desgravamen", "🛡️"]],
    viajes: [["Vuelos", "✈️"], ["Estancia", "🏨"], ["Souvenirs", "🧸"], ["Maletas", "🧳"]],
    otros: [["Retiro de efectivo", "💵"], ["Impuesto", "🧾"], ["Abogado", "⚖️"]],
  },
  // Items que se ven en «Lo que más usas» mientras todavía no hay historial.
  frecuentes: ["Taxi", "Pollo a la brasa", "Mercado", "Starbucks", "KFC", "Farmacia"],
};

// Colores de cada categoría en el Resumen (cuadritos de la leyenda, círculo y torres).
// Tonos suaves que combinan, en un orden que alterna colores para que se distingan. Más de 12 → vuelve a empezar.
window.COLORES = [
  "#F28CBF", // fucsia suave       → Gustitos
  "#9EDDC8", // verde menta        → Mercado
  "#F5D982", // amarillo bebé      → Transporte
  "#BBA6EE", // lila suave         → Casa
  "#9FCDF2", // celeste cielo      → Servicios
  "#E9839C", // cereza suave       → Salud
  "#F7BED3", // rosado bebé        → Belleza
  "#A986B3", // ciruela suave      → Gym y baile
  "#F7BE98", // durazno            → Salidas
  "#D3A6CC", // malva              → Compras
  "#E8D6AE", // champán            → Regalos
  "#E3B9B4", // rosa palo          → Estudios
];

window.EMOJIS = ["🍔", "🍗", "🍟", "🍕", "🍣", "🍱", "🥪", "🍰", "🍪", "☕", "🧋", "🍹", "🥤", "🍦", "🥬", "🍓",
  "🥚", "🥛", "🐟", "🧺", "🚕", "🛺", "🚌", "🚗", "✈️", "🏠", "🧽", "🛠️", "💡", "💧", "📱", "🌐", "🎧", "📺",
  "💊", "🩺", "🦷", "🧠", "💆‍♀️", "💅", "💇‍♀️", "💄", "🧴", "🌸", "👗", "👠", "🛍️", "🎁", "🎓", "📄", "💳",
  "🛡️", "🎬", "🎭", "🪩", "🎤", "🏋️‍♀️", "💃", "🐶", "🌿", "💵", "🧾", "📦", "⭐"];
