import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { CancelBooking } from "@/components/cancel-booking";
import { SignInForm } from "@/components/sign-in-form";
import { diningTables, formatNight, pairings } from "@/lib/booking";
import { getUpcomingBookings } from "@/lib/db/bookings";
import { canSignIn, isOwner } from "@/lib/session";
import { signOut } from "./actions";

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
    return canSignIn() ? (
      <SignInForm />
    ) : (
      <p className="lead">Signing in is off until ADMIN_PASSWORD is set to at least 16 characters.</p>
    );
  }

  const bookings = await getUpcomingBookings();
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
                  <a href={`tel:${b.phone.replace(/[^\d+]/g, "")}`}>{b.phone}</a>
                </div>
                <div>
                  Table {b.tableId}, party of {b.party}
                  <br />
                  Pairing: {pairings.find((p) => p.id === b.pairing)?.label.toLowerCase()}
                </div>
                <div>{b.requests || "No requests"}</div>
                <CancelBooking id={b.id} name={b.name} />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}
