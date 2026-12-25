import type { Metadata } from "next";
import { MenuExplorer } from "@/components/menu-explorer";
import { VisitEstimate } from "@/components/visit-estimate";
import { DINNER_PRICE, pairingPrice } from "@/lib/booking";

export const metadata: Metadata = { title: "Menu" };

export default function MenuPage() {
  return (
    <>
      <section>
        <div className="in">
          <h1>Five plates, ${DINNER_PRICE}</h1>
          <p className="lead">
            Per guest. Add wine for ${pairingPrice("wine")}, or a pairing without alcohol for ${pairingPrice("alcohol-free")}.
          </p>
          <MenuExplorer />
        </div>
      </section>
      <section className="tint">
        <div className="in">
          <h2>Work out your evening</h2>
          <VisitEstimate />
        </div>
      </section>
    </>
  );
}
