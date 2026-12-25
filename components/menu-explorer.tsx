"use client";

import { useState } from "react";
import { courses, dishFor } from "@/lib/menu";
import { Choices } from "./choices";
import { Photo } from "./photo";
import { useVisit } from "./visit-provider";

export function MenuExplorer() {
  const { course, vegetarian, pairing, dish, update } = useVisit();
  const [picked, setPicked] = useState(0);
  const [showTip, setShowTip] = useState(true);

  const ingredient = dish.ingredients[picked];
  const drink = pairing === "wine" ? courses[course].wine : pairing === "alcohol-free" ? courses[course].alcoholFree : null;

  function change(next: { course?: number; vegetarian?: boolean }) {
    setPicked(0);
    update(next);
  }
  function pick(i: number) {
    setPicked(i);
    setShowTip(false);
  }

  return (
    <>
      <div className="diet">
        <Choices
          options={[
            { value: false, label: "Full menu" },
            { value: true, label: "Vegetarian" },
          ]}
          value={vegetarian}
          onChange={(vegetarian) => change({ vegetarian })}
        />
      </div>
      <div className="two">
        <div>
          {courses.map((_, i) => (
            <button key={i} type="button" className="c" aria-pressed={i === course} onClick={() => change({ course: i })}>
              {dishFor(i, vegetarian).name}
            </button>
          ))}
          <div className="about" aria-live="polite">
            <p>{dish.description}</p>
            <div className="chips">
              {dish.ingredients.map((x, i) => (
                <button key={x.name} type="button" aria-pressed={i === picked} onClick={() => pick(i)}>
                  {x.name}
                </button>
              ))}
            </div>
            <p>
              <b>{ingredient.name}.</b> {ingredient.note}
            </p>
            {drink && <p className="glass">In your glass: {drink.toLowerCase()}</p>}
          </div>
        </div>
        <div className="dish">
          <Photo key={dish.photo} src={dish.photo} alt={dish.name} sizes="(max-width: 760px) 100vw, 50vw" preload />
          {dish.ingredients.map((x, i) => (
            <button
              key={x.name}
              type="button"
              className="pin"
              aria-label={x.name}
              aria-pressed={i === picked}
              style={{ left: `${x.x}%`, top: `${x.y}%` }}
              onClick={() => pick(i)}
            />
          ))}
          {showTip && <span className="tip">Tap a dot to see what it is</span>}
        </div>
      </div>
    </>
  );
}
