"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { requestTable } from "@/app/reserve/actions";
import { diningTables, dinnerTotal, dollars, formatNight, openTables, pairings, type Night, type Pairing } from "@/lib/booking";
import { checkContact, type ContactErrors } from "@/lib/contact";
import { Choices, PairingChoice, PartyChoice } from "./choices";
import { ContactFields } from "./contact-fields";
import { Photo } from "./photo";
import { useVisit } from "./visit-provider";

/** What was saved. Kept apart from the form, which moves on to the next free table. */
type Booking = { name: string; requests: string; date: string; tableId: number; party: number; pairing: Pairing };

export function ReserveForm({ nights }: { nights: Night[] }) {
  const { party, pairing } = useVisit();
  const [date, setDate] = useState(nights[0].date);
  const [chosen, setChosen] = useState<number | null>(null);
  const [errors, setErrors] = useState<ContactErrors>({});
  const [problem, setProblem] = useState("");
  const [booked, setBooked] = useState<Booking | null>(null);
  const [saving, startSaving] = useTransition();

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
    const phone = String(data.get("phone"));
    const requests = String(data.get("requests")).trim();
    const showErrors = (found: ContactErrors) => {
      setErrors(found);
      const first = Object.keys(found)[0];
      if (first) (form.elements.namedItem(first) as HTMLInputElement).focus();
      return Boolean(first);
    };
    setProblem("");
    if (showErrors(checkContact(name, phone)) || saving) return;

    const booking = { name, requests, date, tableId: table.id, party, pairing };
    startSaving(async () => {
      try {
        const result = await requestTable({ ...booking, phone });
        if (result.ok) {
          setChosen(null);
          setBooked(booking);
          window.scrollTo(0, 0);
        } else {
          if (result.errors) showErrors(result.errors);
          setProblem(result.message ?? "");
        }
      } catch {
        setProblem("We couldn’t reach the restaurant. Check your connection and try again.");
      }
    });
  }

  return (
    <>
      {booked && (
        <Confirmation onAnother={() => setBooked(null)}>
          <h2>{booked.name}, party of {booked.party}</h2>
          <dl>
            <dt>When</dt>
            <dd>{formatNight(booked.date, "long")}, doors 6:30</dd>
            <dt>Where</dt>
            <dd>Table {booked.tableId}</dd>
            <dt>Pairing</dt>
            <dd>{pairings.find((p) => p.id === booked.pairing)?.label}</dd>
            {booked.requests && (
              <>
                <dt>Requests</dt>
                <dd>{booked.requests}</dd>
              </>
            )}
            <dt>Estimate</dt>
            <dd>{dollars(dinnerTotal(booked.party, booked.pairing))}</dd>
          </dl>
        </Confirmation>
      )}
      {/* Hidden rather than removed, so going back keeps what the guest typed. */}
      <div hidden={booked !== null}>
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
            <p style={{ marginTop: 20 }}>
              This is a concept site, so please use a made-up name and number. What you enter is saved, but no dinner is
              booked.
            </p>
            <button className="btn" disabled={!table || saving}>{saving ? "Saving…" : "Request this table"}</button>
            <p className="msg" role="alert">{problem}</p>
          </div>
        </form>
      </div>
    </>
  );
}

function Confirmation({ children, onAnother }: { children: React.ReactNode; onAnother: () => void }) {
  const { dish } = useVisit();
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus({ preventScroll: true }), []);
  return (
    <div>
      <h1 ref={heading} tabIndex={-1}>Your table is saved</h1>
      <div className="ticket">
        <div>{children}</div>
        <div><Photo src={dish.photo} alt={dish.name} sizes="(max-width: 560px) 100vw, 300px" /></div>
      </div>
      <p style={{ marginTop: 20 }}>This is a concept site. The table now shows as taken, but no dinner is booked.</p>
      <button className="btn" type="button" onClick={onAnother}>Book another table</button>
    </div>
  );
}
