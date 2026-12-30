import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { ConfirmButton } from "@/components/confirm-button";
import { SignInForm } from "@/components/sign-in-form";
import { diningTables, dollars, formatNight, pairings, privateTotal, restaurantToday, type Pairing } from "@/lib/booking";
import { getUpcomingBookings } from "@/lib/db/bookings";
import { getEnquiries } from "@/lib/db/enquiries";
import { getGiftCards } from "@/lib/db/gift-cards";
import { isOwner, signInProblem } from "@/lib/session";
import { cancelBooking, removeEnquiry, removeGiftCard, signOut } from "./actions";

export const metadata: Metadata = { title: "Bookings", robots: { index: false, follow: false } };

export default function AdminPage() {
  return (
    <section>
      <div className="in" style={{ minHeight: "70vh" }}>
        <h1>Bookings</h1>
        <Suspense fallback={<p className="lead">Loading…</p>}>
          <Admin />
        </Suspense>
      </div>
    </section>
  );
}

async function Admin() {
  await connection(); // Sessions and "upcoming" depend on the time, so wait for a real visit.
  if (!(await isOwner())) {
    const problem = signInProblem();
    return problem ? <p className="lead">Signing in is off. {problem}</p> : <SignInForm />;
  }

  const [bookings, enquiries, giftCards] = await Promise.all([getUpcomingBookings(), getEnquiries(), getGiftCards()]);
  const nights = Map.groupBy(bookings, (b) => b.date);
  const count = (n: number, thing: string) => `${n} ${thing}${n === 1 ? "" : "s"}`;

  return (
    <>
      <div className="acts">
        <p>{count(bookings.length, "upcoming booking")}</p>
        <form action={signOut}>
          <button className="plain">Sign out</button>
        </form>
      </div>
      {!bookings.length && <p className="lead">New bookings from the Reserve page will show here.</p>}
      {[...nights].map(([date, booked]) => (
        <section key={date} className="night">
          <h2>{formatNight(date, "long")}</h2>
          <p>
            {booked.length} of {diningTables.length} tables, {count(booked.reduce((sum, b) => sum + b.party, 0), "guest")}
          </p>
          <ul>
            {booked.map((b) => (
              <li key={b.id}>
                <div>
                  <h3>{b.name}</h3>
                  <PhoneLink phone={b.phone} />
                </div>
                <div>
                  Table {b.tableId}, party of {b.party}
                  <br />
                  Pairing: {pairingName(b.pairing)}
                </div>
                <div>{b.requests || "No requests"}</div>
                <ConfirmButton
                  id={b.id}
                  action={cancelBooking}
                  label="Cancel booking"
                  about={b.name}
                  question="Cancel for good and free the table?"
                  confirm="Yes, cancel it"
                />
              </li>
            ))}
          </ul>
        </section>
      ))}
      <section className="night">
        <h2>Private dinner enquiries</h2>
        <p>{enquiries.length ? "Newest first. Delete each one once you’ve dealt with it." : "None at the moment."}</p>
        <ul>
          {enquiries.map((q) => (
            <li key={q.id}>
              <div>
                <h3>{q.name}</h3>
                <PhoneLink phone={q.phone} />
              </div>
              <div>
                {q.guests} guests, about {dollars(privateTotal(q.guests, q.pairing))}
                <br />
                Pairing: {pairingName(q.pairing)}
              </div>
              <div>
                {q.occasion || "No occasion given"}
                <br />
                Sent {formatNight(restaurantToday(q.createdAt), "short")}
              </div>
              <ConfirmButton
                id={q.id}
                action={removeEnquiry}
                label="Delete enquiry"
                about={q.name}
                question="Delete this enquiry for good?"
                confirm="Yes, delete it"
              />
            </li>
          ))}
        </ul>
      </section>
      <section className="night">
        <h2>Gift cards</h2>
        <p>{giftCards.length ? "Newest first. Nothing was charged for these." : "None at the moment."}</p>
        <ul>
          {giftCards.map((g) => (
            <li key={g.id}>
              <div>
                <h3>{dollars(g.amount)}</h3>
                {g.code}
              </div>
              <div>
                For {g.to}, from {g.from}
                <br />
                Made {formatNight(restaurantToday(g.createdAt), "short")}
              </div>
              <div>
                {g.message || "No message"}
                <br />
                Front: {g.dish}
              </div>
              <ConfirmButton
                id={g.id}
                action={removeGiftCard}
                label="Delete gift card"
                about={g.to}
                question="Delete this gift card for good?"
                confirm="Yes, delete it"
              />
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}

const pairingName = (id: Pairing) => pairings.find((p) => p.id === id)?.label.toLowerCase();

function PhoneLink({ phone }: { phone: string }) {
  return <a href={`tel:${phone.replace(/[^\d+]/g, "")}`}>{phone}</a>;
}
