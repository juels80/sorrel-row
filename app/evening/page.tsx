import type { Metadata } from "next";
import { EveningSlider } from "@/components/evening-slider";

export const metadata: Metadata = { title: "The evening" };

export default function EveningPage() {
  return (
    <>
      <section>
        <div className="in" style={{ paddingBlock: 32 }}>
          <h1>Drag through the evening</h1>
        </div>
      </section>
      <EveningSlider />
    </>
  );
}
