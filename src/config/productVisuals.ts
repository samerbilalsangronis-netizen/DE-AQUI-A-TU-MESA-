/**
 * Ilustración provisional de cada producto mientras no existe su foto recortada.
 * Se elige por palabras clave del `product_type` (en inglés, el mismo del prompt).
 * Los SVG viven en /public/placeholders/emoji (Twemoji, CC-BY 4.0).
 */
const RULES: [RegExp, string][] = [
  [/combination plate/, "🍛"],
  [/fried rice/, "🍚"],
  [/chop suey/, "🥡"],
  [/spring roll/, "🥢"],
  [/ribs/, "🍖"],
  [/sweet and sour chicken/, "🍗"],
  [/hot dog/, "🌭"],
  [/beer|michelada/, "🍺"],
  [/shot\b/, "🥃"],
  [/margarita|gin|cuba libre|sangria|martini|cocktail glass with coffee/, "🍸"],
  [/mojito|daiquiri|colada|cocktail/, "🍹"],
  [/fries/, "🍟"],
  [/onion ring/, "🧅"],
  [/teque|cheese stick/, "🧀"],
  [/burger/, "🍔"],
  [/pizza/, "🍕"],
  [/lasagna|spaghetti|pasta/, "🍝"],
  [/shawarma|wrap/, "🌯"],
  [/falafel|kibbeh/, "🧆"],
  [/hummus|platter/, "🥙"],
  [/strawberries|cheesecake|cake/, "🍰"],
  [/flan|quesillo/, "🍮"],
  [/brownie|ice cream/, "🍨"],
  [/hot chocolate|latte|coffee/, "☕"],
  [/pastr|empanada/, "🥟"],
  [/arepa/, "🫓"],
  [/soup/, "🍲"],
  [/pabellon|plate/, "🍛"],
  [/chicken|meal/, "🍗"],
  [/cassava/, "🍟"],
  [/coleslaw|salad/, "🥗"],
  [/corn dough|roll/, "🌽"],
  [/milkshake|smoothie/, "🥤"],
  [/lemonade/, "🍹"],
  [/juice|chicha/, "🧃"],
  [/bowl/, "🥣"],
  [/soda|malt|bottle/, "🥤"],
];

export function productEmoji(productType: string | null | undefined): string {
  const t = (productType ?? "").toLowerCase();
  return RULES.find(([re]) => re.test(t))?.[1] ?? "🍽️";
}

export const ALL_PRODUCT_EMOJIS = [...new Set(RULES.map(([, e]) => e)), "🍽️"];

/** "🍔" → "1f354" (nombre de archivo de Twemoji, sin selector de variación) */
export function emojiCode(emoji: string): string {
  return [...emoji]
    .map((c) => c.codePointAt(0)!.toString(16))
    .filter((cp) => cp !== "fe0f")
    .join("-");
}

export function emojiSrc(emoji: string): string {
  return `/placeholders/emoji/${emojiCode(emoji)}.svg`;
}
