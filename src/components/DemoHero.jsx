import {
  motion as Motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'framer-motion';
import { CheckCircle2, PhoneCall } from 'lucide-react';
import BlurText from './BlurText';
import ShaderBackground from './ShaderBackground';

const GRAIN_SVG = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.7' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3CfeComponentTransfer%3E%3CfeFuncR type='linear' slope='1.8' intercept='-0.4'/%3E%3CfeFuncG type='linear' slope='1.8' intercept='-0.4'/%3E%3CfeFuncB type='linear' slope='1.8' intercept='-0.4'/%3E%3C/feComponentTransfer%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`;

const scrollToId = (e, id) => {
  e.preventDefault();
  const el = document.getElementById(id);
  if (el) {
    const y = el.getBoundingClientRect().top + window.pageYOffset - 100;
    window.scrollTo({ top: y, behavior: 'smooth' });
  }
};

export default function DemoHero({ onRequestSetup }) {
  const shouldReduceMotion = useReducedMotion();
  const { scrollY } = useScroll();
  const backgroundScale = useTransform(scrollY, [0, 700], [1, 1.08]);
  const contentY = useTransform(scrollY, [0, 600], [0, 60]);
  const contentOpacity = useTransform(scrollY, [0, 500], [1, 0.35]);

  return (
    // Outer wrapper: same horizontal padding as the navbar, and top padding
    // that clears the fixed navbar so the hero sits right below it.
    <section
      id="demo-overview"
      className="w-full px-4 pb-6 pt-[84px] md:pt-[128px]"
    >
      <style>{`
        @keyframes grain-shift {
          0%, 100% { background-position: 0 0; }
          20% { background-position: -40px 30px; }
          40% { background-position: 60px -50px; }
          60% { background-position: -70px -20px; }
          80% { background-position: 30px 60px; }
        }
        .hero-grain { animation: grain-shift 0.8s steps(1) infinite; }
        @media (prefers-reduced-motion: reduce) { .hero-grain { animation: none; } }
      `}</style>

      {/* Hero card: same max width as the navbar */}
      {/* <div className="relative isolate mx-auto w-full overflow-hidden rounded-3xl border border-white/15 bg-black shadow-[0_20px_60px_-20px_rgba(0,0,0,0.8)] md:max-w-[1300px] min-h-[calc(100svh-110px)] md:min-h-[calc(100svh-170px)]"> */}
      <div className="relative isolate mx-auto w-full overflow-hidden rounded-3xl border border-white/15 bg-black md:max-w-[1300px]">
        {/* Shader background with scroll zoom */}
        <Motion.div
          style={shouldReduceMotion ? undefined : { scale: backgroundScale }}
          className="absolute inset-0 -z-20"
        >
          <ShaderBackground className="absolute inset-0 h-full w-full" />
        </Motion.div>

        {/* Overlays */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-black/35" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_center,rgba(0,0,0,0.35)_0%,transparent_70%)]"
        />
        <div
          aria-hidden="true"
          className="hero-grain pointer-events-none absolute -inset-20 -z-10 opacity-[0.6] mix-blend-overlay"
          style={{ backgroundImage: GRAIN_SVG, backgroundSize: '220px 220px' }}
        />

        {/* Content */}
        <Motion.div
          style={shouldReduceMotion ? undefined : { y: contentY, opacity: contentOpacity }}
          className="relative w-full"
        >
          {/* <div className="flex min-h-[calc(100svh-110px)] md:min-h-[calc(100svh-170px)] flex-col items-center justify-center px-4 py-12 text-center text-white"> */}
          <div className="flex flex-col items-center justify-center px-4 py-10 text-center text-white md:py-14">
            {/* Heading */}
            <BlurText
              as="h1"
              text="See Our AI Receptionist in Action, Step by Step"
              delay={50}
              animateBy="words"
              direction="top"
              className="mb-4 px-3 text-[36px] font-sans-medium leading-tight md:w-4/5 md:text-[64px]"
            />

            {/* Description */}
            <BlurText
              text="Meet Shalini, the AI receptionist for Aura Skin & Wellness Studio. Message her on WhatsApp or hear her take a call, just as your clients would."
              delay={55}
              animateBy="words"
              direction="top"
              className="mx-auto mb-8 w-4/5 text-center text-md text-white/70 md:mb-10 md:w-3/5 lg:w-1/2 md:text-lg"
            />

            {/* CTAs */}
            <div className="z-30 flex flex-wrap items-center justify-center gap-3 text-sm md:gap-4 md:text-lg">
              {/* Primary CTA */}
              <div className="group relative inline-flex">
                <div className="absolute -inset-1 rounded-full bg-blue-500/40 opacity-60 blur-lg transition-all duration-500 group-hover:-inset-1.5 group-hover:opacity-100" />
                <a
                  href="#whatsapp-demo"
                  onClick={(e) => scrollToId(e, 'whatsapp-demo')}
                  className="relative inline-flex items-center gap-2 overflow-hidden rounded-2xl bg-gradient-to-b from-blue-400 to-blue-600 px-6 py-3 font-sans-medium text-sm text-white shadow-[inset_0_1px_0_0_rgba(255,255,255,0.35),0_8px_24px_-8px_rgba(59,130,246,0.8)] transition-all duration-300 ease-out hover:-translate-y-0.5 hover:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.45),0_12px_32px_-6px_rgba(59,130,246,0.95)] active:translate-y-0 active:scale-95 motion-reduce:transition-none md:px-7 md:py-3.5 md:text-lg"
                >
                  <span className="pointer-events-none absolute inset-0 -translate-x-full skew-x-[-20deg] bg-gradient-to-r from-transparent via-white/40 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-full" />
                  <span className="relative">Start WhatsApp Demo</span>
                  <svg
                    className="relative h-4 w-4 transition-transform duration-300 group-hover:translate-y-1 md:h-5 md:w-5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M12 5v14M6 13l6 6 6-6" />
                  </svg>
                </a>
              </div>

              {/* Secondary CTA */}
              <a
                href="#voice-demo"
                onClick={(e) => scrollToId(e, 'voice-demo')}
                className="group inline-flex cursor-pointer items-center gap-2 rounded-2xl border border-white/20 bg-white/10 px-6 py-3 font-sans-medium text-sm text-white shadow-[inset_0_1px_0_0_rgba(255,255,255,0.15)] backdrop-blur-md transition-all duration-300 ease-out hover:-translate-y-0.5 hover:border-white hover:bg-white hover:text-black active:translate-y-0 active:scale-95 motion-reduce:transition-none md:px-7 md:py-3.5 md:text-lg"
              >
                Hear Voice Call
                <PhoneCall className="h-4 w-4 md:h-5 md:w-5" />
              </a>

              {/* Tertiary CTA */}
              <button
                type="button"
                onClick={() => onRequestSetup('Interested in setting up this AI Receptionist for our business.')}
                className="inline-flex cursor-pointer items-center gap-2 rounded-2xl border border-white/10 bg-transparent px-5 py-3 font-sans-medium text-sm text-white/80 transition-all duration-300 ease-out hover:-translate-y-0.5 hover:bg-white/10 hover:text-white active:translate-y-0 active:scale-95 motion-reduce:transition-none md:px-6 md:py-3.5 md:text-lg"
              >
                Request setup
              </button>
            </div>

            {/* Trust row */}
            <div className="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-3 text-[12px] font-sans-regular text-white/60 md:text-[14px] [&>span]:inline-flex [&>span]:items-center [&>span]:gap-2 [&_svg]:text-blue-400">
              <span><CheckCircle2 size={15} /> Answer calls 24/7</span>
              <span><CheckCircle2 size={15} /> Reply on WhatsApp</span>
              <span><CheckCircle2 size={15} /> Help request bookings</span>
            </div>
          </div>
        </Motion.div>

        {/* Bottom fade (kept inside the card) */}
        {/* <div className="pointer-events-none absolute bottom-0 left-0 z-20 h-32 w-full bg-gradient-to-b from-transparent to-black/80" /> */}
        <div className="pointer-events-none absolute bottom-0 left-0 z-20 h-16 w-full bg-gradient-to-b from-transparent to-black/60" />
      </div>
    </section>
  );
}