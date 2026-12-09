import { Hero } from "@/components/hero/Hero";
import { Lifestyle } from "@/components/lifestyle/Lifestyle";
import { OsDemo } from "@/components/os/OsDemo";

export default function Home() {
  return (
    <main>
      <Hero />
      <Lifestyle />
      <OsDemo />
    </main>
  );
}