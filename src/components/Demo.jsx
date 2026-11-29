import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  CalendarCheck,
  CheckCircle2,
  CheckCheck,
  ChevronLeft,
  Clock3,
  Grid3x3,
  MessageCircle,
  Mic,
  MicOff,
  Pause,
  Phone,
  PhoneCall,
  PhoneOff,
  Play,
  Plus,
  RotateCcw,
  Send,
  Sparkles,
  Users,
  Video,
  Volume2,
  VolumeX,
} from 'lucide-react';
import englishVoiceSample from '../assets/audio/recording.wav';
import { site } from '../data/site';
import Navbar from './Navbar';
import Footer from './Footer';
import DemoContactModal from './DemoContactModal';
import './Demo.css';

const VOICE_AUDIO_TRACKS = {
  en: {
    id: 'en',
    label: 'English',
    src: englishVoiceSample,
  },
  ta: {
    id: 'ta',
    label: 'Tamil',
    // Swap with dedicated Tamil audio file when added
    src: englishVoiceSample,
  },
};

const INITIAL_CONVERSATION = [
  {
    from: 'agent',
    text: 'Hi! This is Shalini from Aura Skin & Wellness Studio. How can I help you today?',
    stage: 0,
  },
  {
    from: 'client',
    text: 'Hi! I’d like to know about your facial services and book an appointment.',
    stage: 0,
  },
  {
    from: 'agent',
    text: 'Of course! We offer HydraFacial, Deep Cleansing Facial, and Anti-Aging Treatments. Which one are you looking for?',
    stage: 1,
  },
  {
    from: 'client',
    text: 'HydraFacial. Can I come in this Saturday at 11 AM?',
    stage: 1,
  },
  {
    from: 'agent',
    text: 'I can request Saturday at 11:00 AM for you. May I have your name and phone number so the studio can confirm?',
    stage: 2,
  },
  {
    from: 'client',
    text: 'I’m Ananya. My number is +91 98XXXXXX42.',
    stage: 2,
  },
  {
    from: 'agent',
    text: 'Thank you, Ananya! Your HydraFacial request for Saturday at 11:00 AM is logged. Our team will confirm shortly.',
    stage: 2,
  },
];

const QUICK_TEST_PROMPTS = [
  'What treatments do you offer?',
  'Do you have slots on Sunday at 4 PM?',
  'How long does a HydraFacial take?',
  'Book for Rahul, +91 98401 22334',
];

const CHAT_STAGES = [
  {
    step: '01',
    title: 'Greeting & intent',
    desc: 'Answers immediately and identifies the service the client wants.',
  },
  {
    step: '02',
    title: 'Slot qualification',
    desc: 'Shares service options and checks preferred date and time.',
  },
  {
    step: '03',
    title: 'Lead handoff',
    desc: 'Captures name and mobile number for your team to confirm.',
  },
];

const VOICE_CAPABILITIES = [
  {
    icon: Clock3,
    title: 'First-ring pickup',
    desc: 'Answers inbound calls 24/7, including evenings and weekends.',
  },
  {
    icon: MessageCircle,
    title: 'Natural responses',
    desc: 'Handles service and timing questions without keypad menus.',
  },
  {
    icon: CalendarCheck,
    title: 'Booking capture',
    desc: 'Collects treatment, preferred slot, name, and phone number.',
  },
  {
    icon: Users,
    title: 'Team handoff',
    desc: 'Sends call summaries to staff or routes urgent calls live.',
  },
];

const SECTIONS = [
  { id: 'demo-overview', label: 'Overview' },
  { id: 'whatsapp-demo', label: 'WhatsApp' },
  { id: 'voice-demo', label: 'Voice' },
  { id: 'demo-action', label: 'Get Setup' },
];

function getContextualReply(rawText, fallbackIndex) {
  const text = rawText.toLowerCase();

  if (/\d{5,}/.test(text) || text.includes('name is') || text.includes('book for')) {
    return 'Thank you! I have noted your details. Our front-desk team will confirm your appointment shortly.';
  }
  if (text.includes('price') || text.includes('cost') || text.includes('much') || text.includes('fee')) {
    return 'HydraFacial pricing depends on the session tier. Would you like me to reserve a quick consultation slot?';
  }
  if (text.includes('long') || text.includes('duration') || text.includes('time take') || text.includes('minutes')) {
    return 'A standard HydraFacial takes 45 to 60 minutes with zero downtime. Would you like to check weekend slots?';
  }
  if (text.includes('service') || text.includes('treatment') || text.includes('facial') || text.includes('offer')) {
    return 'We offer HydraFacial, Deep Cleansing Facial, Anti-Aging Care, and Glow Peels. Which one would you like to book?';
  }
  if (
    text.includes('sunday') ||
    text.includes('saturday') ||
    text.includes('monday') ||
    text.includes('tomorrow') ||
    text.includes('slot') ||
    text.includes('pm') ||
    text.includes('am')
  ) {
    return 'That slot looks open to request. Could you share your name and phone number so the studio can confirm?';
  }

  const fallbacks = [
    'Happy to help! Which treatment are you interested in, and what day works best?',
    'Of course—I can pass that request to the team. May I have your name and phone number?',
    'Noted! Our team will follow up with confirmation details shortly.',
  ];
  return fallbacks[fallbackIndex % fallbacks.length];
}

function formatClock(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

function formatCallTimer(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return '00:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function IosStatusBar({ light = false }) {
  return (
    <div className={`ios-statusbar ${light ? 'is-light' : ''}`} aria-hidden="true">
      <span className="ios-time">9:41</span>
      <div className="ios-dynamic-island">
        <span className="ios-camera-lens" />
      </div>
      <div className="ios-status-icons">
        <svg width="14" height="9" viewBox="0 0 15 10" fill="currentColor">
          <rect x="0" y="6.5" width="2.4" height="3.5" rx="0.7" />
          <rect x="3.8" y="4.5" width="2.4" height="5.5" rx="0.7" />
          <rect x="7.6" y="2.3" width="2.4" height="7.7" rx="0.7" />
          <rect x="11.4" y="0" width="2.4" height="10" rx="0.7" />
        </svg>
        <svg width="12" height="9" viewBox="0 0 16 12" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
          <path d="M1.5 4.2C5.2 0.9 10.8 0.9 14.5 4.2" />
          <path d="M4.1 6.9C6.3 4.9 9.7 4.9 11.9 6.9" />
          <circle cx="8" cy="10" r="1.2" fill="currentColor" stroke="none" />
        </svg>
        <svg width="20" height="10" viewBox="0 0 24 12" fill="none">
          <rect x="0.8" y="1" width="19.5" height="10" rx="2.8" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.2" />
          <rect x="2.4" y="2.6" width="15.2" height="6.8" rx="1.5" fill="currentColor" />
          <path d="M21.8 4.2V7.8C22.5 7.4 22.8 6.8 22.8 6C22.8 5.2 22.5 4.6 21.8 4.2Z" fill="currentColor" fillOpacity="0.5" />
        </svg>
      </div>
    </div>
  );
}

export default function Demo() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const [sequence, setSequence] = useState(true);
  const [activeStage, setActiveStage] = useState(0);
  const [activeSection, setActiveSection] = useState('demo-overview');

  // Voice call states
  const [voiceLang, setVoiceLang] = useState('en');
  const [playing, setPlaying] = useState(false);
  const [speakerActive, setSpeakerActive] = useState(true);
  const [muted, setMuted] = useState(false);
  const [keypadOpen, setKeypadOpen] = useState(false);
  const [keypadDigits, setKeypadDigits] = useState('');
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(120);

  // Action Card + Contact Popup state
  const [contactOpen, setContactOpen] = useState(false);
  const [contactTopic, setContactTopic] = useState('');
  const hasAutoPrompted = useRef(false);
  const actionSectionRef = useRef(null);

  const responseIndex = useRef(0);
  const timers = useRef([]);
  const listRef = useRef(null);
  const audioRef = useRef(null);

  const activeTrack = VOICE_AUDIO_TRACKS[voiceLang];

  const waveformBars = useMemo(
    () =>
      Array.from({ length: 24 }, (_, i) =>
        Math.round(28 + Math.abs(Math.sin(i * 0.72)) * 56 + Math.cos(i * 1.4) * 12)
      ),
    []
  );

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

  // Track active 100vh section for the quick rail
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      { threshold: 0.45 }
    );

    SECTIONS.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  // Auto-open contact popup once at the right moment (when reaching Action Card)
  useEffect(() => {
    const target = actionSectionRef.current;
    if (!target) return;

    let delayTimer = null;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry?.isIntersecting && !hasAutoPrompted.current) {
          delayTimer = window.setTimeout(() => {
            if (!hasAutoPrompted.current) {
              hasAutoPrompted.current = true;
              setContactOpen(true);
            }
          }, 1600);
        } else if (!entry?.isIntersecting && delayTimer) {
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
  }, []);

  const clearTimers = () => {
    timers.current.forEach(window.clearTimeout);
    timers.current = [];
  };

  const formatMsgTime = () =>
    new Intl.DateTimeFormat('en', { hour: 'numeric', minute: '2-digit' }).format(new Date());

  const replay = () => {
    clearTimers();
    setMessages([]);
    setTyping(false);
    setSequence(true);
    setActiveStage(0);

    INITIAL_CONVERSATION.forEach((message, index) => {
      const delay = index === 0 ? 400 : index * 1350;
      timers.current.push(
        window.setTimeout(() => {
          setActiveStage(message.stage);
          if (message.from === 'agent') setTyping(true);
          timers.current.push(
            window.setTimeout(
              () => {
                setMessages((all) => [...all, { ...message, time: formatMsgTime() }]);
                setTyping(false);
                if (index === INITIAL_CONVERSATION.length - 1) setSequence(false);
              },
              message.from === 'agent' ? 580 : 0
            )
          );
        }, delay)
      );
    });
  };

  const showFullConversation = () => {
    clearTimers();
    setTyping(false);
    setSequence(false);
    setActiveStage(2);
    const stamp = formatMsgTime();
    setMessages(INITIAL_CONVERSATION.map((m) => ({ ...m, time: stamp })));
  };

  useEffect(() => {
    replay();
    return () => clearTimers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' });
    }
  }, [messages, typing]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const onLoaded = () => {
      if (Number.isFinite(audio.duration) && audio.duration > 0) {
        setDuration(audio.duration);
      }
    };
    const onTimeUpdate = () => setCurrentTime(audio.currentTime);
    const onEnded = () => {
      setPlaying(false);
      setCurrentTime(0);
      if (!hasAutoPrompted.current) {
        hasAutoPrompted.current = true;
        setContactOpen(true);
      }
    };
    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);

    audio.addEventListener('loadedmetadata', onLoaded);
    audio.addEventListener('durationchange', onLoaded);
    audio.addEventListener('timeupdate', onTimeUpdate);
    audio.addEventListener('ended', onEnded);
    audio.addEventListener('play', onPlay);
    audio.addEventListener('pause', onPause);

    if (audio.readyState >= 1) onLoaded();

    return () => {
      audio.removeEventListener('loadedmetadata', onLoaded);
      audio.removeEventListener('durationchange', onLoaded);
      audio.removeEventListener('timeupdate', onTimeUpdate);
      audio.removeEventListener('ended', onEnded);
      audio.removeEventListener('play', onPlay);
      audio.removeEventListener('pause', onPause);
    };
  }, []);

  const openContactModal = (topic = '') => {
    hasAutoPrompted.current = true;
    if (topic) setContactTopic(topic);
    setContactOpen(true);
  };

  const switchVoiceLanguage = async (lang) => {
    if (lang === voiceLang) return;
    const wasPlaying = playing;
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
    }
    setPlaying(false);
    setCurrentTime(0);
    setVoiceLang(lang);

    if (wasPlaying && audio) {
      window.setTimeout(async () => {
        try {
          audio.load();
          audio.muted = muted || !speakerActive;
          await audio.play();
          setPlaying(true);
        } catch {
          setPlaying(false);
        }
      }, 40);
    }
  };

  const send = (value = input) => {
    const text = value.trim();
    if (!text) return;

    if (sequence) {
      clearTimers();
      setSequence(false);
      setActiveStage(2);
      const stamp = formatMsgTime();
      setMessages([
        ...INITIAL_CONVERSATION.map((m) => ({ ...m, time: stamp })),
        { from: 'client', text, time: stamp },
      ]);
    } else {
      setMessages((all) => [...all, { from: 'client', text, time: formatMsgTime() }]);
    }

    setInput('');
    setTyping(true);
    const answer = getContextualReply(text, responseIndex.current++);
    timers.current.push(
      window.setTimeout(() => {
        setMessages((all) => [...all, { from: 'agent', text: answer, time: formatMsgTime() }]);
        setTyping(false);
      }, 900)
    );
  };

  const startPlayback = async () => {
    const audio = audioRef.current;
    if (!audio) return;
    setSpeakerActive(true);
    audio.muted = muted;
    try {
      await audio.play();
      setPlaying(true);
    } catch {
      setPlaying(false);
    }
  };

  const togglePlay = async () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (playing) {
      audio.pause();
      setPlaying(false);
    } else {
      await startPlayback();
    }
  };

  const handleSpeakerPress = async () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (!playing) {
      if (muted) {
        setMuted(false);
        audio.muted = false;
      }
      await startPlayback();
      return;
    }

    const nextSpeaker = !speakerActive;
    setSpeakerActive(nextSpeaker);
    audio.muted = !nextSpeaker || muted;
  };

  const handleMuteToggle = () => {
    const audio = audioRef.current;
    const nextMuted = !muted;
    setMuted(nextMuted);
    if (audio) {
      audio.muted = nextMuted || !speakerActive;
    }
  };

  const handleRestartAudio = async () => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = 0;
    setCurrentTime(0);
    await startPlayback();
  };

  const handleEndCallPreview = () => {
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
    }
    setPlaying(false);
    setCurrentTime(0);
    setKeypadOpen(false);
    setKeypadDigits('');
  };

  const handleSeek = (e) => {
    const audio = audioRef.current;
    if (!audio || !duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    const targetTime = ratio * duration;
    audio.currentTime = targetTime;
    setCurrentTime(targetTime);
  };

  const playingProgress = duration > 0 ? Math.min(1, currentTime / duration) : 0;

  return (
    <div className="demo-shell bg-white">
      <Navbar />

      {/* Desktop quick section dots for smooth 100vh client walkthrough */}
      {/* <aside className="demo-section-rail" aria-label="Demo section navigation">
        {SECTIONS.map((sec) => (
          <a
            key={sec.id}
            href={`#${sec.id}`}
            className={`demo-rail-item ${activeSection === sec.id ? 'is-active' : ''}`}
          >
            <span>{sec.label}</span>
            <i aria-hidden="true" />
          </a>
        ))}
      </aside> */}

      <main className="demo-page">
        {/* SECTION 1 (100vh): Grounded Agency Demo Landing */}
        <section id="demo-overview" className="max-h-screen demo-viewport-section demo-hero-section">
          <div className="demo-container demo-hero-grid">
            <div className="demo-hero-left">
              <span className="demo-label"><i className="demo-label-dot" /> AI RECEPTIONIST · WHATSAPP + CALLS</span>
              <h1>
                Turn every enquiry<br />into a <span>welcomed client.</span>
              </h1>

              <p className="demo-hero-copy">
                Meet Shalini, the AI receptionist for Aura Skin &amp; Wellness Studio. See how
                she answers calls and WhatsApp messages, then helps clients request an appointment.
              </p>

              <div className="demo-hero-actions">
                <a href="#whatsapp-demo" className="demo-btn-primary">
                  Start WhatsApp Demo <ArrowDown size={15} />
                </a>
                <a href="#voice-demo" className="demo-btn-secondary">
                  Hear Voice Call <PhoneCall size={15} />
                </a>
                <button
                  type="button"
                  onClick={() => openContactModal('Interested in setting up this AI Receptionist for our business.')}
                  className="demo-btn-ghost"
                >
                  Request setup <ArrowUpRight size={15} />
                </button>
              </div>

              <div className="demo-hero-trust"><span><CheckCircle2 size={15} /> Answer calls 24/7</span><span><CheckCircle2 size={15} /> Reply on WhatsApp</span><span><CheckCircle2 size={15} /> Help request bookings</span></div>

            </div>
            <div className="demo-hero-channels" aria-label="Choose a demo">
              <a href="#whatsapp-demo" className="demo-float-chip chip-wa"><MessageCircle size={14} /> WhatsApp chat <ArrowRight size={13} /></a>
              <a href="#voice-demo" className="demo-float-chip chip-call"><PhoneCall size={14} /> AI voice call <ArrowRight size={13} /></a>
            </div>
          </div>
        </section>

        {/* WhatsApp message demo */}
        <section id="whatsapp-demo" className="demo-viewport-section demo-section-white">
          <div className="demo-container demo-section-inner">
            <div className="demo-section-top">
              <div>
                <span className="demo-kicker">01 · WHATSAPP</span>
                <h2>Message to booking request.</h2>
                <p>
                  Answers treatment questions, checks slot preference, and collects contact
                  details for confirmation.
                </p>
              </div>
              <div className="demo-chat-controls">
                <button type="button" className="demo-control-btn" onClick={replay}>
                  <RotateCcw size={14} /> Replay
                </button>
                {sequence && (
                  <button
                    type="button"
                    className="demo-control-btn is-accent"
                    onClick={showFullConversation}
                  >
                    Show all
                  </button>
                )}
              </div>
            </div>

            <div className="whatsapp-grid">
              <div className="whatsapp-guide">
                <div className="stage-list">
                  {CHAT_STAGES.map((item, idx) => {
                    const isActive = activeStage === idx;
                    const isDone = activeStage > idx || !sequence;
                    return (
                      <div
                        key={item.step}
                        className={`stage-card ${isActive ? 'is-active' : ''} ${isDone ? 'is-done' : ''}`}
                      >
                        <span className="stage-num">{item.step}</span>
                        <div>
                          <b>{item.title}</b>
                          <p>{item.desc}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="prompt-tester">
                  <div className="prompt-tester-head">
                    <span>TRY A QUESTION</span>
                    <small>Tap to test or type in the phone</small>
                  </div>
                  <div className="prompt-chips">
                    {QUICK_TEST_PROMPTS.map((prompt) => (
                      <button
                        key={prompt}
                        type="button"
                        className="prompt-chip"
                        onClick={() => send(prompt)}
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Realistic iPhone + Authentic WhatsApp Mobile UI */}
              <div className="phone-stage">
                <div className="iphone-shell">
                  <span className="iphone-btn-left-top" aria-hidden="true" />
                  <span className="iphone-btn-left-mid" aria-hidden="true" />
                  <span className="iphone-btn-left-bot" aria-hidden="true" />
                  <span className="iphone-btn-right" aria-hidden="true" />

                  <div className="iphone-screen wa-screen">
                    <IosStatusBar />

                    <div className="wa-topbar">
                      <div className="wa-back-group" aria-hidden="true">
                        <ChevronLeft size={19} strokeWidth={2.2} />
                        <span>3</span>
                      </div>
                      <div className="wa-avatar-wrap">
                        <div className="wa-avatar-circle">A</div>
                        <span className="wa-online-dot" />
                      </div>
                      <div className="wa-contact-info">
                        <div className="wa-contact-name">
                          <strong>Shalini</strong>
                          <BadgeCheck size={13} className="wa-verified-badge" />
                        </div>
                        <span className={`wa-contact-sub ${typing ? 'is-typing' : ''}`}>
                          {typing ? 'typing...' : 'Aura Skin & Wellness · Online'}
                        </span>
                      </div>
                      <div className="wa-header-icons" aria-hidden="true">
                        <Video size={16} strokeWidth={1.9} />
                        <Phone size={15} strokeWidth={1.9} />
                      </div>
                    </div>

                    <div className="wa-thread" ref={listRef}>
                      <div className="wa-day-pill">Today</div>
                      <div className="wa-enc-pill">
                        Messages are end-to-end encrypted. No one outside of this chat can read them.
                      </div>

                      {messages.map((m, i) => {
                        const prev = messages[i - 1];
                        const isFirstInGroup = !prev || prev.from !== m.from;
                        return (
                          <div
                            key={`${i}-${m.text.slice(0, 10)}`}
                            className={`wa-msg-row ${m.from} ${isFirstInGroup ? 'has-tail' : ''}`}
                          >
                            <div className="wa-msg-bubble">
                              <span className="wa-msg-text">{m.text}</span>
                              <span className="wa-msg-meta">
                                {m.time}
                                {m.from === 'client' && <CheckCheck size={13} className="wa-read-tick" />}
                              </span>
                            </div>
                          </div>
                        );
                      })}

                      {typing && (
                        <div className="wa-msg-row agent has-tail">
                          <div className="wa-msg-bubble wa-typing-bubble" aria-label="Shalini is typing">
                            <span />
                            <span />
                            <span />
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="wa-composer">
                      <span className="wa-plus-btn" aria-hidden="true">
                        <Plus size={16} />
                      </span>
                      <div className="wa-input-pill">
                        <input
                          value={input}
                          onChange={(e) => setInput(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && send()}
                          placeholder="Message"
                          aria-label="Send a test message to Shalini"
                        />
                      </div>
                      <button
                        type="button"
                        className="wa-send-btn"
                        onClick={() => send()}
                        disabled={!input.trim()}
                        aria-label="Send message"
                      >
                        <Send size={14} />
                      </button>
                    </div>

                    <div className="ios-home-indicator" aria-hidden="true" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 3 (100vh): VOICE CALL DEMO (AUDIO-ONLY LANGUAGE TABS) */}
        <section id="voice-demo" className="demo-viewport-section demo-section-voice">
          <div className="demo-container demo-section-inner">
            <div className="voice-header-row">
              <div>
                <span className="demo-kicker">02 · VOICE CALL</span>
                <h2>
                  Multilingual call handling. <span>English &amp; Tamil.</span>
                </h2>
                <p>
                  Switch tabs to change the call audio and listen directly from the mobile
                  speaker.
                </p>
              </div>

              {/* Clean Two-Tab Audio Switcher (English & Tamil) */}
              <div className="voice-lang-tabs" role="tablist" aria-label="Voice call audio language">
                <button
                  type="button"
                  role="tab"
                  aria-selected={voiceLang === 'en'}
                  className={`voice-lang-tab ${voiceLang === 'en' ? 'is-active' : ''}`}
                  onClick={() => switchVoiceLanguage('en')}
                >
                  English
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={voiceLang === 'ta'}
                  className={`voice-lang-tab ${voiceLang === 'ta' ? 'is-active' : ''}`}
                  onClick={() => switchVoiceLanguage('ta')}
                >
                  Tamil
                </button>
              </div>
            </div>

            <div className="voice-grid">
              {/* Realistic iPhone Call Screen (Speaker Active + Same Audio UI for Both Tabs) */}
              <div className="phone-stage">
                <div className="iphone-shell">
                  <span className="iphone-btn-left-top" aria-hidden="true" />
                  <span className="iphone-btn-left-mid" aria-hidden="true" />
                  <span className="iphone-btn-left-bot" aria-hidden="true" />
                  <span className="iphone-btn-right" aria-hidden="true" />

                  <div className={`iphone-screen call-screen ${playing ? 'is-playing' : ''}`}>
                    <IosStatusBar light />

                    <div className="ios-call-top">
                      <span className="ios-call-badge">
                        <span className={`ios-call-dot ${playing ? 'is-live' : ''}`} />
                        {playing
                          ? muted || !speakerActive
                            ? `${activeTrack.label} · Muted`
                            : `Speaker Active · ${activeTrack.label}`
                          : `${activeTrack.label} Audio Ready`}
                      </span>
                      <div className="ios-call-timer">
                        {playing || currentTime > 0 ? formatCallTimer(currentTime) : '00:00'}
                      </div>
                    </div>

                    <div className="ios-caller-block">
                      <div className={`ios-caller-avatar-wrap ${playing ? 'is-speaking' : ''}`}>
                        <span className="ios-pulse-ring ring-1" aria-hidden="true" />
                        <span className="ios-pulse-ring ring-2" aria-hidden="true" />
                        <div className="ios-caller-avatar">AS</div>
                      </div>
                      <h3>Aura Skin &amp; Wellness</h3>
                      <p>Shalini · AI Voice ({activeTrack.label})</p>
                    </div>

                    <div className="ios-audio-panel">
                      <div className="ios-waveform" aria-hidden="true">
                        {waveformBars.map((height, idx) => {
                          const barRatio = idx / waveformBars.length;
                          const passed = barRatio <= playingProgress;
                          return (
                            <span
                              key={idx}
                              className={`ios-wave-bar ${passed ? 'is-passed' : ''} ${playing ? 'is-animating' : ''}`}
                              style={{
                                height: `${height}%`,
                                animationDelay: `${(idx % 6) * 0.11}s`,
                              }}
                            />
                          );
                        })}
                      </div>

                      <div
                        className="ios-scrubber-track"
                        onClick={handleSeek}
                        role="slider"
                        tabIndex={0}
                        aria-label="Seek call recording"
                        aria-valuemin={0}
                        aria-valuemax={Math.round(duration)}
                        aria-valuenow={Math.round(currentTime)}
                        onKeyDown={(e) => {
                          const audio = audioRef.current;
                          if (!audio) return;
                          if (e.key === 'ArrowRight') {
                            audio.currentTime = Math.min(duration, audio.currentTime + 5);
                          } else if (e.key === 'ArrowLeft') {
                            audio.currentTime = Math.max(0, audio.currentTime - 5);
                          }
                        }}
                      >
                        <div
                          className="ios-scrubber-fill"
                          style={{ width: `${playingProgress * 100}%` }}
                        />
                      </div>

                      <div className="ios-scrubber-times">
                        <span>{formatClock(currentTime)}</span>
                        <span>{formatClock(duration)}</span>
                      </div>
                    </div>

                    {keypadOpen && (
                      <div className="ios-keypad-tray" aria-label="Phone keypad">
                        <div className="ios-keypad-display">
                          <span>{keypadDigits || 'Tap digits'}</span>
                          {keypadDigits && (
                            <button
                              type="button"
                              onClick={() => setKeypadDigits((d) => d.slice(0, -1))}
                            >
                              Clear
                            </button>
                          )}
                        </div>
                        <div className="ios-keypad-grid">
                          {['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'].map(
                            (digit) => (
                              <button
                                key={digit}
                                type="button"
                                onClick={() => setKeypadDigits((d) => (d + digit).slice(0, 12))}
                              >
                                {digit}
                              </button>
                            )
                          )}
                        </div>
                      </div>
                    )}

                    <div className="ios-call-controls">
                      <button
                        type="button"
                        className={`ios-ctrl-btn ${muted ? 'is-active' : ''}`}
                        onClick={handleMuteToggle}
                        aria-pressed={muted}
                      >
                        <span>{muted ? <MicOff size={18} /> : <Mic size={18} />}</span>
                        <small>{muted ? 'Unmute' : 'Mute'}</small>
                      </button>

                      <button
                        type="button"
                        className={`ios-ctrl-btn ${keypadOpen ? 'is-active' : ''}`}
                        onClick={() => setKeypadOpen((v) => !v)}
                        aria-pressed={keypadOpen}
                      >
                        <span>
                          <Grid3x3 size={18} />
                        </span>
                        <small>Keypad</small>
                      </button>

                      <button
                        type="button"
                        className={`ios-ctrl-btn is-speaker ${speakerActive && !muted ? 'is-active' : ''}`}
                        onClick={handleSpeakerPress}
                        aria-pressed={speakerActive && !muted}
                      >
                        <span>
                          {speakerActive && !muted ? <Volume2 size={18} /> : <VolumeX size={18} />}
                        </span>
                        <small>{speakerActive && !muted ? 'Speaker On' : 'Speaker Off'}</small>
                      </button>
                    </div>

                    <div className="ios-call-bottom-actions">
                      <button
                        type="button"
                        className="ios-secondary-action"
                        onClick={handleRestartAudio}
                        aria-label="Restart call recording"
                        title="Restart call"
                      >
                        <RotateCcw size={16} />
                      </button>

                      <button
                        type="button"
                        className={`ios-play-call-btn ${playing ? 'is-playing' : ''}`}
                        onClick={togglePlay}
                        aria-label={playing ? 'Pause call audio' : 'Play call audio on speaker'}
                      >
                        {playing ? (
                          <>
                            <Pause size={16} fill="currentColor" />
                            <span>Pause</span>
                          </>
                        ) : (
                          <>
                            <Play size={16} fill="currentColor" />
                            <span>Play Audio</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        className="ios-end-call-btn"
                        onClick={handleEndCallPreview}
                        aria-label="Stop and reset call"
                        title="End call"
                      >
                        <PhoneOff size={16} />
                      </button>
                    </div>

                    <div className="ios-home-indicator is-light" aria-hidden="true" />
                  </div>
                </div>
              </div>

              {/* Clean Voice Capabilities + Sync Controls */}
              <div className="voice-explainer">
                <div className="voice-capabilities">
                  {VOICE_CAPABILITIES.map((cap) => {
                    const Icon = cap.icon;
                    return (
                      <div key={cap.title} className="voice-cap-card">
                        <div className="voice-cap-icon">
                          <Icon size={19} />
                        </div>
                        <div>
                          <h3>{cap.title}</h3>
                          <p>{cap.desc}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="voice-sync-box">
                  <div className="voice-sync-meta">
                    <span className="voice-sync-pill">
                      <PhoneCall size={14} /> {activeTrack.label.toUpperCase()} CALL AUDIO
                    </span>
                    <span className="voice-sync-time">
                      {formatClock(currentTime)} / {formatClock(duration)}
                    </span>
                  </div>
                  <p>
                    {playing
                      ? `Playing ${activeTrack.label} sample through the mobile speaker view. Use Mute, Keypad, Speaker, or scrub directly on the phone.`
                      : `Tap Play Audio or Speaker on the phone to listen to the ${activeTrack.label} call recording.`}
                  </p>
                  <div className="voice-sync-actions">
                    <button type="button" className="demo-btn-primary is-sm" onClick={togglePlay}>
                      {playing ? <Pause size={14} /> : <Play size={14} fill="currentColor" />}
                      {playing ? 'Pause Audio' : `Play ${activeTrack.label} Call`}
                    </button>
                    <button type="button" className="demo-control-btn" onClick={handleRestartAudio}>
                      <RotateCcw size={14} /> Restart
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 4: ACTION CARD (Triggers Contact Popup on Click & Right-Time Scroll) */}
        <section id="demo-action" ref={actionSectionRef} className="demo-action-section">
          <div className="demo-container">
            <div className="demo-action-card">
              <div className="demo-action-copy">
                <span className="demo-action-badge">
                  <Sparkles size={13} /> CUSTOM SETUP REQUEST
                </span>
                <h2>Make Shalini work for your business.</h2>
                <p>
                  Tell us how your team works. We’ll tailor the receptionist to your services,
                  call flow, and booking process.
                </p>
              </div>

              <div className="demo-action-buttons">
                <button
                  type="button"
                  onClick={() => openContactModal('Interested in setting up WhatsApp & Voice AI Receptionist for our business.')}
                  className="demo-action-primary"
                >
                  Send Enquiry <ArrowUpRight size={17} />
                </button>
                <a
                  href={site.bookingUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="demo-action-secondary"
                >
                  Book 15-min Call
                </a>
              </div>
            </div>
          </div>
        </section>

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

      <audio ref={audioRef} src={activeTrack.src} preload="metadata" />
    </div>
  );
}
