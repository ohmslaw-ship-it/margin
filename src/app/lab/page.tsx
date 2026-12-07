import type { Metadata } from "next";
import { LabContent } from "./LabContent";

export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
  },
};

export default function LabPage() {
  return <LabContent />;
}