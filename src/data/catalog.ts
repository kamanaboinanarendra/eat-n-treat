import { rupeesToPaise } from "@/lib/money";

export interface SeedCategory {
  name: string;
  slug: string;
  image: string;
  displayOrder: number;
}

export interface SeedVariant {
  variantName: string;
  price: number; // paise
  displayOrder: number;
}

export interface SeedOption {
  name: string;
  additionalPrice: number; // paise
  applicableVariant: string | null;
}

export interface SeedProduct {
  name: string;
  slug: string;
  description: string;
  image: string;
  basePrice: number; // paise
  requiresVariant: boolean;
  categorySlug: string;
  displayOrder: number;
  variants?: SeedVariant[];
  options?: SeedOption[];
}

const PIZZA_OPTIONS: SeedOption[] = [
  {
    name: "Extra Cheese",
    additionalPrice: rupeesToPaise(10),
    applicableVariant: null,
  },
  {
    name: "6-Inch Parcel Charge",
    additionalPrice: rupeesToPaise(10),
    applicableVariant: "6 Inches",
  },
];

export const SEED_CATEGORIES: SeedCategory[] = [
  {
    name: "Burgers",
    slug: "burgers",
    image: "/images/food/burger-hero.webp",
    displayOrder: 1,
  },
  {
    name: "Sandwiches",
    slug: "sandwiches",
    image: "/images/food/sandwich-hero.webp",
    displayOrder: 2,
  },
  {
    name: "French Fries & Momos",
    slug: "fries-and-momos",
    image: "/images/food/fries-momos-hero.webp",
    displayOrder: 3,
  },
  {
    name: "Brownies & Chocolate",
    slug: "brownies-and-chocolate",
    image: "/images/food/brownie-hero.webp",
    displayOrder: 4,
  },
  {
    name: "Rolls",
    slug: "rolls",
    image: "/images/food/rolls-hero.webp",
    displayOrder: 5,
  },
  {
    name: "Frozen Items",
    slug: "frozen-items",
    image: "/images/food/frozen-hero.webp",
    displayOrder: 6,
  },
  {
    name: "Pizza",
    slug: "pizza",
    image: "/images/food/pizza-hero.webp",
    displayOrder: 7,
  },
];

export const SEED_PRODUCTS: SeedProduct[] = [
  // CATEGORY 1: BURGERS (5)
  {
    name: "Veg Burger",
    slug: "veg-burger",
    description:
      "Crispy herb-spiced garden patty layered with fresh lettuce, ripe tomato, and signature house sauce inside a toasted sesame bun.",
    image: "/images/food/burger-veg.webp",
    basePrice: rupeesToPaise(60),
    requiresVariant: false,
    categorySlug: "burgers",
    displayOrder: 1,
  },
  {
    name: "Veg Cheese Burger",
    slug: "veg-cheese-burger",
    description:
      "Golden crispy veggie patty topped with a thick slice of melted cheddar, crisp greens, and tangy house dressing.",
    image: "/images/food/burger-veg-cheese.webp",
    basePrice: rupeesToPaise(70),
    requiresVariant: false,
    categorySlug: "burgers",
    displayOrder: 2,
  },
  {
    name: "Paneer Burger",
    slug: "paneer-burger",
    description:
      "Char-grilled masala paneer slab glazed with smoky spices, crunchy onions, lettuce, and creamy house sauce.",
    image: "/images/food/burger-paneer.webp",
    basePrice: rupeesToPaise(80),
    requiresVariant: false,
    categorySlug: "burgers",
    displayOrder: 3,
  },
  {
    name: "Chicken Burger",
    slug: "chicken-burger",
    description:
      "Juicy tender spiced chicken patty seared to perfection with crisp iceberg lettuce, tomatoes, and zesty burger mayo.",
    image: "/images/food/burger-chicken.webp",
    basePrice: rupeesToPaise(80),
    requiresVariant: false,
    categorySlug: "burgers",
    displayOrder: 4,
  },
  {
    name: "Chicken Cheese Burger",
    slug: "chicken-cheese-burger",
    description:
      "Our signature flame-seared chicken patty draped in glossy melted cheddar, fresh crunch, and golden house sauce.",
    image: "/images/food/burger-hero.webp",
    basePrice: rupeesToPaise(90),
    requiresVariant: false,
    categorySlug: "burgers",
    displayOrder: 5,
  },

  // CATEGORY 2: SANDWICHES (5)
  {
    name: "Veg Sandwich",
    slug: "veg-sandwich",
    description:
      "Toasted triple-layer bread stacked with garden cucumber, tomatoes, spiced potato mash, and fresh mint-herb spread.",
    image: "/images/food/sandwich-veg.webp",
    basePrice: rupeesToPaise(60),
    requiresVariant: false,
    categorySlug: "sandwiches",
    displayOrder: 1,
  },
  {
    name: "Veg Cheese Sandwich",
    slug: "veg-cheese-sandwich",
    description:
      "Golden grill-pressed veggie club loaded with melted cheddar and mozzarella, crisp veggies, and cracked pepper.",
    image: "/images/food/sandwich-veg-cheese.webp",
    basePrice: rupeesToPaise(70),
    requiresVariant: false,
    categorySlug: "sandwiches",
    displayOrder: 2,
  },
  {
    name: "Paneer Sandwich",
    slug: "paneer-sandwich",
    description:
      "Smoky tandoori-spiced paneer cubes folded with bell peppers, melted cheese, and creamy herb mayo between crisp grilled bread.",
    image: "/images/food/sandwich-hero.webp",
    basePrice: rupeesToPaise(80),
    requiresVariant: false,
    categorySlug: "sandwiches",
    displayOrder: 3,
  },
  {
    name: "Chicken Sandwich",
    slug: "chicken-sandwich",
    description:
      "Shredded pepper-roasted chicken tossed in rich garlic mayo with crisp lettuce and toasted golden bread.",
    image: "/images/food/sandwich-chicken.webp",
    basePrice: rupeesToPaise(90),
    requiresVariant: false,
    categorySlug: "sandwiches",
    displayOrder: 4,
  },
  {
    name: "Chicken Cheese Sandwich",
    slug: "chicken-cheese-sandwich",
    description:
      "Hearty grilled chicken club packed with oozy melted cheese, roasted chicken strips, and signature spiced dressing.",
    image: "/images/food/sandwich-chicken-cheese.webp",
    basePrice: rupeesToPaise(100),
    requiresVariant: false,
    categorySlug: "sandwiches",
    displayOrder: 5,
  },

  // CATEGORY 3: FRENCH FRIES AND MOMOS (4)
  {
    name: "French Fries (Peri Peri)",
    slug: "french-fries-peri-peri",
    description:
      "Double-fried crisp golden potato batons tossed hot in fiery peri-peri chili spice dust.",
    image: "/images/food/fries-peri-peri.webp",
    basePrice: rupeesToPaise(60),
    requiresVariant: false,
    categorySlug: "fries-and-momos",
    displayOrder: 1,
  },
  {
    name: "French Fries (Salted)",
    slug: "french-fries-salted",
    description:
      "Classic ultra-crispy golden French fries seasoned lightly with fine sea salt and served piping hot.",
    image: "/images/food/fries-salted.webp",
    basePrice: rupeesToPaise(60),
    requiresVariant: false,
    categorySlug: "fries-and-momos",
    displayOrder: 2,
  },
  {
    name: "Chicken Momos",
    slug: "chicken-momos",
    description:
      "Juicy hand-pleated dumplings stuffed with spiced minced chicken, ginger, and spring onion, served with fiery chili-garlic dip.",
    image: "/images/food/fries-momos-hero.webp",
    basePrice: rupeesToPaise(70),
    requiresVariant: false,
    categorySlug: "fries-and-momos",
    displayOrder: 3,
  },
  {
    name: "Veg Momos",
    slug: "veg-momos",
    description:
      "Delicate steamed dumplings filled with finely shredded cabbage, carrot, garlic, and aromatic herbs with tangy red chutney.",
    image: "/images/food/momos-veg.webp",
    basePrice: rupeesToPaise(60),
    requiresVariant: false,
    categorySlug: "fries-and-momos",
    displayOrder: 4,
  },

  // CATEGORY 4: BROWNIES AND CHOCOLATE (4)
  {
    name: "Chocolate Brownie",
    slug: "chocolate-brownie",
    description:
      "Warm crackle-top dark cocoa fudge brownie with a rich, dense center and glossy chocolate drizzle.",
    image: "/images/food/brownie-classic.webp",
    basePrice: rupeesToPaise(90),
    requiresVariant: false,
    categorySlug: "brownies-and-chocolate",
    displayOrder: 1,
  },
  {
    name: "Double Chocolate Brownie",
    slug: "double-chocolate-brownie",
    description:
      "Decadent fudge brownie studded with melted dark chocolate chunks and finished in warm velvety chocolate lava.",
    image: "/images/food/brownie-hero.webp",
    basePrice: rupeesToPaise(100),
    requiresVariant: false,
    categorySlug: "brownies-and-chocolate",
    displayOrder: 2,
  },
  {
    name: "Dark Chocolate Bowl",
    slug: "dark-chocolate-bowl",
    description:
      "Warm brownie bites submerged in thick, glossy 70% dark chocolate molten ganache for intense cocoa indulgence.",
    image: "/images/food/chocolate-dark-bowl.webp",
    basePrice: rupeesToPaise(120),
    requiresVariant: false,
    categorySlug: "brownies-and-chocolate",
    displayOrder: 3,
  },
  {
    name: "White Chocolate Bowl",
    slug: "white-chocolate-bowl",
    description:
      "Rich fudge brownie pieces drizzled generously with silky melted ivory white chocolate lava and cocoa nibs.",
    image: "/images/food/chocolate-white-bowl.webp",
    basePrice: rupeesToPaise(120),
    requiresVariant: false,
    categorySlug: "brownies-and-chocolate",
    displayOrder: 4,
  },

  // CATEGORY 5: ROLLS (4)
  {
    name: "Veg Roll",
    slug: "veg-roll",
    description:
      "Crisp golden flaky paratha wrap stuffed with spiced wok-tossed vegetables, crunchy onions, and creamy mayo swirl.",
    image: "/images/food/roll-veg.webp",
    basePrice: rupeesToPaise(70),
    requiresVariant: false,
    categorySlug: "rolls",
    displayOrder: 1,
  },
  {
    name: "Paneer Roll",
    slug: "paneer-roll",
    description:
      "Charred tikka-marinated paneer wrapped tight in a flaky flatbread with crisp onions, mint chutney, and velvety mayo.",
    image: "/images/food/rolls-hero.webp",
    basePrice: rupeesToPaise(80),
    requiresVariant: false,
    categorySlug: "rolls",
    displayOrder: 2,
  },
  {
    name: "Chicken Roll",
    slug: "chicken-roll",
    description:
      "Succulent spiced chicken strips seared on the griddle and rolled with pickled onions and rich signature mayonnaise.",
    image: "/images/food/roll-chicken.webp",
    basePrice: rupeesToPaise(90),
    requiresVariant: false,
    categorySlug: "rolls",
    displayOrder: 3,
  },
  {
    name: "Chicken Cheese Roll",
    slug: "chicken-cheese-roll",
    description:
      "Loaded flaky kathi roll packed with juicy grilled chicken, molten cheddar cheese, and creamy garlic mayo swirl.",
    image: "/images/food/roll-chicken-cheese.webp",
    basePrice: rupeesToPaise(100),
    requiresVariant: false,
    categorySlug: "rolls",
    displayOrder: 4,
  },

  // CATEGORY 6: FROZEN ITEMS (3)
  {
    name: "Veg Fingers",
    slug: "veg-fingers",
    description:
      "Crunchy golden panko-crusted vegetable fingers seasoned with garden herbs and served with tangy garlic dip.",
    image: "/images/food/frozen-veg-fingers.webp",
    basePrice: rupeesToPaise(50),
    requiresVariant: false,
    categorySlug: "frozen-items",
    displayOrder: 1,
  },
  {
    name: "Chicken Fingers",
    slug: "chicken-fingers",
    description:
      "Tender whole-muscle chicken tenders fried to a crisp golden crunch with signature dipping sauce.",
    image: "/images/food/frozen-chicken-fingers.webp",
    basePrice: rupeesToPaise(60),
    requiresVariant: false,
    categorySlug: "frozen-items",
    displayOrder: 2,
  },
  {
    name: "Chicken Nuggets",
    slug: "chicken-nuggets",
    description:
      "Bite-sized juicy chicken nuggets with a shatteringly crisp golden crust and creamy house dip.",
    image: "/images/food/frozen-hero.webp",
    basePrice: rupeesToPaise(70),
    requiresVariant: false,
    categorySlug: "frozen-items",
    displayOrder: 3,
  },

  // CATEGORY 7: PIZZA (6) — all require 6 Inches / 8 Inches size selection
  {
    name: "Golden Corn Pizza",
    slug: "golden-corn-pizza",
    description:
      "Hand-stretched crust layered with tangy tomato sauce, stretchy melted mozzarella, and sweet golden corn kernels.",
    image: "/images/food/pizza-corn.webp",
    basePrice: rupeesToPaise(60),
    requiresVariant: true,
    categorySlug: "pizza",
    displayOrder: 1,
    variants: [
      { variantName: "6 Inches", price: rupeesToPaise(60), displayOrder: 1 },
      { variantName: "8 Inches", price: rupeesToPaise(99), displayOrder: 2 },
    ],
    options: PIZZA_OPTIONS,
  },
  {
    name: "Capsicum Pizza",
    slug: "capsicum-pizza",
    description:
      "Crisp roasted green capsicum rings over rich herb-infused pizza sauce and bubbling golden mozzarella.",
    image: "/images/food/pizza-capsicum.webp",
    basePrice: rupeesToPaise(60),
    requiresVariant: true,
    categorySlug: "pizza",
    displayOrder: 2,
    variants: [
      { variantName: "6 Inches", price: rupeesToPaise(60), displayOrder: 1 },
      { variantName: "8 Inches", price: rupeesToPaise(99), displayOrder: 2 },
    ],
    options: PIZZA_OPTIONS,
  },
  {
    name: "Veg Pizza",
    slug: "veg-pizza",
    description:
      "Loaded garden feast topped with sweet corn, crisp bell peppers, red onions, and golden blistered cheese.",
    image: "/images/food/pizza-veg.webp",
    basePrice: rupeesToPaise(70),
    requiresVariant: true,
    categorySlug: "pizza",
    displayOrder: 3,
    variants: [
      { variantName: "6 Inches", price: rupeesToPaise(70), displayOrder: 1 },
      { variantName: "8 Inches", price: rupeesToPaise(110), displayOrder: 2 },
    ],
    options: PIZZA_OPTIONS,
  },
  {
    name: "Margherita Pizza",
    slug: "margherita-pizza",
    description:
      "Timeless artisan classic with slow-simmered San Marzano style tomato sauce, generous mozzarella pull, and oregano.",
    image: "/images/food/pizza-margherita.webp",
    basePrice: rupeesToPaise(80),
    requiresVariant: true,
    categorySlug: "pizza",
    displayOrder: 4,
    variants: [
      { variantName: "6 Inches", price: rupeesToPaise(80), displayOrder: 1 },
      { variantName: "8 Inches", price: rupeesToPaise(110), displayOrder: 2 },
    ],
    options: PIZZA_OPTIONS,
  },
  {
    name: "Paneer Pizza",
    slug: "paneer-pizza",
    description:
      "Spiced tandoori paneer cubes, crisp capsicum, sweet corn, and molten mozzarella on a golden-baked crust.",
    image: "/images/food/pizza-hero.webp",
    basePrice: rupeesToPaise(80),
    requiresVariant: true,
    categorySlug: "pizza",
    displayOrder: 5,
    variants: [
      { variantName: "6 Inches", price: rupeesToPaise(80), displayOrder: 1 },
      { variantName: "8 Inches", price: rupeesToPaise(150), displayOrder: 2 },
    ],
    options: PIZZA_OPTIONS,
  },
  {
    name: "Chicken Pizza",
    slug: "chicken-pizza",
    description:
      "Roasted herb-spiced chicken chunks, caramelized onions, bell peppers, and rich bubbly cheese baked hot to order.",
    image: "/images/food/pizza-chicken.webp",
    basePrice: rupeesToPaise(90),
    requiresVariant: true,
    categorySlug: "pizza",
    displayOrder: 6,
    variants: [
      { variantName: "6 Inches", price: rupeesToPaise(90), displayOrder: 1 },
      { variantName: "8 Inches", price: rupeesToPaise(150), displayOrder: 2 },
    ],
    options: PIZZA_OPTIONS,
  },
];
