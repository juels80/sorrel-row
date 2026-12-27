"use client";

import { useState } from "react";
import { dishFor } from "@/lib/menu";
import { Photo } from "./photo";
import { useVisit } from "./visit-provider";

const OPENS = 6 * 60 + 30; // 6:30, in minutes
const STEP = 20; // slider units between two stops, so the times sit evenly

const stops: { after: number; title: string; text: string; course?: number }[] = [
  { after: 0, title: "Doors open", text: "A glass of something cold while the kitchen finishes setting up." },
  { after: 30, title: "The first plate", text: "It reaches all seven tables at once.", course: 0 },
  { after: 60, title: "The second plate", text: "Sent out together, a few minutes after the first is cleared.", course: 1 },
  { after: 90, title: "The third plate, then a pause", text: "The kitchen is open, so come and look.", course: 2 },
  { after: 135, title: "The main course", text: "Finished in the room, sauce poured at the table.", course: 3 },
  { after: 180, title: "Something sweet", text: "Then coffee, for as long as you like.", course: 4 },
];
const last = stops.length - 1;

const clock = (after: number) => {
  const t = OPENS + after;
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
};

// Laid over the room photo: daylight, sunset, dusk, night.
const light = [[255, 244, 224], [243, 210, 164], [169, 138, 154], [75, 79, 128]];
function lightAt(progress: number) {
  const at = progress * (light.length - 1);
  const i = Math.min(light.length - 2, Math.floor(at));
  return `rgb(${light[i].map((c, k) => Math.round(c + (light[i + 1][k] - c) * (at - i))).join(" ")})`;
}

export function EveningSlider() {
  const { courses, vegetarian } = useVisit();
  const [value, setValue] = useState(STEP);

  const at = value / STEP;
  const from = Math.min(last - 1, Math.floor(at));
  const minutes = stops[from].after + (stops[from + 1].after - stops[from].after) * (at - from);
  const after = Math.round(minutes / 5) * 5;
  const current = Math.floor(at);
  const stop = stops[current];
  const dish = stop.course === undefined ? null : dishFor(courses[stop.course], vegetarian);

  return (
    <section className="dark">
      <div className="in" style={{ paddingBlock: "24px 20px" }}>
        <label htmlFor="time">Time</label>
        <input
          type="range"
          id="time"
          min={0}
          max={last * STEP}
          step={2}
          value={value}
          aria-valuetext={clock(after)}
          onChange={(e) => setValue(Number(e.target.value))}
        />
        <div className="stops">
          {stops.map((s, i) => (
            <button
              key={s.after}
              type="button"
              aria-pressed={i === current}
              style={{ left: `calc(8px + (100% - 16px) * ${i / last})` }}
              onClick={() => setValue(i * STEP)}
            >
              {clock(s.after)}
            </button>
          ))}
        </div>
        <div className="now">
          <div className="big">{clock(after)}</div>
          <div aria-live="polite">
            <h3>{stop.title}</h3>
            <p style={{ marginTop: 8 }}>{stop.text}</p>
          </div>
        </div>
      </div>
      <div className={dish ? "scene" : "scene solo"}>
        <div>
          <Photo src="/img/room.jpg" alt="A long table laid with linen, glasses, herbs and lit candles" sizes="100vw" preload />
          <i style={{ background: lightAt(after / stops[last].after) }} />
        </div>
        <div>{dish && <Photo key={dish.photo} src={dish.photo} alt={dish.name} sizes="(max-width: 640px) 100vw, 40vw" />}</div>
      </div>
    </section>
  );
}
