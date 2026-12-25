// The menu. Step 3 of the plan replaces these arrays with database tables.

export type Palette = "mauve" | "wine" | "forest" | "copper" | "sea" | "olive";

export type Ingredient = {
  name: string;
  note: string;
  /** Where the dot sits on the photo, in percent from the left and top. */
  x: number;
  y: number;
};

export type Dish = {
  name: string;
  /** One or two words, for tight spots such as the gift card buttons. */
  short: string;
  description: string;
  photo: string;
  palette: Palette;
  ingredients: Ingredient[];
};

export type Course = {
  wine: string;
  alcoholFree: string;
  dish: Dish;
  /** Served instead of `dish` on the vegetarian menu. */
  vegetarian?: Dish;
};

export const courses: Course[] = [
  {
    wine: "Dry sparkling, served very cold",
    alcoholFree: "Pressed apple and verjus",
    dish: {
      name: "Oysters, cultured cream, herbs",
      short: "Oysters",
      description: "Three of them, served over ice with a spoon of cold cream.",
      photo: "/img/oyster.jpg",
      palette: "mauve",
      ingredients: [
        { name: "Oyster", note: "Opened to order, never earlier.", x: 53, y: 66 },
        { name: "Cultured cream", note: "Soured for two days, then whipped until it just holds.", x: 37, y: 60 },
        { name: "Herb crumb", note: "Parsley and toasted seeds, for a little crunch.", x: 49, y: 41 },
      ],
    },
    vegetarian: {
      name: "Chilled zucchini soup",
      short: "Zucchini",
      description: "Blended cold so it stays bright green.",
      photo: "/img/soup.jpg",
      palette: "forest",
      ingredients: [
        { name: "Zucchini soup", note: "Barely cooked, then chilled over ice.", x: 30, y: 68 },
        { name: "Pumpkin seeds", note: "Toasted with chili and salt.", x: 49, y: 52 },
        { name: "Lime", note: "Squeeze it in yourself, right at the end.", x: 81, y: 33 },
      ],
    },
  },
  {
    wine: "Chilled light red",
    alcoholFree: "Beetroot and cherry kvass",
    dish: {
      name: "Beetroot, aged cheese, pine nuts",
      short: "Beetroot",
      description: "Baked in salt, chilled, then sliced thin enough to fold.",
      photo: "/img/beetroot.jpg",
      palette: "wine",
      ingredients: [
        { name: "Beetroot", note: "Three hours in a salt crust, which keeps it sweet.", x: 31, y: 55 },
        { name: "Aged cheese", note: "Shaved at the last minute. The beetroot stains it pink.", x: 45, y: 39 },
        { name: "Pine nuts", note: "Toasted slowly in a dry pan.", x: 62, y: 28 },
      ],
    },
  },
  {
    wine: "Aged white, lightly oaked",
    alcoholFree: "Toasted barley tea",
    dish: {
      name: "Crisp sea bass, baby turnips",
      short: "Sea bass",
      description: "Cooked almost entirely on its skin, then turned for a few seconds.",
      photo: "/img/fish.jpg",
      palette: "forest",
      ingredients: [
        { name: "Sea bass", note: "Dried overnight so the skin crackles.", x: 53, y: 58 },
        { name: "Chives", note: "Cut fine and scattered while the fish is hot.", x: 59, y: 35 },
        { name: "Baby turnips", note: "Charred on one side and left with some bite.", x: 17, y: 78 },
      ],
    },
    vegetarian: {
      name: "Roasted cauliflower, lemon",
      short: "Cauliflower",
      description: "Cut thick and roasted hard until the edges turn dark.",
      photo: "/img/cauliflower.jpg",
      palette: "olive",
      ingredients: [
        { name: "Cauliflower", note: "Basted with butter for the last ten minutes.", x: 33, y: 47 },
        { name: "Yogurt dressing", note: "Cold and sharp against the char.", x: 54, y: 50 },
        { name: "Lemon", note: "Better squeezed over than served on the side.", x: 65, y: 81 },
      ],
    },
  },
  {
    wine: "Structured mountain red",
    alcoholFree: "Blackberry and black tea",
    dish: {
      name: "Duck, dark berries, celeriac",
      short: "Duck",
      description: "Aged for ten days and served pink. The sauce takes two of them.",
      photo: "/img/duck.jpg",
      palette: "copper",
      ingredients: [
        { name: "Duck breast", note: "Aged ten days for a deeper flavor.", x: 38, y: 55 },
        { name: "Dark berries", note: "Warmed in the sauce until they start to split.", x: 30, y: 34 },
        { name: "Celeriac", note: "Cooked in milk, then blended until it pours.", x: 66, y: 45 },
      ],
    },
    vegetarian: {
      name: "Wild mushroom risotto",
      short: "Risotto",
      description: "Stirred to order and loosened with mushroom stock.",
      photo: "/img/mushroom.jpg",
      palette: "copper",
      ingredients: [
        { name: "Wild mushrooms", note: "Seared in one layer so they brown.", x: 66, y: 58 },
        { name: "Risotto rice", note: "Taken off the heat while it still has bite.", x: 38, y: 62 },
        { name: "Parsley", note: "Stirred through and scattered on top.", x: 47, y: 48 },
      ],
    },
  },
  {
    wine: "Late harvest white",
    alcoholFree: "Cherry and rose soda",
    dish: {
      name: "Set buttermilk, sour cherry",
      short: "Buttermilk",
      description: "Just firm enough to hold its shape on the way to the table.",
      photo: "/img/dessert.jpg",
      palette: "sea",
      ingredients: [
        { name: "Set buttermilk", note: "It should tremble when it lands.", x: 34, y: 47 },
        { name: "Sour cherries", note: "Kept in their own syrup since summer.", x: 61, y: 51 },
        { name: "Mint", note: "One small sprig, picked that afternoon.", x: 47, y: 41 },
      ],
    },
  },
];

export function dishFor(course: number, vegetarian: boolean): Dish {
  const c = courses[course];
  return (vegetarian && c.vegetarian) || c.dish;
}
