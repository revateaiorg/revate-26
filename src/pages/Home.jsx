import React, { useEffect, useRef, useState } from "react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import Preloader from "../components/Preloader";
import Navbar from "../components/Navbar";
import Hero from "../components/Hero";
import About from "../components/About";
import Services from "../components/Services";
import Work from "../components/Work";
import Contact from "../components/Contact";
import Footer from "../components/Footer";
import Process from "../components/Process";
import FAQ from "../components/FAQ";
import CalBooking from "../components/CalBooking";

const Home = () => {
  const lenisRef = useRef(null);
  const [showPreloader, setShowPreloader] = useState(true);

  // Smooth scroll (must stay inside useEffect so your prerender step doesn't touch `window`)
  useEffect(() => {
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reduceMotion) return;

    const lenis = new Lenis({
      duration: 1.2, // higher = floatier, lower = snappier
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    // Keep scrolling locked while preloader is active
    if (showPreloader) lenis.stop();

    let rafId;
    const raf = (time) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    // Smooth anchor links (#about, #contact, ...)
    const onClick = (e) => {
      const link = e.target.closest?.('a[href^="#"]');
      if (!link) return;
      const hash = link.getAttribute("href");

      if (hash === "#") {
        e.preventDefault();
        lenis.scrollTo(0);
        return;
      }

      let target = null;
      try {
        target = document.querySelector(hash);
      } catch {
        return;
      }
      if (!target) return;

      e.preventDefault();
      lenis.scrollTo(target, { offset: -100 }); // matches your scroll-margin-top
    };
    document.addEventListener("click", onClick);

    return () => {
      cancelAnimationFrame(rafId);
      document.removeEventListener("click", onClick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  const handlePreloaderComplete = () => {
    setShowPreloader(false);
    lenisRef.current?.start();

    // If the URL has a hash (e.g. /#about from a cross-page link), scroll to it
    // after a short delay so the DOM/Lenis are fully ready.
    const hash = window.location.hash; // e.g. "#about"
    if (hash) {
      window.setTimeout(() => {
        const target = document.querySelector(hash);
        if (!target) return;
        if (lenisRef.current) {
          lenisRef.current.scrollTo(target, { offset: -100 });
        } else {
          const y = target.getBoundingClientRect().top + window.pageYOffset - 100;
          window.scrollTo({ top: y, behavior: "smooth" });
        }
      }, 120); // small delay so lenis has fully started
    }
  };

  return (
    <main className="bg-black w-full max-w-screen grain-overlay">
      {showPreloader && <Preloader onComplete={handlePreloaderComplete} />}
      <Navbar />
      <div className="relative">
        <div className="sticky top-0 z-0">
          <Hero />
        </div>
        <div className="relative z-10 bg-white rounded-t-[2rem] md:rounded-t-[3.5rem] shadow-[0_-40px_80px_-25px_rgba(0,0,0,0.7)]">
          <About />
          <Services />
        </div>
      </div>

      <div className="relative z-20 max-w-screen overflow-x-hidden bg-black">
        <Work />
        <Process />
        <FAQ />
        {/* <CalBooking /> */}
        <Contact />
        <Footer />
      </div>
    </main>
  );
};

export default Home;
