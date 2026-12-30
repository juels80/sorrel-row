"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { createGiftCard } from "@/app/gifts/actions";
import { dollars } from "@/lib/booking";
import { GIFT_MESSAGE_MAX, GIFT_NAME_MAX, checkGift, giftAmounts, type GiftErrors } from "@/lib/gift";
import { Choices } from "./choices";
import { Field } from "./contact-fields";
import { Photo } from "./photo";
import { useVisit } from "./visit-provider";

export function GiftDesigner() {
  const { courses } = useVisit();
  const [amount, setAmount] = useState(giftAmounts[1].value);
  const [front, setFront] = useState(1);
  const [to, setTo] = useState("");
  const [from, setFrom] = useState("");
  const [message, setMessage] = useState("Happy birthday. Bring someone nice.");
  const [errors, setErrors] = useState<GiftErrors>({});
  const [problem, setProblem] = useState("");
  const [code, setCode] = useState("");
  const [saving, startSaving] = useTransition();
  const dish = courses[front].dish;

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const showErrors = (found: GiftErrors) => {
      setErrors(found);
      const first = Object.keys(found)[0];
      if (first) (form.elements.namedItem(first) as HTMLInputElement).focus();
      return Boolean(first);
    };
    setProblem("");
    if (showErrors(checkGift(to, from)) || saving) return;

    startSaving(async () => {
      try {
        const result = await createGiftCard({ amount, dish: dish.name, to, from, message });
        if (result.ok) {
          // Show the card that was saved, even if something was changed while waiting.
          setAmount(amount);
          setFront(front);
          setTo(to);
          setFrom(from);
          setMessage(message);
          setCode(result.code);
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

  function another() {
    setCode("");
    setTo("");
  }

  return (
    <section>
      <div className="in two">
        {code ? (
          <Saved code={code} onAnother={another} />
        ) : (
          <div>
            <h1>Give someone dinner</h1>
            <form noValidate onSubmit={submit} style={{ marginTop: 32 }}>
              <Choices legend="Amount" options={giftAmounts} value={amount} onChange={setAmount} />
              <Choices
                legend="Dish on the front"
                options={courses.map((c, i) => ({ value: i, label: c.dish.short }))}
                value={front}
                onChange={setFront}
              />
              <div className="pair">
                <Field name="to" label="To" maxLength={GIFT_NAME_MAX} value={to} onChange={(e) => setTo(e.target.value)} error={errors.to} />
                <Field name="from" label="From" maxLength={GIFT_NAME_MAX} value={from} onChange={(e) => setFrom(e.target.value)} error={errors.from} />
              </div>
              <Field name="message" label="Message" maxLength={GIFT_MESSAGE_MAX} value={message} onChange={(e) => setMessage(e.target.value)} />
              <p style={{ marginTop: 20 }}>
                This is a concept site, so please use made-up names. What you enter is saved, but nothing is charged.
              </p>
              <button className="btn">{saving ? "Saving…" : "Create gift card"}</button>
              <p className="msg" role="alert">{problem}</p>
            </form>
          </div>
        )}
        <div style={{ alignSelf: "center" }}>
          <div className="card">
            <Photo src={dish.photo} alt={dish.name} sizes="(max-width: 760px) 46vw, 23vw" />
            <h3>Sorrel Row</h3>
            <p>{message}</p>
            <p>
              {to && <>For {to}<br /></>}
              {from && <>from {from}<br /></>}
              {dollars(amount)}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

function Saved({ code, onAnother }: { code: string; onAnother: () => void }) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus({ preventScroll: true }), []);
  return (
    <div>
      <h1 ref={heading} tabIndex={-1}>Your gift card is saved</h1>
      <p className="lead">Its code is</p>
      <p className="big" style={{ fontSize: "clamp(30px, 3.4vw, 44px)" }}>{code}</p>
      <p style={{ marginTop: 20 }}>
        This is a concept site. Nothing was charged, and the card can’t be spent on a real dinner.
      </p>
      <button className="btn" type="button" onClick={onAnother}>Design another card</button>
    </div>
  );
}
