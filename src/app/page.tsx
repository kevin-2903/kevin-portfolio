import type { Metadata } from "next";
import Hero from "@/components/hero/Hero";
import TwistBand from "@/components/TwistBand";
import WorkIndex from "@/components/work/WorkIndex";
import About from "@/components/About";
import Experience from "@/components/Experience";
import Contact from "@/components/Contact";
import { ArriveAtHash } from "@/components/SmoothScroll";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function Home() {
  return (
    <>
      <Hero />
      <WorkIndex />
      <TwistBand />
      <About />
      <Experience />
      <Contact />
      <ArriveAtHash />
    </>
  );
}
