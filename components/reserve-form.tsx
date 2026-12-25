"use client";

import { useEffect, useRef, useState } from "react";
import { diningTables, dinnerTotal, dollars, formatNight, openTables, pairings, type Night } from "@/lib/booking";
import { checkContact, type ContactErrors } from "@/lib/contact";
import { Choices, PairingChoice, PartyChoice } from "./choices";
import { ContactFields } from "./contact-fields";
import { Photo } from "./photo";
import { useVisit } from "./visit-provider";

type Guest = { name: string; requests: string };

export function ReserveForm({ nights }: { nights: Night[] }) {
  const { party, pairing } = useVisit();
  const [date, setDate] = useState(nights[0].date);
  const [chosen, setChosen] = useState<number | null>(null);
  const [errors, setErrors] = useState<ContactErrors>({});
  const [guest, setGuest] = useState<Guest | null>(null);

  const night = nights.find((n) => n.date === date) ?? nights[0];
  const open = openTables(night, party);
  // Keep the guest's table while it still fits. Otherwise suggest the smallest one that does.
  const table = open.find((t) => t.id === chosen) ?? open.toSorted((a, b) => a.chairs - b.chairs)[0];
  const total = dollars(dinnerTotal(party, pairing));

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const name = String(data.get("name")).trim();
    const found = checkContact(name, String(data.get("phone")));
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) return (form.elements.namedItem(first) as HTMLInputElement).focus();
    setChosen(table.id);
    setGuest({ name, requests: String(data.get("requests")).trim() }); // Step 4 saves the booking here.
    window.scrollTo(0, 0);
  }

  return (
    <>
      {guest && (
        <Confirmation onChange={() => setGuest(null)}>
          <h2>{guest.name}, party of {party}</h2>
          <dl>
            <dt>When</dt>
            <dd>{formatNight(date, "long")}, doors 6:30</dd>
            <dt>Where</dt>
            <dd>Table {table.id}</dd>
            <dt>Pairing</dt>
            <dd>{pairings.find((p) => p.id === pairing)?.label}</dd>
            {guest.requests && (
              <>
                <dt>Requests</dt>
                <dd>{guest.requests}</dd>
              </>
            )}
            <dt>Estimate</dt>
            <dd>{total}</dd>
          </dl>
        </Confirmation>
      )}
      {/* Hidden rather than removed, so going back keeps what the guest typed. */}
      <div hidden={guest !== null}>
        <h1>Choose your night and your table</h1>
        <form className="two" noValidate onSubmit={submit} style={{ marginTop: 44 }}>
          <div>
            <PartyChoice />
            <Choices
              legend="Evening"
              options={nights.map((n) => ({ value: n.date, label: formatNight(n.date, "short") }))}
              value={date}
              onChange={setDate}
            />
            <PairingChoice />
            <ContactFields errors={errors} />
            <label htmlFor="requests">Allergies or requests</label>
            <input id="requests" name="requests" maxLength={200} />
          </div>
          <div>
            <div className="room" role="group" aria-label="Room plan">
              <i style={{ left: 12 }}>Windows</i>
              <i style={{ right: 12 }}>Open kitchen</i>
              {diningTables.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  className="t"
                  aria-label={`Table ${t.id}, ${t.chairs} chairs`}
                  aria-pressed={t.id === table?.id}
                  disabled={!open.includes(t)}
                  style={{ left: `${t.x}%`, top: `${t.y}%`, width: `${t.width}%` }}
                  onClick={() => setChosen(t.id)}
                >
                  {t.chairs}
                </button>
              ))}
            </div>
            <p style={{ fontSize: 15, marginTop: 12 }}>
              Numbers show chairs. Dashed tables are taken or too small for your party.
            </p>
            <h3 style={{ marginTop: 28 }} aria-live="polite">
              {table
                ? `Table ${table.id} for ${party}, ${formatNight(date, "long")}`
                : `No table for ${party} on ${formatNight(date, "long")}. Try another evening.`}
            </h3>
            <p style={{ marginTop: 6 }}>{total} before tax and service</p>
            <button className="btn" disabled={!table}>Request this table</button>
          </div>
        </form>
      </div>
    </>
  );
}

function Confirmation({ children, onChange }: { children: React.ReactNode; onChange: () => void }) {
  const { dish } = useVisit();
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus({ preventScroll: true }), []);
  return (
    <div>
      <h1 ref={heading} tabIndex={-1}>Here’s what your guest would see</h1>
      <div className="ticket">
        <div>{children}</div>
        <div><Photo src={dish.photo} alt={dish.name} sizes="(max-width: 560px) 100vw, 300px" /></div>
      </div>
      <p style={{ marginTop: 20 }}>This is a concept site, so no booking was made or sent.</p>
      <button className="btn" type="button" onClick={onChange}>Change something</button>
    </div>
  );
}
