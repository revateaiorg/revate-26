import { useEffect, useRef } from 'react';
import { ArrowUpRight, Sparkles } from 'lucide-react';
import { site } from '../data/site';
import { CONTAINER } from './demoStyles';

/**
 * Props:
 *  - onOpenContact(topic): open the contact modal with a prefilled topic
 *  - onReach: fired once the section has been in view ~1.6s
 *    (the page uses it to auto-open the contact popup)
 */
export default function DemoAction({ onOpenContact, onReach }) {
  const sectionRef = useRef(null);

  useEffect(() => {
    const target = sectionRef.current;
    if (!target) return;

    let delayTimer = null;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry?.isIntersecting) {
          if (delayTimer === null) {
            delayTimer = window.setTimeout(() => {
              delayTimer = null;
              onReach?.();
            }, 1600);
          }
        } else if (delayTimer) {
          window.clearTimeout(delayTimer);
          delayTimer = null;
        }
      },
      { threshold: 0.6 }
    );

    observer.observe(target);
    return () => {
      if (delayTimer) window.clearTimeout(delayTimer);
      observer.disconnect();
    };
  }, [onReach]);

  return (
    <section
      id="demo-action"
      ref={sectionRef}
      className="bg-[#f8fbff] pt-[92px] pb-[108px] max-[760px]:pt-16 max-[760px]:pb-[76px]"
    >
      <div className={CONTAINER}>
        <div className="relative overflow-hidden flex items-center justify-between gap-8 px-10 py-12 rounded-[26px] border border-[#dce8f8] bg-gradient-to-br from-white to-[#f5f9ff] text-[#172640] shadow-[0_24px_60px_-40px_rgba(25,76,150,0.3),0_5px_20px_rgba(18,47,87,0.04)] before:content-[''] before:absolute before:w-[340px] before:h-[240px] before:-right-[120px] before:-top-[120px] before:rounded-full before:bg-[radial-gradient(circle,rgba(63,137,238,0.13),transparent_70%)] before:pointer-events-none max-[980px]:flex-col max-[980px]:items-start max-[980px]:px-7 max-[760px]:py-[34px] max-[760px]:bg-white max-[420px]:px-[22px]">
          <div>
            <span className="inline-flex items-center gap-1.5 px-[11px] py-[5px] rounded-full bg-[#edf5ff] border border-[#d9e9fc] text-[10.5px] font-bold tracking-[0.08em] text-[#1c63c8]">
              <Sparkles size={13} /> CUSTOM SETUP REQUEST
            </span>
            <h2 className="mt-3 mb-2 text-[length:clamp(24px,3vw,34px)] leading-[1.15] tracking-[-0.03em] font-semibold text-[#13213b]">
              Make Shalini work for your business.
            </h2>
            <p className="m-0 max-w-[540px] text-[14.5px] leading-[1.6] text-[#586984]">
              Tell us how your team works. We’ll tailor the receptionist to your services,
              call flow, and booking process.
            </p>
          </div>

          <div className="flex flex-wrap gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onOpenContact('Interested in setting up WhatsApp & Voice AI Receptionist for our business.')}
              className="inline-flex items-center gap-2 px-[22px] py-[13px] rounded-[13px] border-0 text-sm font-[650] text-white cursor-pointer bg-gradient-to-b from-[#3b82f6] to-[#2563eb] shadow-[0_10px_28px_-6px_rgba(59,130,246,0.75)] transition duration-200 hover:-translate-y-px hover:brightness-105"
            >
              Send Enquiry <ArrowUpRight size={17} />
            </button>
            <a
              href={site.bookingUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-5 py-[13px] rounded-[13px] border border-[#d2deed] bg-white text-sm font-semibold text-[#244064] no-underline transition duration-200 hover:bg-[#eff6ff] hover:border-[#b7cbea]"
            >
              Book 15-min Call
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
