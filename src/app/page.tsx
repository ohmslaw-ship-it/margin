import { SiteHeader } from "@/components/header/SiteHeader";
import { Hero } from "@/components/hero/Hero";
import { Lifestyle } from "@/components/lifestyle/Lifestyle";
import { OsDemo } from "@/components/os/OsDemo";
import { Hardware } from "@/components/hardware/Hardware";
import { Footer } from "@/components/footer/Footer";
import { Preorder } from "@/components/preorder/Preorder";
import { ScreenTime } from "@/components/screentime/ScreenTime";
import { WhatItDoesntDo } from "@/components/without/WhatItDoesntDo";

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main>
        <Hero />
        <Lifestyle />
        <OsDemo />
        <WhatItDoesntDo />
        <ScreenTime />
        <Hardware />
        <Preorder />
      </main>
      <Footer />
    </>
  );
}