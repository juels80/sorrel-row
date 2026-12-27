// The shape of the menu. The dishes themselves live in the database: see lib/db/.

/** Each one has matching colors in globals.css. */
export const palettes = ["mauve", "wine", "forest", "copper", "sea", "olive"] as const;
export type Palette = (typeof palettes)[number];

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

export function dishFor(course: Course, vegetarian: boolean): Dish {
  return (vegetarian && course.vegetarian) || course.dish;
}
