import Hero from "@/components/hero/Hero";
import TwistBand from "@/components/TwistBand";
import WorkIndex from "@/components/work/WorkIndex";
import About from "@/components/About";
import Experience from "@/components/Experience";
import Contact from "@/components/Contact";

export default function Home() {
  return (
    <>
      <Hero />
      <WorkIndex />
      <TwistBand />
      <About />
      <Experience />
      <Contact />
    </>
  );
}
