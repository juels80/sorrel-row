"use client";

import { useState, useTransition } from "react";

/** A button for something that can't be undone, so it asks once more. `action` returns a message if it didn't work. */
export function ConfirmButton({
  id,
  action,
  label,
  about,
  question,
  confirm,
}: {
  id: number;
  action: (id: number) => Promise<string>;
  label: string;
  /** Whose it is, for screen readers. */
  about: string;
  question: string;
  confirm: string;
}) {
  const [asking, setAsking] = useState(false);
  const [message, setMessage] = useState("");
  const [pending, startAction] = useTransition();

  function run() {
    startAction(async () => {
      try {
        setMessage(await action(id));
      } catch {
        setMessage("That didn’t work. Check your connection and try again.");
      }
    });
  }

  if (!asking) {
    return (
      <div>
        <button type="button" className="plain" aria-label={`${label} for ${about}`} onClick={() => setAsking(true)}>
          {label}
        </button>
      </div>
    );
  }
  return (
    <div>
      <p>{question}</p>
      <div className="acts" style={{ marginTop: 0 }}>
        <button type="button" className="plain" autoFocus disabled={pending} onClick={run}>
          {pending ? "One moment…" : confirm}
        </button>
        <button type="button" className="plain" disabled={pending} onClick={() => { setAsking(false); setMessage(""); }}>
          Keep it
        </button>
      </div>
      <p role="alert">{message}</p>
    </div>
  );
}
