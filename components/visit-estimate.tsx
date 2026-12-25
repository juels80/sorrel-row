"use client";

import Link from "next/link";
import { dinnerTotal, dollars } from "@/lib/booking";
import { PairingChoice, PartyChoice } from "./choices";
import { useVisit } from "./visit-provider";

export function VisitEstimate() {
  const { party, pairing } = useVisit();
  return (
    <div className="sum">
      <PartyChoice />
      <PairingChoice />
      <div aria-live="polite">
        <div className="big">{dollars(dinnerTotal(party, pairing))}</div>
        before tax and service
      </div>
      <Link className="btn" href="/reserve">Reserve with these</Link>
    </div>
  );
}
