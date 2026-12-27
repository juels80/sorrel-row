"use client";

import { useState } from "react";
import { DINNER_PRICE, dinnerTotal, dollars } from "@/lib/booking";
import { Choices } from "./choices";
import { Photo } from "./photo";
import { useVisit } from "./visit-provider";

const amounts = [
  { value: DINNER_PRICE, label: `${dollars(DINNER_PRICE)}, one dinner` },
  { value: dinnerTotal(2, "none"), label: `${dollars(dinnerTotal(2, "none"))}, dinner for two` },
  { value: dinnerTotal(2, "wine"), label: `${dollars(dinnerTotal(2, "wine"))}, two with wine` },
];

export function GiftDesigner() {
  const { courses } = useVisit();
  const [amount, setAmount] = useState(amounts[1].value);
  const [front, setFront] = useState(1);
  const [to, setTo] = useState("Maya");
  const [from, setFrom] = useState("Daniel");
  const [message, setMessage] = useState("Happy birthday. Bring someone nice.");
  const [added, setAdded] = useState(false);
  const dish = courses[front].dish;

  return (
    <section>
      <div className="in two">
        <div>
          <h1>Give someone dinner</h1>
          <div style={{ marginTop: 32 }}>
            <Choices legend="Amount" options={amounts} value={amount} onChange={(v) => { setAmount(v); setAdded(false); }} />
            <Choices
              legend="Dish on the front"
              options={courses.map((c, i) => ({ value: i, label: c.dish.short }))}
              value={front}
              onChange={setFront}
            />
            <div className="pair">
              <div>
                <label htmlFor="to">To</label>
                <input id="to" maxLength={24} value={to} onChange={(e) => setTo(e.target.value)} />
              </div>
              <div>
                <label htmlFor="from">From</label>
                <input id="from" maxLength={24} value={from} onChange={(e) => setFrom(e.target.value)} />
              </div>
            </div>
            <label htmlFor="message">Message</label>
            <input id="message" maxLength={70} value={message} onChange={(e) => setMessage(e.target.value)} />
            <button className="btn" type="button" onClick={() => setAdded(true)}>Add to basket</button>
            <p className="msg" role="status">
              {added && `On a live site, this ${dollars(amount)} card would go to checkout.`}
            </p>
          </div>
        </div>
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
