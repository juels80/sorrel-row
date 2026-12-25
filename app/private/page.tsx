import type { Metadata } from "next";
import Image from "next/image";
import { PrivatePlanner } from "@/components/private-planner";

export const metadata: Metadata = { title: "Private dinners" };

export default function PrivatePage() {
  return (
    <>
      <Image
        className="banner"
        src="/img/room.jpg"
        alt="A long table laid with linen, glasses, herbs and lit candles"
        width={1600}
        height={1067}
        sizes="100vw"
        preload
      />
      <PrivatePlanner />
    </>
  );
}
