export interface SpecialAnimatedQuote {
  lines: { text: string; highlight?: boolean }[];
}

export const SPECIAL_ANIMATED_QUOTES: SpecialAnimatedQuote[] = [
  {
    lines: [
      { text: "GOOD FOOD.", highlight: true },
      { text: "GREAT MOOD." },
    ],
  },
  {
    lines: [
      { text: "NOT JUST FOOD..." },
      { text: "IT'S AN EXPERIENCE!", highlight: true },
    ],
  },
  {
    lines: [
      { text: "CRAVE IT.", highlight: true },
      { text: "TASTE IT." },
      { text: "LOVE IT.", highlight: true },
    ],
  },
  {
    lines: [
      { text: "EXPLORE THE TASTE" },
      { text: "OF HAPPINESS.", highlight: true },
    ],
  },
];

export const DELIVERY_QUOTES: string[] = [
  "Your Favourite Food Is Just a Click Away.",
  "Cravings? We've Got You Covered.",
  "Order Happiness. Delivered to Your Door.",
  "Too Hungry to Wait? Let's Fix That!",
];

export const CATEGORY_SUBTITLES: Record<
  string,
  { number: number; titlePrefix: string; titleAccent: string; subtitle: string }
> = {
  burgers: {
    number: 1,
    titlePrefix: "OUR",
    titleAccent: "BURGERS",
    subtitle: "Flame-Seared & Stacked Fresh",
  },
  sandwiches: {
    number: 2,
    titlePrefix: "OUR",
    titleAccent: "SANDWICHES",
    subtitle: "Golden Grilled Double-Deckers",
  },
  "fries-and-momos": {
    number: 3,
    titlePrefix: "FRIES &",
    titleAccent: "MOMOS",
    subtitle: "Crispy Crunch & Steaming Dumplings",
  },
  "brownies-and-chocolate": {
    number: 4,
    titlePrefix: "OUR",
    titleAccent: "BROWNIES",
    subtitle: "Sweet Cravings Done Right",
  },
  rolls: {
    number: 5,
    titlePrefix: "OUR",
    titleAccent: "ROLLS",
    subtitle: "Freshly Made Flaky Rolls",
  },
  "frozen-items": {
    number: 6,
    titlePrefix: "FROZEN",
    titleAccent: "ITEMS",
    subtitle: "Crispy Panko Bites & Fingers",
  },
  pizza: {
    number: 7,
    titlePrefix: "OUR",
    titleAccent: "PIZZAS",
    subtitle: "Hot Crust & Melted Mozzarella",
  },
};

const PRODUCT_SPECIFIC_QUOTES: Record<string, string> = {
  "veg-burger": "Garden crispness stacked between warm toasted sesame buns.",
  "veg-cheese-burger": "Golden veg crunch meets glossy melted cheddar magic.",
  "paneer-burger": "Smoky char-grilled paneer, bold spice, pure burger bliss.",
  "chicken-burger": "Juicy seared chicken, fresh crunch, zero compromise.",
  "chicken-cheese-burger": "Double the cheese pull. Double the flame-grilled flavour.",
  "veg-sandwich": "Triple-layered freshness toasted to a crisp golden snap.",
  "veg-cheese-sandwich": "Warm melted cheese tucked inside a golden grill press.",
  "paneer-sandwich": "Smoky tandoori paneer stacked with creamy herb mayo.",
  "chicken-sandwich": "Pepper-roasted chicken folded into crisp toasted layers.",
  "chicken-cheese-sandwich": "Loaded grilled chicken club overflowing with melted cheddar.",
  "french-fries-peri-peri": "Crispy golden fries dusted in fiery peri-peri heat.",
  "french-fries-salted": "Golden, airy, sea-salted perfection in every crunch.",
  "chicken-momos": "Steaming hand-pleated dumplings with fiery red garlic dip.",
  "veg-momos": "Soft steamed pockets packed with garden-fresh crunch.",
  "chocolate-brownie": "Crackly fudge top, rich cocoa heart — sweet cravings done right.",
  "double-chocolate-brownie": "Warm fudge swimming in velvety molten dark chocolate.",
  "dark-chocolate-bowl": "70% dark cocoa indulgence melted to glossy perfection.",
  "white-chocolate-bowl": "Silky ivory white chocolate lava over rich fudge bites.",
  "veg-roll": "Flaky golden paratha wrapped tight around spiced crunch.",
  "paneer-roll": "Smoky tikka paneer rolled fresh with a creamy mayo swirl.",
  "chicken-roll": "Griddle-seared chicken strips wrapped in street-style magic.",
  "chicken-cheese-roll": "Juicy chicken, molten cheese, and velvety mayo in every bite.",
  "veg-fingers": "Crispy golden panko fingers built for dipping and sharing.",
  "chicken-fingers": "Tender spiced strips with a shatteringly crisp golden crust.",
  "chicken-nuggets": "Bite-sized golden crunch paired with creamy garlic dip.",
  "golden-corn-pizza": "Sweet golden corn kernels bubbling under stretchy mozzarella.",
  "capsicum-pizza": "Crisp roasted green capsicum over rich herb-simmered sauce.",
  "veg-pizza": "A colourful garden feast baked hot on an artisan crust.",
  "margherita-pizza": "Pure tomato, melted mozzarella, oregano — timeless perfection.",
  "paneer-pizza": "Spiced tandoori paneer cubes baked into golden bubbly cheese.",
  "chicken-pizza": "Char-roasted chicken chunks crowned with molten mozzarella.",
};

export function getFoodQuoteForProduct(
  slug: string,
  categorySlug: string
): string {
  if (PRODUCT_SPECIFIC_QUOTES[slug]) {
    return PRODUCT_SPECIFIC_QUOTES[slug];
  }
  switch (categorySlug) {
    case "burgers":
      return "Stacked high, seared hot — bite into bold flavour.";
    case "sandwiches":
      return "Grilled golden with fresh, hearty fillings.";
    case "fries-and-momos":
      return "Crispy crunch and steaming hot dumplings.";
    case "brownies-and-chocolate":
      return "Sweet cravings done right with warm molten chocolate.";
    case "rolls":
      return "Freshly rolled flaky flatbreads packed with flavour.";
    case "frozen-items":
      return "Golden panko crunch ready to dip and enjoy.";
    case "pizza":
      return "Hot crust, stretchy cheese, and bold toppings.";
    default:
      return "Freshly crafted to order — You Eat, We Treat.";
  }
}
