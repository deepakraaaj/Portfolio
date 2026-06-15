import React from "react";
import Navbar from "@/components/Navbar";
import Hero from "@/components/sections/Hero";
import Summary from "@/components/sections/Summary";
import Impact from "@/components/sections/Impact";
import Skills from "@/components/sections/Skills";
import Experience from "@/components/sections/Experience";
import Projects from "@/components/sections/Projects";
import ProductThinking from "@/components/sections/ProductThinking";
import AiThinking from "@/components/sections/AiThinking";
import Certifications from "@/components/sections/Certifications";
import Education from "@/components/sections/Education";
import Contact from "@/components/sections/Contact";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <>
      <Navbar />
      <main className="grow">
        <Hero />
        <Summary />
        <Impact />
        <Skills />
        <Experience />
        <Projects />
        <ProductThinking />
        <AiThinking />
        <Certifications />
        <Education />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
