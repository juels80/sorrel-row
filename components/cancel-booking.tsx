"use client";

import { useState, useTransition } from "react";
import { cancelBooking } from "@/app/admin/actions";

/** Asks once more before cancelling, because it can't be undone. */
export function CancelBooking({ id, name }: { id: number; name: string }) {
  const [asking, setAsking] = useState(false);
  const [message, setMessage] = useState("");
  const [pending, startCancelling] = useTransition();

  function cancel() {
    startCancelling(async () => {
      try {
        setMessage(await cancelBooking(id));
      } catch {
        setMessage("That didn’t work. Check your connection and try again.");
      }
    });
  }

  if (!asking) {
    return (
      <div>
        <button type="button" className="plain" aria-label={`Cancel booking for ${name}`} onClick={() => setAsking(true)}>
          Cancel booking
        </button>
      </div>
    );
  }
  return (
    <div>
      <p>Cancel for good and free the table?</p>
      <div className="acts" style={{ marginTop: 0 }}>
        <button type="button" className="plain" autoFocus disabled={pending} onClick={cancel}>
          {pending ? "Cancelling…" : "Yes, cancel it"}
        </button>
        <button type="button" className="plain" disabled={pending} onClick={() => { setAsking(false); setMessage(""); }}>
          Keep it
        </button>
      </div>
      <p role="alert">{message}</p>
    </div>
  );
}
