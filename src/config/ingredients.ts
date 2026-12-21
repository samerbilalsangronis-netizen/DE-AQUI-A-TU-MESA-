/**
 * Catálogo de ingredientes flotantes del hero de producto.
 * - label: texto en español para la UI.
 * - en: nombre en inglés para el prompt de imagen de ChatGPT.
 * - emoji: respaldo visual mientras no exista el PNG real.
 * - color: tono del placeholder.
 */
export interface IngredientDef {
  label: string;
  en: string;
  emoji: string;
  color: string;
}

export const INGREDIENTS = {
  lettuce: { label: "Lechuga", en: "fresh green lettuce leaf", emoji: "🥬", color: "#7CB518" },
  tomato: { label: "Tomate", en: "fresh tomato slice", emoji: "🍅", color: "#E63946" },
  cheese: { label: "Queso", en: "melted cheddar cheese slice", emoji: "🧀", color: "#FFB703" },
  bacon: { label: "Tocineta", en: "crispy bacon strip", emoji: "🥓", color: "#B5543C" },
  onion: { label: "Cebolla", en: "red onion ring", emoji: "🧅", color: "#9D4EDD" },
  pickle: { label: "Pepinillo", en: "pickle slice", emoji: "🥒", color: "#6A994E" },
  avocado: { label: "Aguacate", en: "half avocado with pit", emoji: "🥑", color: "#588157" },
  chili: { label: "Ají picante", en: "red chili pepper", emoji: "🌶️", color: "#D00000" },
  garlic: { label: "Ajo", en: "garlic bulb", emoji: "🧄", color: "#EDE0D4" },
  basil: { label: "Albahaca", en: "fresh basil leaf", emoji: "🌿", color: "#2D6A4F" },
  mushroom: { label: "Champiñón", en: "sliced mushroom", emoji: "🍄", color: "#A68A64" },
  olive: { label: "Aceituna", en: "black olive", emoji: "🫒", color: "#344E41" },
  pepperoni: { label: "Pepperoni", en: "pepperoni slice", emoji: "🍕", color: "#C1121F" },
  corn: { label: "Maíz", en: "sweet corn kernels", emoji: "🌽", color: "#F4D35E" },
  ham: { label: "Jamón", en: "folded ham slice", emoji: "🍖", color: "#F4A6A6" },
  chickpea: { label: "Garbanzo", en: "chickpeas", emoji: "🫘", color: "#DDB892" },
  mint: { label: "Hierbabuena", en: "fresh mint leaves", emoji: "🌱", color: "#52B788" },
  lemon: { label: "Limón", en: "lemon slice", emoji: "🍋", color: "#FFD60A" },
  cucumber: { label: "Pepino", en: "cucumber slice", emoji: "🥒", color: "#95D5B2" },
  pita: { label: "Pan pita", en: "pita bread piece", emoji: "🫓", color: "#E9C46A" },
  strawberry: { label: "Fresa", en: "fresh strawberry", emoji: "🍓", color: "#E5383B" },
  blackberry: { label: "Mora", en: "fresh blackberry", emoji: "🫐", color: "#3C096C" },
  cream: { label: "Crema", en: "dollop of whipped cream", emoji: "🍦", color: "#FFF8E7" },
  chocolate: { label: "Chocolate", en: "chocolate chunk", emoji: "🍫", color: "#5E3023" },
  caramel: { label: "Caramelo", en: "caramel drizzle drop", emoji: "🍯", color: "#C68B59" },
  coffee: { label: "Café", en: "roasted coffee beans", emoji: "☕", color: "#6F4E37" },
  cinnamon: { label: "Canela", en: "cinnamon stick", emoji: "🪵", color: "#A0522D" },
  orange: { label: "Naranja", en: "orange slice", emoji: "🍊", color: "#FB8500" },
  pineapple: { label: "Piña", en: "pineapple chunk", emoji: "🍍", color: "#FFC300" },
  banana: { label: "Cambur", en: "banana slice", emoji: "🍌", color: "#FFE066" },
  ice: { label: "Hielo", en: "ice cube", emoji: "🧊", color: "#CAF0F8" },
  spinach: { label: "Espinaca", en: "fresh spinach leaf", emoji: "🥬", color: "#386641" },
  potato: { label: "Papa", en: "golden french fries", emoji: "🍟", color: "#F6BD60" },
  egg: { label: "Huevo", en: "fried egg", emoji: "🍳", color: "#FFFFFF" },
  cilantro: { label: "Cilantro", en: "fresh cilantro sprig", emoji: "🌿", color: "#40916C" },
  chicken: { label: "Pollo", en: "roasted chicken drumstick", emoji: "🍗", color: "#D4A373" },
  cassava: { label: "Yuca", en: "fried cassava stick", emoji: "🥔", color: "#F1DCA7" },
  bread: { label: "Pan", en: "toasted sesame bun half", emoji: "🍞", color: "#DDA15E" },
  sesame: { label: "Ajonjolí", en: "sesame seeds", emoji: "⚪", color: "#F5EBE0" },
  pepper: { label: "Pimentón", en: "red bell pepper slice", emoji: "🫑", color: "#E63946" },
  plantain: { label: "Platanito", en: "crispy fried green plantain chips", emoji: "🍌", color: "#E9C46A" },
  sausage: { label: "Chorizo", en: "grilled chorizo sausage", emoji: "🌭", color: "#9B2226" },
  parsley: { label: "Chimichurri", en: "fresh parsley and chimichurri sprig", emoji: "🌿", color: "#40916C" },
  beef: { label: "Carne", en: "juicy grilled beef patty", emoji: "🥩", color: "#7F4F24" },
  sauce: { label: "Salsa de la casa", en: "drop of creamy white sauce", emoji: "🥛", color: "#FFF8E7" },
  coconut: { label: "Coco", en: "half coconut", emoji: "🥥", color: "#F5EBE0" },
  cherry: { label: "Cereza", en: "pair of red cherries", emoji: "🍒", color: "#9B2226" },
  jalapeno: { label: "Jalapeño", en: "sliced green jalapeño pepper rings", emoji: "🌶️", color: "#38A169" },
  mango: { label: "Mango", en: "ripe mango cube", emoji: "🥭", color: "#FFA62B" },
  kiwi: { label: "Kiwi", en: "kiwi slice", emoji: "🥝", color: "#7CB518" },
  passionfruit: { label: "Parchita", en: "halved passion fruit", emoji: "🥭", color: "#FFC300" },
  rice: { label: "Arroz", en: "scoop of chinese fried rice", emoji: "🍚", color: "#F4E3B5" },
  shrimp: { label: "Camarón", en: "cooked pink shrimp", emoji: "🍤", color: "#F28C6B" },
  pork: { label: "Cerdo", en: "glazed char siu pork slice", emoji: "🍖", color: "#B5452B" },
  carrot: { label: "Zanahoria", en: "julienned carrot sticks", emoji: "🥕", color: "#F77F00" },
  scallion: { label: "Cebollín", en: "chopped green scallion", emoji: "🌿", color: "#6A994E" },
  sprouts: { label: "Germinado", en: "fresh bean sprouts", emoji: "🌱", color: "#E9EDC9" },
  soy: { label: "Salsa de soya", en: "splash of soy sauce", emoji: "🥢", color: "#4A2C1A" },
} as const satisfies Record<string, IngredientDef>;

export type IngredientKey = keyof typeof INGREDIENTS;

export function ingredient(key: string): IngredientDef {
  return (INGREDIENTS as Record<string, IngredientDef>)[key] ?? {
    label: key,
    en: key,
    emoji: "✨",
    color: "#F6F1E7",
  };
}
