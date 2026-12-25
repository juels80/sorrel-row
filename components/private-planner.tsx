"use client";

import { useState } from "react";
import { DINNER_PRICE, PRIVATE_MAX, PRIVATE_MIN, ROOM_FEE, dollars, pairingPrice, privateTotal } from "@/lib/booking";
import { checkContact, type ContactErrors } from "@/lib/contact";
import { PairingChoice } from "./choices";
import { ContactFields } from "./contact-fields";
import { useVisit } from "./visit-provider";

export function PrivatePlanner() {
  const { pairing } = useVisit();
  const [guests, setGuests] = useState(14);
  const [errors, setErrors] = useState<ContactErrors>({});
  const [sent, setSent] = useState(false);

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const found = checkContact(String(data.get("name")), String(data.get("phone")));
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) (form.elements.namedItem(first) as HTMLInputElement).focus();
    setSent(!first); // Step 6 saves the enquiry here.
  }

  return (
    <section>
      <div className="in two">
        <div>
          <h1>Take the whole room</h1>
          <p className="lead">Sundays and Tuesdays belong to private dinners. Move the slider to see a working estimate.</p>
          <div style={{ marginTop: 36 }}>
            <label htmlFor="heads">Guests: <b>{guests}</b></label>
            <input type="range" id="heads" min={PRIVATE_MIN} max={PRIVATE_MAX} value={guests} onChange={(e) => setGuests(Number(e.target.value))} />
          </div>
          <LongTable guests={guests} />
        </div>
        <form className="tint panel" noValidate onSubmit={submit}>
          <PairingChoice />
          <div className="big">{dollars(privateTotal(guests, pairing))}</div>
          <p style={{ margin: "6px 0 28px" }}>
            {guests} guests at {dollars(DINNER_PRICE + pairingPrice(pairing))} each, plus {dollars(ROOM_FEE)} for the room. A
            sample estimate, before tax and service.
          </p>
          <ContactFields errors={errors} />
          <label htmlFor="occasion">What’s the occasion?</label>
          <input id="occasion" name="occasion" maxLength={120} />
          <button className="btn">Send enquiry</button>
          <p className="msg" role="status">
            {sent && "On a live site this would go to the events team. This is a concept, so nothing was sent."}
          </p>
        </form>
      </div>
    </section>
  );
}

/** Eleven chairs down each side. They fill from the left, top row first. */
function LongTable({ guests }: { guests: number }) {
  const perSide = PRIVATE_MAX / 2;
  return (
    <svg viewBox="0 0 552 184" role="img" aria-label={`One long table with ${guests} of ${PRIVATE_MAX} chairs filled`} style={{ marginTop: 14 }}>
      <rect x={14} y={50} width={524} height={84} rx={10} fill="var(--field)" />
      {Array.from({ length: PRIVATE_MAX }, (_, i) => {
        const top = i < perSide;
        const seat = i % perSide;
        const x = 36 + seat * 48;
        const filled = seat * 2 + (top ? 0 : 1) < guests;
        return (
          <g key={i}>
            <rect x={x - 14} y={top ? 14 : 142} width={28} height={28} rx={9} fill={filled ? "var(--hot)" : "var(--line)"} />
            {filled && <circle cx={x} cy={top ? 70 : 114} r={13} fill="#fff" />}
          </g>
        );
      })}
    </svg>
  );
}
