"use client";

import Link from "next/link";
import { useRef } from "react";
import { dishFor } from "@/lib/menu";
import { Photo } from "./photo";
import { useVisit } from "./visit-provider";

export function CourseFlipper() {
  const { courses, course, dish, update } = useVisit();
  const touchStart = useRef(0);
  const step = (by: number) => update({ course: (course + by + courses.length) % courses.length });

  return (
    <div
      className="crop dark"
      onTouchStart={(e) => (touchStart.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        const moved = e.changedTouches[0].clientX - touchStart.current;
        if (Math.abs(moved) > 45) step(moved < 0 ? 1 : -1);
      }}
    >
      {/* A new key remounts the photo, which replays its fade. */}
      <Photo key={dish.photo} src={dish.photo} alt={dish.name} sizes="(max-width: 640px) 100vw, 50vw" preload />
      <div className="flip">
        <button type="button" aria-label="Previous course" onClick={() => step(-1)}>←</button>
        <Link href="/menu" aria-live="polite">{dish.name}</Link>
        <button type="button" aria-label="Next course" onClick={() => step(1)}>→</button>
      </div>
    </div>
  );
}

export function CourseStrip() {
  const { courses, course, vegetarian, update } = useVisit();
  return (
    <div className="five">
      {courses.map((c, i) => {
        const dish = dishFor(c, vegetarian);
        return (
          <Link key={i} href="/menu" aria-current={i === course || undefined} onClick={() => update({ course: i })}>
            <Photo src={dish.photo} alt="" sizes="(max-width: 640px) 56vw, 20vw" />
            {dish.name}
          </Link>
        );
      })}
    </div>
  );
}
