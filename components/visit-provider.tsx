"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { dishFor, type Course, type Dish } from "@/lib/menu";
import type { Pairing } from "@/lib/booking";

// What a guest has picked so far. It lives in the layout, so it survives moving between pages.
type Visit = {
  course: number;
  vegetarian: boolean;
  party: number;
  pairing: Pairing;
};

type VisitContext = Visit & { courses: Course[]; dish: Dish; update: (change: Partial<Visit>) => void };

const Context = createContext<VisitContext | null>(null);

export function VisitProvider({ courses, children }: { courses: Course[]; children: React.ReactNode }) {
  const [visit, setVisit] = useState<Visit>({
    course: 1,
    vegetarian: false,
    party: 2,
    pairing: "wine",
  });
  const update = useCallback(
    (change: Partial<Visit>) => setVisit((v) => ({ ...v, ...change })),
    [],
  );
  const dish = dishFor(courses[visit.course], visit.vegetarian);

  // The dish on show sets the colors of the whole site. See the palettes in globals.css.
  useEffect(() => {
    document.documentElement.dataset.pal = dish.palette;
  }, [dish.palette]);

  const value = useMemo(() => ({ ...visit, courses, dish, update }), [visit, courses, dish, update]);
  return <Context value={value}>{children}</Context>;
}

export function useVisit() {
  const visit = useContext(Context);
  if (!visit) throw new Error("useVisit must be used inside VisitProvider");
  return visit;
}
