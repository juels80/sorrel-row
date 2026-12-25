import type { Metadata } from "next";
import { GiftDesigner } from "@/components/gift-designer";

export const metadata: Metadata = { title: "Gift cards" };

export default function GiftsPage() {
  return <GiftDesigner />;
}
