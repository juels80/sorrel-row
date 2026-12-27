import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { ReserveForm } from "@/components/reserve-form";
import { getNights } from "@/lib/db/bookings";

export const metadata: Metadata = { title: "Reserve" };

export default function ReservePage() {
  return (
    <section className="dark">
      <div className="in">
        <Suspense fallback={<Loading />}>
          <Reserve />
        </Suspense>
      </div>
    </section>
  );
}

async function Reserve() {
  await connection(); // The open nights depend on today's date, so work them out per visit.
  return <ReserveForm nights={await getNights()} />;
}

function Loading() {
  return (
    <div style={{ minHeight: "80vh" }}>
      <h1>Choose your night and your table</h1>
      <p className="lead">Checking which tables are free…</p>
    </div>
  );
}
