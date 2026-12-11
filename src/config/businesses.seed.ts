/**
 * Seed de los negocios aliados de "De Aquí a Tu Mesa".
 *
 * Es la ÚNICA fuente de verdad para los datos iniciales:
 *   - `npm run db:seed:sql`   → genera supabase/seed.sql
 *   - `npm run prompts`       → genera /materiales/negocios/<slug>/prompts-imagenes.md
 *   - Sin Supabase configurado, la tienda lee estos datos directamente (modo demo).
 *
 * Todo lo marcado con `// PLACEHOLDER` es contenido de ejemplo inventado que hay
 * que reemplazar con el material real de cada negocio (ver MATERIALES_PENDIENTES.md).
 * Precios en pesos colombianos (COP).
 */
import type { BusinessTheme, OpeningHours, PaymentInfo, PaymentMethod } from "@/types/domain";
import type { IngredientKey } from "./ingredients";

export interface SeedOption {
  group: string;
  name: string;
  extraPrice?: number;
  required?: boolean;
  maxSelect?: number;
}

export interface SeedProduct {
  name: string;
  description: string;
  /** Tipo en inglés para el prompt de imagen ("burger", "pizza"...) */
  productType: string;
  price: number;
  bgColor: string;
  featured?: boolean;
  available?: boolean;
  floating: IngredientKey[];
  options?: SeedOption[];
  placeholder?: boolean;
}

export interface SeedCategory {
  name: string;
  products: SeedProduct[];
}

export interface SeedBusiness {
  slug: string;
  name: string;
  tagline: string;
  brandPhrase: string;
  /** Palabra de la frase que se resalta con el recuadro de color */
  brandHighlight: string;
  category: BusinessCategory;
  description: string;
  theme: BusinessTheme;
  /** Ícono cuadrado (tarjetas, avatares) */
  logo?: string;
  phone: string;
  whatsapp: string;
  address: string;
  isOpen: boolean;
  openingHours: OpeningHours;
  avgPrepMinutes: number;
  minOrder: number;
  paymentInfo: PaymentInfo;
  acceptedPaymentMethods: PaymentMethod[];
  categories: SeedCategory[];
  /** Campos que siguen siendo de ejemplo (alimenta MATERIALES_PENDIENTES.md) */
  placeholderFields: string[];
}

export const BUSINESS_CATEGORIES = {
  hamburguesas: { label: "Hamburguesas", emoji: "🍔" },
  pizza: { label: "Pizza", emoji: "🍕" },
  arabe: { label: "Árabe", emoji: "🥙" },
  postres: { label: "Postres", emoji: "🍰" },
  criolla: { label: "Criolla", emoji: "🫓" },
  pollo: { label: "Pollo", emoji: "🍗" },
  bebidas: { label: "Bebidas", emoji: "🥤" },
} as const;
export type BusinessCategory = keyof typeof BUSINESS_CATEGORIES;

const ALL_METHODS: PaymentMethod[] = ["efectivo_cop", "pago_movil", "zelle", "binance", "efectivo_usd", "efectivo_bs"];

/** Horario igual todos los días */
function everyDay(open: string, close: string, closedOn: (keyof OpeningHours)[] = []): OpeningHours {
  const days: (keyof OpeningHours)[] = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];
  return Object.fromEntries(
    days.map((d) => [d, closedOn.includes(d) ? [] : [[open, close]]]),
  ) as OpeningHours;
}

// PLACEHOLDER: datos de pago de ejemplo, reemplazar con los reales de cada negocio
function demoPayment(holder: string, phone: string): PaymentInfo {
  return {
    pago_movil: { bank: "Banco de Venezuela (0102)", phone, id_number: "V-00.000.000", holder },
    zelle: { email: "pagos@ejemplo.com", holder },
    binance: { pay_id: "000000000", holder },
  };
}

// Extras del menú real de Épico Burger (página "Adicionales")
const ADICIONALES: SeedOption[] = [
  { group: "Adicionales", name: "Huevo", extraPrice: 2000, maxSelect: 7 },
  { group: "Adicionales", name: "Maíz", extraPrice: 2000, maxSelect: 7 },
  { group: "Adicionales", name: "Tocineta", extraPrice: 5000, maxSelect: 7 },
  { group: "Adicionales", name: "Cebolla caramelizada", extraPrice: 4000, maxSelect: 7 },
  { group: "Adicionales", name: "Salsa de champiñones", extraPrice: 8000, maxSelect: 7 },
  { group: "Adicionales", name: "Fondue de queso cheddar", extraPrice: 6000, maxSelect: 7 },
];
const PROTEINA: SeedOption[] = [
  { group: "Proteína", name: "Carne", required: true },
  { group: "Proteína", name: "Pollo", required: true },
];
const CHORIZO: SeedOption[] = [
  { group: "Tipo de chorizo", name: "Parrillero", required: true },
  { group: "Tipo de chorizo", name: "Ahumado", required: true },
];

/**
 * Los negocios de ejemplo se escribieron en USD; la plataforma trabaja en COP
 * (como el menú real de Épico). Se convierten a una tasa de referencia y se
 * redondean a 500. PLACEHOLDER: se reemplazan con sus menús reales.
 */
const USD_TO_COP = 4000;
const toCop = (usd: number) => Math.round((usd * USD_TO_COP) / 500) * 500;
function placeholderInCop(b: SeedBusiness): SeedBusiness {
  return {
    ...b,
    minOrder: toCop(b.minOrder),
    categories: b.categories.map((c) => ({
      ...c,
      products: c.products.map((p) => ({
        ...p,
        price: toCop(p.price),
        options: p.options?.map((o) => ({ ...o, extraPrice: o.extraPrice ? toCop(o.extraPrice) : 0 })),
      })),
    })),
  };
}

const RAW_BUSINESSES: SeedBusiness[] = [
  // ---------------------------------------------------------------------------
  // 1. ÉPICO BURGER — menú REAL (materiales/negocios/epico-burger/Tu Menu Epico Burger.pdf)
  //    Precios en pesos colombianos (COP), tal cual el menú.
  // ---------------------------------------------------------------------------
  {
    slug: "epico-burger",
    name: "Épico Burger",
    tagline: "Hamburguesas a la parrilla",
    brandPhrase: "Cada mordida, una hazaña",
    brandHighlight: "hazaña",
    category: "hamburguesas",
    description: "Hamburguesas, choripanes y papas cargadas a la parrilla. Todas con papas a la francesa.",
    theme: {
      primary: "#F2B705", secondary: "#1A1A1A", accent: "#E85D04", background: "#0D0A07", text: "#FFF8E1",
      hero_effect: "embers",
      wordmark: "/businesses/epico-burger/logo-claro.webp",
      wordmark_on_light: "/businesses/epico-burger/logo-oscuro.webp",
    },
    logo: "/businesses/epico-burger/icono.webp",
    phone: "+58 414-000-0001", // PLACEHOLDER
    whatsapp: "584140000001", // PLACEHOLDER
    address: "La Grita, Táchira", // PLACEHOLDER: dirección exacta
    isOpen: true,
    openingHours: everyDay("17:00", "23:30", ["mon"]), // PLACEHOLDER
    avgPrepMinutes: 20,
    minOrder: 0,
    paymentInfo: demoPayment("Épico Burger", "0414-0000001"), // PLACEHOLDER
    acceptedPaymentMethods: ALL_METHODS,
    placeholderFields: ["teléfono", "dirección", "horario", "datos de pago", "precios de refrescos"],
    categories: [
      {
        name: "Hamburguesas",
        products: [
          {
            name: "Mini Burger", description: "100 gr de jugosa carne, en una cama de platanito triturado, queso americano, tocineta y papas a la francesa + jugo de néctar de fruta y huevito sorpresa.",
            productType: "kids mini cheeseburger with bacon", price: 25000, bgColor: "#FF8C1A",
            floating: ["plantain", "cheese", "bacon", "potato"], options: ADICIONALES,
          },
          {
            name: "Nápoles", description: "150 gr de jugosa carne, rebanadas de tomate a la parrilla, hojas de albahaca fresca, queso mozzarella, lechuga y papas a la francesa.",
            productType: "caprese burger with mozzarella grilled tomato and basil", price: 25000, bgColor: "#E85D04",
            floating: ["tomato", "basil", "cheese", "lettuce"], options: ADICIONALES,
          },
          {
            name: "Hamburgo", description: "150 gr de jugosa carne o pollo, queso americano, huevo, tocineta, vegetales frescos y papas a la francesa.",
            productType: "burger with fried egg cheese and bacon", price: 27000, bgColor: "#D7263D",
            floating: ["egg", "bacon", "cheese", "lettuce", "onion"], options: [...PROTEINA, ...ADICIONALES],
          },
          {
            name: "Berlín", description: "150 gr de jugosa carne, queso mozzarella, queso cheddar, bañado en salsa de tocineta de la casa y papas a la francesa.",
            productType: "cheeseburger smothered in creamy bacon sauce", price: 28000, bgColor: "#FF6B00", featured: true,
            floating: ["bacon", "cheese", "sauce", "potato"], options: ADICIONALES,
          },
          {
            name: "Buenos Aires", description: "150 gr de jugosa carne en una deliciosa salsa blanca de champiñones y pimienta, tocineta, vegetales frescos y papas a la francesa.",
            productType: "burger with creamy mushroom pepper sauce", price: 30000, bgColor: "#F48C06",
            floating: ["mushroom", "bacon", "lettuce", "tomato"], options: ADICIONALES,
          },
          {
            name: "Dublín", description: "150 gr de jugosa carne marinada y flameada en whisky, tocineta tostada, jamón ahumado, queso americano, cebolla grille, vegetales frescos y papas a la francesa.",
            productType: "whisky glazed burger with bacon and smoked ham", price: 30000, bgColor: "#C1121F", featured: true,
            floating: ["bacon", "ham", "onion", "cheese", "lettuce"], options: ADICIONALES,
          },
          {
            name: "Montreal", description: "200 gr de chuleta ahumada, en una cama de platanito triturado, cebolla caramelizada con salsa BBQ, queso mozzarella, lechuga, tomate y papas a la francesa.",
            productType: "smoked pork chop burger with bbq caramelized onion", price: 30000, bgColor: "#FF9E00",
            floating: ["plantain", "onion", "tomato", "lettuce", "cheese"], options: ADICIONALES,
          },
          {
            name: "Londres", description: "150 gr de croqueta de pollo crispy bañado en fondue de queso cheddar, chips de tocineta tostada, maíz, vegetales frescos y papas a la francesa.",
            productType: "crispy chicken burger drenched in cheddar fondue with bacon bits and corn", price: 35000, bgColor: "#FFA31A", featured: true,
            floating: ["cheese", "corn", "bacon", "lettuce"], options: ADICIONALES,
          },
          {
            name: "Manhattan", description: "250 gr de pechuga crispy bañado en una deliciosa salsa Chick-Fil-A, doble tocineta crujiente, vegetales frescos y papas a la francesa.",
            productType: "crispy chicken breast burger with honey mustard sauce and double bacon", price: 35000, bgColor: "#DC2F02",
            floating: ["chicken", "bacon", "sauce", "lettuce"], options: ADICIONALES,
          },
          {
            name: "Rosario", description: "100 gr de pechuga al grill, 100 gr de carne de res al grill, chorizo parrillero, todo bañado en el auténtico chimichurri, vegetales frescos y papas a la francesa.",
            productType: "mixed grill burger with chicken beef and chorizo in chimichurri", price: 38000, bgColor: "#E85D04", featured: true,
            floating: ["parsley", "sausage", "garlic", "chili", "lettuce"], options: ADICIONALES,
          },
          {
            name: "Nueva York", description: "300 gr de jugosa carne, doble queso cheddar, doble tocineta caramelizada y papas a la francesa.",
            productType: "double cheeseburger with double caramelized bacon", price: 38000, bgColor: "#D00000", featured: true,
            floating: ["cheese", "bacon", "beef", "potato"], options: ADICIONALES,
          },
          {
            name: "Chicago", description: "300 gr de jugosa carne o pollo, doble queso americano, doble tocineta, huevo, vegetales frescos y papas a la francesa.",
            productType: "towering double cheeseburger with bacon and egg", price: 40000, bgColor: "#FFB000", featured: true,
            floating: ["cheese", "bacon", "lettuce", "tomato", "onion", "egg"], options: [...PROTEINA, ...ADICIONALES],
          },
        ],
      },
      {
        name: "Choripanes",
        products: [
          {
            name: "Córdoba", description: "Pan brioche, 200 gr de chorizo, chimichurri, queso mozzarella y papas a la francesa.",
            productType: "choripan chorizo sandwich in brioche with chimichurri and melted mozzarella", price: 30000, bgColor: "#E85D04",
            floating: ["sausage", "parsley", "cheese", "potato"], options: [...CHORIZO, ...ADICIONALES],
          },
          {
            name: "Roma", description: "Pan brioche, 200 gr de chorizo, queso mozzarella, tomates a la parrilla, pesto y papas a la francesa.",
            productType: "choripan chorizo sandwich with mozzarella grilled tomato and pesto", price: 30000, bgColor: "#D7263D",
            floating: ["sausage", "tomato", "basil", "cheese"], options: [...CHORIZO, ...ADICIONALES],
          },
          {
            name: "Oklahoma", description: "Pan brioche, 200 gr de chorizo, cebolla caramelizada, queso cheddar, chips de tocineta y papas a la francesa.",
            productType: "choripan chorizo sandwich with cheddar caramelized onion and bacon bits", price: 30000, bgColor: "#FF9E00",
            floating: ["sausage", "onion", "cheese", "bacon"], options: [...CHORIZO, ...ADICIONALES],
          },
        ],
      },
      {
        name: "Combos y papas",
        products: [
          {
            name: "Promo Mini Box", description: "4 mini burgers de carne, queso, tocineta y vegetales + papas a la francesa con queso fundido y tocineta.",
            productType: "box of four mini cheeseburgers with loaded fries", price: 50000, bgColor: "#F48C06",
            floating: ["cheese", "bacon", "lettuce", "potato"],
          },
          {
            name: "Papas Épico", description: "300 gr de papas a la francesa, fondue de queso cheddar, tocineta y maíz.",
            productType: "loaded french fries with cheddar fondue bacon and corn", price: 25000, bgColor: "#FFB000",
            floating: ["potato", "cheese", "bacon", "corn"],
            options: [
              { group: "Agrégale proteína", name: "Pollo crispy", extraPrice: 7000 },
              { group: "Agrégale proteína", name: "Chuleta", extraPrice: 7000 },
              { group: "Agrégale proteína", name: "Carne", extraPrice: 7000 },
              { group: "Agrégale proteína", name: "Chorizo", extraPrice: 7000 },
              { group: "Agrégale proteína", name: "Todas las proteínas", extraPrice: 40000 },
            ],
          },
          {
            name: "Nuggets Kids", description: "240 gr de papas a la francesa, 4 nuggets de pollo, jugo de néctar de fruta y huevito sorpresa.",
            productType: "kids meal chicken nuggets with french fries", price: 25000, bgColor: "#FF8C1A",
            floating: ["chicken", "potato"],
          },
          {
            name: "Nuggets Épico", description: "240 gr de papas a la francesa y 4 nuggets de pollo.",
            productType: "chicken nuggets with french fries", price: 20000, bgColor: "#E85D04",
            floating: ["chicken", "potato"],
          },
          {
            name: "Servicio de Papas", description: "Porción de papas a la francesa.",
            productType: "portion of golden french fries", price: 12000, bgColor: "#FFA31A",
            floating: ["potato"],
          },
        ],
      },
      {
        name: "Bebidas",
        products: [
          {
            name: "Refresco", description: "Refresco frío.", productType: "soda bottle", price: 4000, bgColor: "#9B2226", floating: ["ice"], placeholder: true, // PLACEHOLDER: precios no vienen en el menú
            options: [
              { group: "Tamaño", name: "Personal", required: true },
              { group: "Tamaño", name: "1 litro", extraPrice: 3000, required: true }, // PLACEHOLDER
              { group: "Tamaño", name: "2 litros", extraPrice: 6000, required: true }, // PLACEHOLDER
            ],
          },
          { name: "Nestea", description: "Té frío Nestea.", productType: "iced tea bottle", price: 5000, bgColor: "#C68B59", floating: ["lemon", "ice"], placeholder: true }, // PLACEHOLDER: precio
          {
            name: "Jugo Natural", description: "Jugo natural en agua.", productType: "fresh fruit juice glass with lime slice", price: 12000, bgColor: "#E5383B",
            floating: ["strawberry", "blackberry", "lemon", "mint", "ice"],
            options: [
              { group: "Sabor", name: "Mora", required: true },
              { group: "Sabor", name: "Fresa", required: true },
              { group: "Sabor", name: "Parchita", required: true },
              { group: "Sabor", name: "Limonada", required: true },
              { group: "Sabor", name: "Limonada con hierbabuena", required: true },
            ],
          },
          {
            name: "Jugo en Leche", description: "Batido de fruta natural en leche.", productType: "creamy fruit milkshake glass", price: 14000, bgColor: "#F28482",
            floating: ["strawberry", "blackberry", "cream"],
            options: [
              { group: "Sabor", name: "Mora", required: true },
              { group: "Sabor", name: "Fresa", required: true },
            ],
          },
          { name: "Limonada de Coco", description: "Limonada cremosa de coco.", productType: "creamy coconut lemonade glass", price: 15000, bgColor: "#95D5B2", floating: ["coconut", "lemon", "ice"] },
          { name: "Cerezada", description: "Bebida frapé de cereza.", productType: "frozen cherry slush drink glass", price: 15000, bgColor: "#9B2226", floating: ["cherry", "ice"] },
          { name: "Frappuccino", description: "Café frapé cremoso.", productType: "iced coffee frappuccino with whipped cream", price: 10000, bgColor: "#6F4E37", floating: ["coffee", "cream", "ice"] },
        ],
      },
      {
        name: "Cócteles",
        products: [
          {
            name: "Mojito", description: "Mojito preparado al momento.", productType: "mojito cocktail glass with lime and mint", price: 14000, bgColor: "#52B788",
            floating: ["lemon", "mint", "ice"],
            options: [
              { group: "Sabor", name: "Clásico", required: true },
              { group: "Sabor", name: "Mora", required: true },
              { group: "Sabor", name: "Parchita", required: true },
            ],
          },
          {
            name: "Daiquirí", description: "Daiquirí frapé de fruta.", productType: "frozen fruit daiquiri cocktail glass", price: 14000, bgColor: "#E63946",
            floating: ["strawberry", "passionfruit", "ice"],
            options: [
              { group: "Sabor", name: "Fresa", required: true },
              { group: "Sabor", name: "Parchita", required: true },
            ],
          },
          { name: "Piña Colada", description: "Piña, coco y frapé cremoso.", productType: "pina colada cocktail glass with pineapple wedge", price: 15000, bgColor: "#FFD60A", floating: ["pineapple", "coconut", "ice"] },
        ],
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // 2. NONNA PIZZA — PLACEHOLDER completo
  // ---------------------------------------------------------------------------
  {
    slug: "nonna-pizza",
    name: "Nonna Pizza",
    tagline: "Pizza artesanal al horno de leña",
    brandPhrase: "Hecha con el amor de la nonna",
    brandHighlight: "amor",
    category: "pizza",
    description: "Masa madre de 48 horas, salsa de tomate casera y quesos del páramo.",
    theme: { primary: "#D7263D", secondary: "#FFF3E0", accent: "#2E933C", background: "#140A0B", text: "#FFF3E0" },
    phone: "+58 414-000-0002",
    whatsapp: "584140000002",
    address: "Av. Principal, frente a la plaza, La Grita",
    isOpen: true,
    openingHours: everyDay("12:00", "22:30"),
    avgPrepMinutes: 25,
    minOrder: 5,
    paymentInfo: demoPayment("Nonna Pizza", "0414-0000002"),
    acceptedPaymentMethods: ALL_METHODS,
    placeholderFields: ["todo"],
    categories: [
      {
        name: "Pizzas",
        products: [
          {
            name: "La Margarita", description: "Salsa de tomate casera, mozzarella fresca y albahaca.", productType: "margherita pizza", price: 7, bgColor: "#D7263D", featured: true,
            floating: ["tomato", "basil", "cheese"],
            options: [
              { group: "Tamaño", name: "Personal (25 cm)", required: true },
              { group: "Tamaño", name: "Mediana (33 cm)", extraPrice: 4, required: true },
              { group: "Tamaño", name: "Familiar (40 cm)", extraPrice: 8, required: true },
              { group: "Extras", name: "Borde relleno de queso", extraPrice: 2, maxSelect: 3 },
              { group: "Extras", name: "Extra queso", extraPrice: 1.5, maxSelect: 3 },
            ],
          },
          {
            name: "Pepperoni Lover", description: "Doble pepperoni, mozzarella y orégano.", productType: "pepperoni pizza", price: 9, bgColor: "#9E2A2B", featured: true,
            floating: ["pepperoni", "cheese", "chili"],
            options: [
              { group: "Tamaño", name: "Personal (25 cm)", required: true },
              { group: "Tamaño", name: "Mediana (33 cm)", extraPrice: 4, required: true },
              { group: "Tamaño", name: "Familiar (40 cm)", extraPrice: 8, required: true },
              { group: "Extras", name: "Borde relleno de queso", extraPrice: 2, maxSelect: 2 },
            ],
          },
          {
            name: "La Andina", description: "Jamón, maíz tierno, queso ahumado y champiñones.", productType: "ham corn and mushroom pizza", price: 10, bgColor: "#E09F3E", featured: true,
            floating: ["ham", "corn", "mushroom", "cheese"],
            options: [
              { group: "Tamaño", name: "Personal (25 cm)", required: true },
              { group: "Tamaño", name: "Mediana (33 cm)", extraPrice: 4, required: true },
              { group: "Tamaño", name: "Familiar (40 cm)", extraPrice: 8, required: true },
            ],
          },
          {
            name: "Cuatro Quesos", description: "Mozzarella, queso de año, parmesano y queso azul.", productType: "four cheese pizza", price: 10, bgColor: "#F4D35E",
            floating: ["cheese", "basil"],
            options: [
              { group: "Tamaño", name: "Personal (25 cm)", required: true },
              { group: "Tamaño", name: "Mediana (33 cm)", extraPrice: 4, required: true },
              { group: "Tamaño", name: "Familiar (40 cm)", extraPrice: 8, required: true },
            ],
          },
        ],
      },
      {
        name: "Pastas",
        products: [
          { name: "Lasaña de la Nonna", description: "Capas de pasta, boloñesa, bechamel y queso gratinado.", productType: "lasagna portion", price: 8, bgColor: "#BC4749", floating: ["tomato", "cheese", "basil"] },
          { name: "Spaghetti al Pesto", description: "Pesto de albahaca fresca, parmesano y nueces.", productType: "spaghetti with pesto", price: 7, bgColor: "#386641", floating: ["basil", "garlic", "cheese"] },
        ],
      },
      {
        name: "Bebidas",
        products: [
          { name: "Refresco 1,5 L", description: "Coca-Cola, Pepsi o Frescolita.", productType: "soda bottle", price: 2.5, bgColor: "#9B2226", floating: ["ice"] },
        ],
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // 3. AL MEDINA — comida árabe — PLACEHOLDER completo
  // ---------------------------------------------------------------------------
  {
    slug: "al-medina",
    name: "Al Medina",
    tagline: "Shawarma y sabores del Medio Oriente",
    brandPhrase: "El sabor que viaja hasta tu mesa",
    brandHighlight: "viaja",
    category: "arabe",
    description: "Shawarmas al trompo, falafel crujiente y platos árabes como en casa de la abuela libanesa.",
    theme: { primary: "#1B998B", secondary: "#F4E9CD", accent: "#E9C46A", background: "#08110F", text: "#F4E9CD" },
    phone: "+58 414-000-0003",
    whatsapp: "584140000003",
    address: "Carrera 4, Sector El Mirador, La Grita",
    isOpen: true,
    openingHours: everyDay("11:00", "22:00"),
    avgPrepMinutes: 15,
    minOrder: 3,
    paymentInfo: demoPayment("Al Medina", "0414-0000003"),
    acceptedPaymentMethods: ALL_METHODS,
    placeholderFields: ["todo"],
    categories: [
      {
        name: "Shawarmas",
        products: [
          {
            name: "Shawarma de Pollo", description: "Pollo al trompo, salsa de ajo, tomate, pepinillo y papitas en pan árabe.", productType: "chicken shawarma wrap", price: 5, bgColor: "#1B998B", featured: true,
            floating: ["garlic", "tomato", "pickle", "pita"],
            options: [
              { group: "Extras", name: "Extra pollo", extraPrice: 1.5, maxSelect: 2 },
              { group: "Extras", name: "Queso", extraPrice: 0.8, maxSelect: 1 },
              { group: "Quitar", name: "Sin ajo", maxSelect: 2 },
              { group: "Quitar", name: "Sin pepinillo", maxSelect: 2 },
            ],
          },
          {
            name: "Shawarma Mixto", description: "Pollo y carne al trompo con tahini, ensalada fresca y salsa de ajo.", productType: "mixed meat shawarma wrap", price: 6.5, bgColor: "#E76F51", featured: true,
            floating: ["tomato", "onion", "lettuce", "garlic"],
            options: [
              { group: "Extras", name: "Extra carne", extraPrice: 1.5, maxSelect: 2 },
              { group: "Picante", name: "Con ají", maxSelect: 1 },
            ],
          },
          { name: "Falafel Wrap", description: "Falafel de garbanzo, hummus, tomate y hierbabuena.", productType: "falafel wrap", price: 5, bgColor: "#6A994E", featured: true, floating: ["chickpea", "mint", "tomato", "lemon"] },
        ],
      },
      {
        name: "Platos",
        products: [
          { name: "Plato Árabe", description: "Kibbe, tabule, hummus, falafel y pan pita.", productType: "middle eastern platter", price: 9, bgColor: "#E9C46A", floating: ["chickpea", "mint", "lemon", "olive"] },
          { name: "Kibbe Frito x3", description: "Croquetas de trigo y carne con especias.", productType: "fried kibbeh", price: 3.5, bgColor: "#A44A3F", floating: ["mint", "lemon"] },
          { name: "Hummus con Pita", description: "Crema de garbanzo con aceite de oliva y pimentón.", productType: "hummus bowl with pita", price: 4, bgColor: "#DDB892", floating: ["chickpea", "pita", "olive"] },
        ],
      },
      {
        name: "Bebidas",
        products: [
          { name: "Limonada con Hierbabuena", description: "Limonada frapé con hierbabuena fresca.", productType: "mint lemonade glass", price: 2, bgColor: "#95D5B2", floating: ["lemon", "mint", "ice"] },
        ],
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // 4. DULCE PÁRAMO — postres y café — PLACEHOLDER completo
  // ---------------------------------------------------------------------------
  {
    slug: "dulce-paramo",
    name: "Dulce Páramo",
    tagline: "Postres andinos y café de altura",
    brandPhrase: "Lo más dulce de los Andes",
    brandHighlight: "dulce",
    category: "postres",
    description: "Fresas de nuestra tierra, tortas caseras y café tachirense recién colado.",
    theme: { primary: "#E07A9F", secondary: "#FFF0F3", accent: "#8D5B4C", background: "#140B0F", text: "#FFF0F3" },
    phone: "+58 414-000-0004",
    whatsapp: "584140000004",
    address: "Calle 5 con Carrera 2, Centro, La Grita",
    isOpen: true,
    openingHours: everyDay("09:00", "20:00"),
    avgPrepMinutes: 10,
    minOrder: 2,
    paymentInfo: demoPayment("Dulce Páramo", "0414-0000004"),
    acceptedPaymentMethods: ALL_METHODS,
    placeholderFields: ["todo"],
    categories: [
      {
        name: "Postres",
        products: [
          { name: "Fresas con Crema", description: "Fresas frescas de la zona con crema chantilly casera.", productType: "strawberries with whipped cream cup", price: 3.5, bgColor: "#E5383B", featured: true, floating: ["strawberry", "cream"], options: [{ group: "Toppings", name: "Leche condensada", extraPrice: 0.5, maxSelect: 3 }, { group: "Toppings", name: "Chocolate", extraPrice: 0.5, maxSelect: 3 }, { group: "Toppings", name: "Galleta triturada", extraPrice: 0.5, maxSelect: 3 }] },
          { name: "Cheesecake de Fresa", description: "Base de galleta, crema de queso y mermelada de fresa natural.", productType: "strawberry cheesecake slice", price: 4, bgColor: "#E07A9F", featured: true, floating: ["strawberry", "cream"] },
          { name: "Torta Tres Leches", description: "Bizcocho esponjoso bañado en tres leches y merengue.", productType: "tres leches cake slice", price: 3.5, bgColor: "#F2CC8F", featured: true, floating: ["cream", "cinnamon"] },
          { name: "Quesillo", description: "El clásico venezolano con caramelo.", productType: "venezuelan flan quesillo slice", price: 2.5, bgColor: "#C68B59", floating: ["caramel"] },
          { name: "Brownie con Helado", description: "Brownie tibio de chocolate con helado de vainilla.", productType: "chocolate brownie with vanilla ice cream", price: 4, bgColor: "#5E3023", floating: ["chocolate", "cream"] },
        ],
      },
      {
        name: "Café y bebidas calientes",
        products: [
          { name: "Café con Leche", description: "Café tachirense de altura con leche cremosa.", productType: "latte coffee cup", price: 1.5, bgColor: "#6F4E37", floating: ["coffee"] },
          { name: "Chocolate Caliente Andino", description: "Chocolate espeso con queso ahumado, como en el páramo.", productType: "hot chocolate mug", price: 2, bgColor: "#3E1F15", floating: ["chocolate", "cinnamon", "cheese"] },
        ],
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // 5. EL FOGÓN ANDINO — comida criolla — PLACEHOLDER completo
  // ---------------------------------------------------------------------------
  {
    slug: "el-fogon-andino",
    name: "El Fogón Andino",
    tagline: "Comida criolla y desayunos andinos",
    brandPhrase: "Sabor de casa, como el de mamá",
    brandHighlight: "casa",
    category: "criolla",
    description: "Pastelitos andinos, arepas de trigo y pizca como se hacen en Táchira.",
    theme: { primary: "#C8553D", secondary: "#F5E6CC", accent: "#588157", background: "#130C09", text: "#F5E6CC" },
    phone: "+58 414-000-0005",
    whatsapp: "584140000005",
    address: "Sector Los Cedros, La Grita",
    isOpen: true,
    openingHours: everyDay("06:30", "15:00"),
    avgPrepMinutes: 15,
    minOrder: 2,
    paymentInfo: demoPayment("El Fogón Andino", "0414-0000005"),
    acceptedPaymentMethods: ALL_METHODS,
    placeholderFields: ["todo"],
    categories: [
      {
        name: "Desayunos",
        products: [
          { name: "Pastelitos Andinos x3", description: "Masa de trigo crujiente rellena de carne, pollo o queso con arroz.", productType: "andean fried pastries pastelitos", price: 2.5, bgColor: "#C8553D", featured: true, floating: ["cheese", "chili"], options: [{ group: "Relleno", name: "Carne", required: true, maxSelect: 3 }, { group: "Relleno", name: "Pollo", required: true, maxSelect: 3 }, { group: "Relleno", name: "Queso con arroz", required: true, maxSelect: 3 }] },
          { name: "Arepa de Trigo Rellena", description: "Arepa andina de trigo con queso, jamón y mantequilla.", productType: "andean wheat arepa sandwich", price: 3.5, bgColor: "#DDA15E", featured: true, floating: ["cheese", "ham"] },
          { name: "Pizca Andina", description: "Caldo de papa, huevo, leche, cilantro y queso. Con arepa.", productType: "andean potato soup with egg", price: 4, bgColor: "#588157", featured: true, floating: ["cilantro", "egg", "potato", "cheese"] },
        ],
      },
      {
        name: "Almuerzos",
        products: [
          { name: "Pabellón Criollo", description: "Carne mechada, caraotas, arroz y tajadas.", productType: "venezuelan pabellon criollo plate", price: 7, bgColor: "#9C6644", floating: ["pepper", "onion"] },
          { name: "Mute Tachirense", description: "Sopa espesa de maíz pelado, carne y verduras.", productType: "hearty corn and meat soup", price: 6, bgColor: "#BC6C25", floating: ["corn", "potato", "cilantro"] },
        ],
      },
      {
        name: "Bebidas",
        products: [
          { name: "Chicha Andina", description: "Bebida tradicional de arroz fermentado, dulce y cremosa.", productType: "chicha rice drink glass", price: 1.5, bgColor: "#EDE0D4", floating: ["cinnamon", "ice"] },
          { name: "Café Negro", description: "Guayoyo o negrito, recién colado.", productType: "black coffee cup", price: 1, bgColor: "#3D2B1F", floating: ["coffee"] },
        ],
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // 6. POLLOS LA MONTAÑA — pollo en brasa — PLACEHOLDER completo
  // ---------------------------------------------------------------------------
  {
    slug: "pollos-la-montana",
    name: "Pollos La Montaña",
    tagline: "Pollo en brasa con leña",
    brandPhrase: "Dorado, jugoso y de aquí",
    brandHighlight: "jugoso",
    category: "pollo",
    description: "Pollo marinado 24 horas y asado a la brasa. Con yuca, ensalada y hallaquitas.",
    theme: { primary: "#E85D04", secondary: "#FFEDD8", accent: "#FFBA08", background: "#140A04", text: "#FFEDD8" },
    phone: "+58 414-000-0006",
    whatsapp: "584140000006",
    address: "Vía principal, Sector San Antonio, La Grita",
    isOpen: false,
    openingHours: everyDay("11:00", "21:00"),
    avgPrepMinutes: 20,
    minOrder: 3,
    paymentInfo: demoPayment("Pollos La Montaña", "0414-0000006"),
    acceptedPaymentMethods: ALL_METHODS,
    placeholderFields: ["todo"],
    categories: [
      {
        name: "Pollos",
        products: [
          { name: "Pollo Entero", description: "Pollo entero en brasa con 2 contornos.", productType: "whole roasted chicken", price: 12, bgColor: "#E85D04", featured: true, floating: ["chicken", "cassava", "lettuce"], options: [{ group: "Contornos", name: "Yuca", required: true, maxSelect: 2 }, { group: "Contornos", name: "Ensalada", required: true, maxSelect: 2 }, { group: "Contornos", name: "Papas", required: true, maxSelect: 2 }, { group: "Contornos", name: "Hallaquitas", required: true, maxSelect: 2 }] },
          { name: "Medio Pollo", description: "Medio pollo en brasa con 1 contorno.", productType: "half roasted chicken", price: 6.5, bgColor: "#DC2F02", featured: true, floating: ["chicken", "cassava"], options: [{ group: "Contorno", name: "Yuca", required: true }, { group: "Contorno", name: "Ensalada", required: true }, { group: "Contorno", name: "Papas", required: true }] },
          { name: "Cuarto de Pollo", description: "Cuarto de pollo con hallaquita.", productType: "quarter roasted chicken", price: 3.5, bgColor: "#F48C06", floating: ["chicken"] },
          { name: "Combo Familiar", description: "Pollo entero, yuca, ensalada, 4 hallaquitas y refresco 1,5 L.", productType: "family roasted chicken meal", price: 18, bgColor: "#FFBA08", featured: true, floating: ["chicken", "cassava", "lettuce", "tomato"] },
        ],
      },
      {
        name: "Contornos",
        products: [
          { name: "Yuca Frita", description: "Porción de yuca frita con guasacaca.", productType: "fried cassava sticks", price: 2, bgColor: "#E9C46A", floating: ["cassava", "avocado"] },
          { name: "Ensalada Rallada", description: "Repollo, zanahoria y aderezo de la casa.", productType: "coleslaw salad bowl", price: 1.5, bgColor: "#90BE6D", floating: ["lettuce"] },
          { name: "Hallaquitas x2", description: "Bollitos de maíz tiernos.", productType: "corn dough rolls", price: 1, bgColor: "#F4D35E", floating: ["corn"] },
        ],
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // 7. FRESCA VIDA — jugos y batidos — PLACEHOLDER completo
  // ---------------------------------------------------------------------------
  {
    slug: "fresca-vida",
    name: "Fresca Vida",
    tagline: "Jugos, batidos y bowls naturales",
    brandPhrase: "Frutas del páramo en tu vaso",
    brandHighlight: "páramo",
    category: "bebidas",
    description: "Fruta fresca de los campos de Jáuregui, sin conservantes.",
    theme: { primary: "#43AA8B", secondary: "#EFFFF8", accent: "#F9844A", background: "#07120E", text: "#EFFFF8" },
    phone: "+58 414-000-0007",
    whatsapp: "584140000007",
    address: "Calle 2, Centro, La Grita",
    isOpen: true,
    openingHours: everyDay("08:00", "19:00"),
    avgPrepMinutes: 8,
    minOrder: 2,
    paymentInfo: demoPayment("Fresca Vida", "0414-0000007"),
    acceptedPaymentMethods: ALL_METHODS,
    placeholderFields: ["todo"],
    categories: [
      {
        name: "Jugos y batidos",
        products: [
          { name: "Jugo de Fresa", description: "Fresas de la zona licuadas al momento.", productType: "strawberry juice glass", price: 2.5, bgColor: "#E5383B", featured: true, floating: ["strawberry", "ice", "mint"], options: [{ group: "Preparación", name: "En agua", required: true }, { group: "Preparación", name: "En leche", extraPrice: 0.5, required: true }, { group: "Azúcar", name: "Sin azúcar", maxSelect: 1 }] },
          { name: "Batido de Mora", description: "Mora andina, leche y un toque de vainilla.", productType: "blackberry smoothie glass", price: 3, bgColor: "#5A189A", featured: true, floating: ["blackberry", "cream", "ice"] },
          { name: "Merengada de Fresa", description: "Fresa, leche y helado de vainilla.", productType: "strawberry milkshake", price: 3.5, bgColor: "#F28482", floating: ["strawberry", "cream"] },
          { name: "Limonada Frapé", description: "Limón, hielo frapé y hierbabuena.", productType: "frozen lemonade glass", price: 2.5, bgColor: "#FFD60A", floating: ["lemon", "mint", "ice"] },
          { name: "Jugo Verde Detox", description: "Espinaca, piña, pepino y limón.", productType: "green detox juice glass", price: 3, bgColor: "#43AA8B", featured: true, floating: ["spinach", "pineapple", "cucumber", "lemon"] },
        ],
      },
      {
        name: "Bowls",
        products: [
          { name: "Bowl de Frutas", description: "Fresa, cambur, piña, mora, granola y miel.", productType: "fruit bowl with granola", price: 4, bgColor: "#F9844A", floating: ["strawberry", "banana", "pineapple", "blackberry"] },
        ],
      },
    ],
  },
];

export const SEED_BUSINESSES: SeedBusiness[] = RAW_BUSINESSES.map((b) =>
  b.slug === "epico-burger" ? b : placeholderInCop(b),
);

/** Zonas de envío de La Grita. PLACEHOLDER: reemplazar con /materiales/zonas.md */
export const SEED_ZONES: { name: string; deliveryFee: number; etaMinutes: number }[] = [
  { name: "Centro", deliveryFee: 3000, etaMinutes: 10 },
  { name: "Los Cedros", deliveryFee: 4000, etaMinutes: 15 },
  { name: "El Mirador", deliveryFee: 4000, etaMinutes: 15 },
  { name: "San Antonio", deliveryFee: 5000, etaMinutes: 20 },
  { name: "La Laguna", deliveryFee: 5000, etaMinutes: 20 },
  { name: "Las Flores", deliveryFee: 6000, etaMinutes: 25 },
  { name: "Afueras (vía principal)", deliveryFee: 8000, etaMinutes: 30 },
];

/** Repartidores de ejemplo. PLACEHOLDER: reemplazar con /materiales/repartidores.md */
export const SEED_DRIVERS: { fullName: string; phone: string; vehicle: string; plate: string }[] = [
  { fullName: "Repartidor Uno", phone: "+58 414-100-0001", vehicle: "Moto", plate: "AA0B01C" },
  { fullName: "Repartidor Dos", phone: "+58 414-100-0002", vehicle: "Moto", plate: "AA0B02C" },
  { fullName: "Repartidor Tres", phone: "+58 414-100-0003", vehicle: "Moto", plate: "AA0B03C" },
];
