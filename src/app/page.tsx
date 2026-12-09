import { Hero } from "@/components/hero/Hero";
import { Lifestyle } from "@/components/lifestyle/Lifestyle";
import { Manifesto } from "@/components/manifesto/Manifesto";

export default function Home() {
  return (
    <main>
      <Hero />
      <Lifestyle />
      <Manifesto />
    </main>
  );
}