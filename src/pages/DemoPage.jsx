import { useCallback, useEffect, useRef, useState } from 'react';
import { site } from '../data/site';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import DemoContactModal from '../components/DemoContactModal';
import DemoHero from '../components/DemoHero';
import DemoWhatsApp from '../components/DemoWhatsApp';
import DemoVoice from '../components/DemoVoice';
import DemoAction from '../components/DemoAction';
import { KEYFRAMES } from '../components/demoStyles';

export default function DemoPage() {
  const [contactOpen, setContactOpen] = useState(false);
  const [contactTopic, setContactTopic] = useState('');
  const hasAutoPrompted = useRef(false);

  // SEO / document metadata for this page
  useEffect(() => {
    const prevTitle = document.title;
    const prevBg = document.body.style.backgroundColor;
    const metaDesc = document.querySelector('meta[name="description"]');
    const prevDesc = metaDesc?.getAttribute('content') ?? null;
    const canonical = document.querySelector('link[rel="canonical"]');
    const prevCanonical = canonical?.getAttribute('href') ?? null;

    document.title = 'Live AI Receptionist Demo — WhatsApp & Multilingual Voice | Revate AI';
    document.body.style.backgroundColor = '#ffffff';
    metaDesc?.setAttribute(
      'content',
      'Interactive AI Receptionist demo by Revate AI in Chennai. Test WhatsApp booking automation and preview English & Tamil voice call handling.'
    );
    canonical?.setAttribute('href', `${site.url}demo`);

    return () => {
      document.title = prevTitle;
      document.body.style.backgroundColor = prevBg;
      if (metaDesc && prevDesc !== null) metaDesc.setAttribute('content', prevDesc);
      if (canonical && prevCanonical !== null) canonical.setAttribute('href', prevCanonical);
    };
  }, []);

  // Explicit open (buttons): always opens, and stops any later auto-prompt
  const openContactModal = useCallback((topic = '') => {
    hasAutoPrompted.current = true;
    if (topic) setContactTopic(topic);
    setContactOpen(true);
  }, []);

  // Auto open (scrolled to action card, or voice audio finished): only once
  const autoPromptContact = useCallback(() => {
    if (hasAutoPrompted.current) return;
    hasAutoPrompted.current = true;
    setContactOpen(true);
  }, []);

  return (
    <div className="min-h-screen bg-white">
      <style>{KEYFRAMES}</style>
      <Navbar />

      <main className="relative bg-white text-[#0f172a] overflow-x-hidden [font-family:'DM_Sans','Inter',system-ui,-apple-system,sans-serif]">
        <DemoHero onRequestSetup={openContactModal} />
        <DemoWhatsApp />
        <DemoVoice onCallEnded={autoPromptContact} />
        <DemoAction onOpenContact={openContactModal} onReach={autoPromptContact} />

        {/* Smooth white-to-black curve matching homepage transition into Footer */}
        <div aria-hidden="true" className="h-[45px] bg-black min-[700px]:h-[72px]">
          <div className="h-full w-full rounded-b-[48px] bg-white" />
        </div>
      </main>

      <Footer />

      <DemoContactModal
        open={contactOpen}
        onClose={() => setContactOpen(false)}
        initialTopic={contactTopic}
      />
    </div>
  );
}