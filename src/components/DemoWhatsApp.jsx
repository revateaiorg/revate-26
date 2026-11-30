import { useEffect, useRef, useState } from 'react';
import {
  BadgeCheck,
  CalendarClock,
  Check,
  CheckCheck,
  ChevronLeft,
  Phone,
  Plus,
  RotateCcw,
  Send,
  Smartphone,
  Sparkles,
  UserRound,
  Video,
} from 'lucide-react';
import IphoneFrame, { IosHomeIndicator, IosStatusBar } from './IphoneFrame';
import {
  CONTAINER,
  CONTROL_BTN,
  CONTROL_BTN_ACCENT,
  KICKER,
  PHONE_STAGE,
  SECTION_H2,
  SECTION_P,
  SECTION_WRAP,
} from './demoStyles';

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

const EMPTY_LEAD = { service: '', slot: '', name: '', phone: '' };
const SERVICE_LEAD = { service: 'HydraFacial', slot: 'Saturday, 11:00 AM' };
const CONTACT_LEAD = { name: 'Ananya', phone: '+91 98XXXXXX42' };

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

// Lightweight extraction so the lead card also reacts to what visitors type.
function extractLeadFields(rawText) {
  const out = {};
  const phone = rawText.match(/\+?\d[\d\s-]{8,}\d/);
  if (phone) out.phone = phone[0].trim();
  const name =
    rawText.match(/book for ([a-z]+)/i) ||
    rawText.match(/name is ([a-z]+)/i) ||
    rawText.match(/\bi['’]?m ([a-z]+)/i);
  if (name) out.name = name[1].charAt(0).toUpperCase() + name[1].slice(1);
  const slot = rawText.match(/(sunday|saturday|monday|tuesday|wednesday|thursday|friday|tomorrow)[^.?!]*?(\d{1,2}(:\d{2})?\s?(am|pm))/i);
  if (slot) out.slot = `${slot[1].charAt(0).toUpperCase() + slot[1].slice(1).toLowerCase()}, ${slot[2].toUpperCase()}`;
  if (/hydra/i.test(rawText)) out.service = 'HydraFacial';
  return out;
}

const formatMsgTime = () =>
  new Intl.DateTimeFormat('en', { hour: 'numeric', minute: '2-digit' }).format(new Date());

export default function DemoWhatsApp() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const [sequence, setSequence] = useState(true);
  const [activeStage, setActiveStage] = useState(0);
  const [lead, setLead] = useState(EMPTY_LEAD);

  const responseIndex = useRef(0);
  const timers = useRef([]);
  const listRef = useRef(null);

  const clearTimers = () => {
    timers.current.forEach(window.clearTimeout);
    timers.current = [];
  };

  const replay = () => {
    clearTimers();
    setMessages([]);
    setTyping(false);
    setSequence(true);
    setActiveStage(0);
    setLead(EMPTY_LEAD);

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
                if (index === 3) setLead((l) => ({ ...l, ...SERVICE_LEAD }));
                if (index === 5) setLead((l) => ({ ...l, ...CONTACT_LEAD }));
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
    setLead({ ...SERVICE_LEAD, ...CONTACT_LEAD });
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

  const send = (value = input) => {
    const text = value.trim();
    if (!text) return;

    if (sequence) {
      clearTimers();
      setSequence(false);
      setActiveStage(2);
      setLead({ ...SERVICE_LEAD, ...CONTACT_LEAD });
      const stamp = formatMsgTime();
      setMessages([
        ...INITIAL_CONVERSATION.map((m) => ({ ...m, time: stamp })),
        { from: 'client', text, time: stamp },
      ]);
    } else {
      setMessages((all) => [...all, { from: 'client', text, time: formatMsgTime() }]);
    }

    setLead((l) => ({ ...l, ...extractLeadFields(text) }));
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

  const leadRows = [
    { key: 'service', label: 'Service', icon: Sparkles, value: lead.service },
    { key: 'slot', label: 'Preferred slot', icon: CalendarClock, value: lead.slot },
    { key: 'name', label: 'Name', icon: UserRound, value: lead.name },
    { key: 'phone', label: 'Mobile', icon: Smartphone, value: lead.phone },
  ];
  const leadComplete = Boolean(lead.name && lead.phone);

  return (
    <section id="whatsapp-demo" className={SECTION_WRAP}>
      <div className={CONTAINER}>
        <div className="grid grid-cols-[1fr_340px] gap-14 items-center max-[1040px]:grid-cols-1 max-[1040px]:gap-10 max-[640px]:gap-6">          {/* LEFT: heading + flow + live lead card + prompts, all in one column */}
          <div className="flex flex-col gap-6 min-w-0 max-[640px]:contents">
            <div className="flex items-end justify-between gap-5 max-[640px]:flex-col max-[640px]:items-start max-[640px]:gap-3 max-[640px]:order-1">              <div>
              <span className={KICKER}>01 · WHATSAPP</span>
              <h2 className={SECTION_H2}>Message to booking request.</h2>
              <p className={SECTION_P}>
                Answers treatment questions, checks slot preference, and collects contact
                details for confirmation.
              </p>
            </div>
              <div className="flex items-center gap-2 shrink-0">
                <button type="button" className={CONTROL_BTN} onClick={replay}>
                  <RotateCcw size={14} /> Replay
                </button>
                {sequence && (
                  <button type="button" className={CONTROL_BTN_ACCENT} onClick={showFullConversation}>
                    Show all
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-[1.05fr_1fr] gap-4 items-stretch max-[760px]:grid-cols-1 max-[640px]:order-3">
              {/* Flow timeline */}
              <div className="rounded-[18px] border border-[#e4e9f0] bg-white p-5 shadow-[0_18px_40px_-28px_rgba(15,23,42,0.18)]">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-[13px] font-[650] text-[#192536]">How the conversation flows</span>
                  <span className="text-[11.5px] text-[#64748b]">
                    {sequence ? 'Playing live' : 'Completed'}
                  </span>
                </div>
                <ol className="m-0 p-0 list-none">
                  {CHAT_STAGES.map((item, idx) => {
                    const isActive = sequence && activeStage === idx;
                    const isDone = activeStage > idx || (!sequence && activeStage >= idx);
                    const isLast = idx === CHAT_STAGES.length - 1;
                    return (
                      <li key={item.step} className="relative flex gap-3.5 pb-5 last:pb-0">
                        {!isLast && (
                          <span
                            aria-hidden="true"
                            className={`absolute left-[15px] top-[34px] bottom-1 w-px transition-colors duration-300 ${activeStage > idx ? 'bg-[#93c5fd]' : 'bg-[#e2e8f0]'
                              }`}
                          />
                        )}
                        <span
                          className={`relative shrink-0 w-[31px] h-[31px] rounded-full grid place-items-center text-[11px] font-bold border transition duration-300 ${isActive
                            ? 'bg-[#2563eb] text-white border-[#2563eb] shadow-[0_0_0_4px_rgba(37,99,235,0.14)]'
                            : isDone
                              ? 'bg-[#eff6ff] text-[#1d4ed8] border-[#bfdbfe]'
                              : 'bg-[#f8fafc] text-[#64748b] border-[#e2e8f0]'
                            }`}
                        >
                          {isDone && !isActive ? <Check size={14} strokeWidth={2.6} /> : item.step}
                        </span>
                        <div className="pt-[3px]">
                          <b
                            className={`block text-sm font-[650] transition-colors duration-300 ${isActive || isDone ? 'text-[#192536]' : 'text-[#64748b]'
                              }`}
                          >
                            {item.title}
                          </b>
                          <p className="mt-[3px] mb-0 text-[13px] leading-[1.5] text-[#596778]">{item.desc}</p>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              </div>

              {/* Live lead card */}
              <div className="flex flex-col rounded-[18px] border border-[#e4e9f0] bg-gradient-to-b from-[#f8fbff] to-white p-5 shadow-[0_18px_40px_-28px_rgba(37,99,235,0.28)]">
                <div className="flex items-center justify-between gap-2 mb-4">
                  <span className="text-[13px] font-[650] text-[#192536]">Lead captured</span>
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold border transition-colors duration-300 ${leadComplete
                      ? 'bg-[#ecfdf3] text-[#15803d] border-[#bbf7d0]'
                      : 'bg-[#f1f5f9] text-[#64748b] border-[#e2e8f0]'
                      }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${leadComplete ? 'bg-[#22c55e]' : 'bg-[#94a3b8] animate-pulse'
                        }`}
                    />
                    {leadComplete ? 'Ready to confirm' : 'Collecting details'}
                  </span>
                </div>
                <dl className="m-0 grid gap-2.5 flex-1">
                  {leadRows.map(({ key, label, icon: Icon, value }) => (
                    <div
                      key={key}
                      className={`flex items-center gap-3 rounded-xl border px-3 py-2.5 transition duration-300 ${value ? 'bg-white border-[#dbe4f0]' : 'bg-transparent border-dashed border-[#dbe2ea]'
                        }`}
                    >
                      <span
                        className={`shrink-0 w-[28px] h-[28px] rounded-lg grid place-items-center transition-colors duration-300 ${value ? 'bg-[#eff6ff] text-[#2563eb]' : 'bg-[#f1f5f9] text-[#94a3b8]'
                          }`}
                      >
                        <Icon size={14} />
                      </span>
                      <div className="min-w-0">
                        <dt className="text-[11px] text-[#64748b] leading-none">{label}</dt>
                        <dd
                          className={`m-0 mt-1 text-[13px] leading-none truncate ${value ? 'font-semibold text-[#192536]' : 'text-[#a3afbf]'
                            }`}
                        >
                          {value || 'Waiting…'}
                        </dd>
                      </div>
                    </div>
                  ))}
                </dl>
              </div>
            </div>

            {/* Try a question */}
            <div className="rounded-[18px] border border-[#e4e9f0] bg-[#f8fafc] px-5 py-4 max-[640px]:order-4">              <div className="flex flex-wrap justify-between items-center gap-1.5 mb-3">
              <span className="text-[13px] font-[650] text-[#192536]">Try it yourself</span>
              <small className="text-[11.5px] text-[#64748b]">Tap a question or type in the phone</small>
            </div>
              <div className="flex flex-wrap gap-2">
                {QUICK_TEST_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    className="px-3 py-1.5 rounded-full border border-[#cbd5e1] bg-white text-[#1e293b] text-xs font-medium cursor-pointer transition duration-200 hover:border-[#3b82f6] hover:bg-[#eff6ff] hover:text-[#1d4ed8] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#2563eb]"
                    onClick={() => send(prompt)}
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* RIGHT: iPhone + WhatsApp UI (unchanged) */}
          <div className={`${PHONE_STAGE} max-[640px]:order-2`}>
            <IphoneFrame screenClass="bg-[#f6f7f5]">
              <IosStatusBar />

              <div className="flex-none flex items-center gap-[7px] px-2.5 pt-[5px] pb-2 bg-[#f6f7f5] border-b border-[#e2e6e0]">
                <div className="flex items-center -ml-1 text-xs font-semibold text-[#007aff]" aria-hidden="true">
                  <ChevronLeft size={19} strokeWidth={2.2} />
                  <span className="-ml-0.5">3</span>
                </div>
                <div className="relative flex-none">
                  <div className="w-[30px] h-[30px] rounded-full grid place-items-center text-[13px] font-bold text-white bg-gradient-to-br from-[#0d9488] to-[#0f766e]">
                    A
                  </div>
                  <span className="absolute right-0 bottom-0 w-2 h-2 rounded-full bg-[#22c55e] border-2 border-[#f6f7f5]" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1">
                    <strong className="text-[13px] font-[650] leading-[1.15] text-[#111827]">Shalini</strong>
                    <BadgeCheck size={13} className="flex-none text-[#1da1f2]" />
                  </div>
                  <span
                    className={`block mt-px text-[10px] whitespace-nowrap overflow-hidden text-ellipsis ${typing ? 'text-[#16a34a] font-semibold' : 'text-[#64748b]'
                      }`}
                  >
                    {typing ? 'typing...' : 'Aura Skin & Wellness · Online'}
                  </span>
                </div>
                <div className="flex items-center gap-[11px] text-[#007aff]" aria-hidden="true">
                  <Video size={16} strokeWidth={1.9} />
                  <Phone size={15} strokeWidth={1.9} />
                </div>
              </div>

              <div
                ref={listRef}
                className="flex-1 overflow-y-auto px-2.5 pt-2.5 pb-3 bg-[#efeae2] bg-[radial-gradient(rgba(120,113,100,0.14)_0.75px,transparent_0.75px)] bg-[length:14px_14px] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
              >
                <div className="w-max mx-auto mb-2 px-[9px] py-[3px] rounded-lg bg-white/90 text-[#525852] text-[9.5px] font-semibold shadow-[0_1px_1px_rgba(0,0,0,0.06)]">
                  Today
                </div>
                <div className="max-w-[242px] mx-auto mb-2.5 px-[9px] py-[5px] rounded-lg bg-[#fff5d6] text-[#6e6346] text-[9.5px] leading-[1.35] text-center shadow-[0_1px_1px_rgba(0,0,0,0.04)]">
                  Messages are end-to-end encrypted. No one outside of this chat can read them.
                </div>

                {messages.map((m, i) => {
                  const prev = messages[i - 1];
                  const isFirstInGroup = !prev || prev.from !== m.from;
                  const isAgent = m.from === 'agent';
                  return (
                    <div
                      key={`${i}-${m.text.slice(0, 10)}`}
                      className={`flex mb-[5px] animate-[wa-msg-pop_0.28s_cubic-bezier(0.2,0.8,0.25,1)_both] ${isAgent ? 'justify-start pr-7' : 'justify-end pl-7'
                        }`}
                    >
                      <div
                        className={`relative pt-1.5 pr-2 pb-[5px] pl-[9px] rounded-[10px] text-[11.8px] leading-[1.38] text-[#111b21] shadow-[0_1px_1.5px_rgba(0,0,0,0.1)] ${isAgent ? 'bg-white' : 'bg-[#d9fdd3]'
                          } ${isFirstInGroup
                            ? isAgent
                              ? "rounded-tl-[2px] before:content-[''] before:absolute before:-left-1.5 before:top-0 before:w-0 before:h-0 before:border-t-[7px] before:border-t-white before:border-l-[6px] before:border-l-transparent"
                              : "rounded-tr-[2px] before:content-[''] before:absolute before:-right-1.5 before:top-0 before:w-0 before:h-0 before:border-t-[7px] before:border-t-[#d9fdd3] before:border-r-[6px] before:border-r-transparent"
                            : ''
                          }`}
                      >
                        <span className="break-words">{m.text}</span>
                        <span className="inline-flex items-center gap-0.5 float-right mt-1 -mb-0.5 ml-[7px] text-[9px] leading-none text-[#667781]">
                          {m.time}
                          {m.from === 'client' && <CheckCheck size={13} className="text-[#34b7f1]" />}
                        </span>
                      </div>
                    </div>
                  );
                })}

                {typing && (
                  <div className="flex justify-start pr-7 mb-[5px] animate-[wa-msg-pop_0.28s_cubic-bezier(0.2,0.8,0.25,1)_both]">
                    <div
                      className="relative inline-flex items-center gap-1 px-[11px] py-[9px] rounded-[10px] rounded-tl-[2px] bg-white shadow-[0_1px_1.5px_rgba(0,0,0,0.1)] before:content-[''] before:absolute before:-left-1.5 before:top-0 before:w-0 before:h-0 before:border-t-[7px] before:border-t-white before:border-l-[6px] before:border-l-transparent"
                      aria-label="Shalini is typing"
                    >
                      {[0, 0.2, 0.4].map((d) => (
                        <span
                          key={d}
                          className="w-[5px] h-[5px] rounded-full bg-[#8696a0] animate-[wa-typing_1s_infinite_alternate]"
                          style={{ animationDelay: `${d}s` }}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="flex-none flex items-center gap-[7px] px-[9px] pt-1.5 pb-[3px] bg-[#f6f7f5] border-t border-[#e2e6e0]">
                <span className="flex-none grid place-items-center text-[#007aff]" aria-hidden="true">
                  <Plus size={16} />
                </span>
                <div className="flex-1 min-w-0 h-[31px] px-[11px] flex items-center rounded-full bg-white border border-[#d8ded8]">
                  <input
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && send()}
                    placeholder="Message"
                    aria-label="Send a test message to Shalini"
                    className="w-full border-0 outline-none bg-transparent text-[11.8px] text-[#111b21] placeholder:text-[#8696a0]"
                  />
                </div>
                <button
                  type="button"
                  className="flex-none w-[31px] h-[31px] border-0 rounded-full grid place-items-center bg-[#1fa855] text-white cursor-pointer transition duration-150 hover:enabled:bg-[#188c46] hover:enabled:scale-[1.04] disabled:bg-[#b8c6be] disabled:cursor-default"
                  onClick={() => send()}
                  disabled={!input.trim()}
                  aria-label="Send message"
                >
                  <Send size={14} />
                </button>
              </div>

              <IosHomeIndicator />
            </IphoneFrame>
          </div>
        </div>
      </div>
    </section>
  );
}