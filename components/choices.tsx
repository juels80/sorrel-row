"use client";

import { MAX_PARTY, dollars, pairings } from "@/lib/booking";
import { useVisit } from "./visit-provider";

type Option<T> = { value: T; label: string };

/** A row of buttons where one is always selected. */
export function Choices<T extends string | number | boolean>({
  legend,
  options,
  value,
  onChange,
}: {
  legend?: string;
  options: Option<T>[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <fieldset>
      {legend && <legend>{legend}</legend>}
      <div className="chips">
        {options.map((o) => (
          <button key={String(o.value)} type="button" aria-pressed={o.value === value} onClick={() => onChange(o.value)}>
            {o.label}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

const partySizes = Array.from({ length: MAX_PARTY }, (_, i) => ({ value: i + 1, label: String(i + 1) }));

export function PartyChoice() {
  const { party, update } = useVisit();
  return <Choices legend="Guests" options={partySizes} value={party} onChange={(party) => update({ party })} />;
}

const pairingOptions = pairings.map((p) => ({
  value: p.id,
  label: p.price ? `${p.label} ${dollars(p.price)}` : p.label,
}));

export function PairingChoice() {
  const { pairing, update } = useVisit();
  return (
    <Choices legend="Pairing, per guest" options={pairingOptions} value={pairing} onChange={(pairing) => update({ pairing })} />
  );
}
