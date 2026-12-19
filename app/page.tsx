import React from "react";
import Navbar from "@/components/Navbar";
import Hero from "@/components/sections/Hero";
import Apps from "@/components/sections/apps/Apps";
import Journey from "@/components/sections/Journey";
import Skills from "@/components/sections/skills-variants/SkillsLedger";
import HowIWork from "@/components/sections/HowIWork";
import Certifications from "@/components/sections/Certifications";
import Contact from "@/components/sections/Contact";
import Footer from "@/components/Footer";

// Reads oldest to newest: college, KritiLabs, each project in order, the current one last.
// Then what that work built up (skills, approach) and how to get in touch.
export default function Home() {
  return (
    <>
      <Navbar />
      <main className="grow">
        <Hero />
        <Apps />
        <Journey />
        <Skills />
        <HowIWork />
        <Certifications />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
