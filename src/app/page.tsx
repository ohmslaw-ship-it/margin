import { Hero } from "@/components/hero/Hero";
import { Manifesto } from "@/components/manifesto/Manifesto";

export default function Home() {
  return (
    <main>
      <Hero />
      <section className="flex h-[150vh] items-center justify-center">
        <p className="font-[family-name:var(--font-sans)] text-sm opacity-50">
          Next: lifestyle photo
        </p>
      </section>
      <Manifesto />
    </main>
  );
}