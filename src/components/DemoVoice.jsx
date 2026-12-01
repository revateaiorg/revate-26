import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CalendarCheck,
  Check,
  Clock3,
  Grid3x3,
  MessageCircle,
  Mic,
  MicOff,
  Pause,
  PhoneCall,
  PhoneOff,
  Play,
  RotateCcw,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import englishVoiceSample from '../assets/audio/recording_english.wav';
import tamilVoiceSample from '../assets/audio/recording_tamil.wav';
import IphoneFrame, { IosHomeIndicator, IosStatusBar } from './IphoneFrame';
import {
  BTN_PRIMARY_SM,
  CONTAINER,
  CONTROL_BTN,
  KICKER,
  PHONE_STAGE,
  SECTION_H2,
  SECTION_P,
  SECTION_WRAP,
} from './demoStyles';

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
    src: tamilVoiceSample,
  },
};

const VOICE_TABS = [
  { id: 'en', label: 'English' },
  { id: 'ta', label: 'Tamil' },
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

const KEYPAD_DIGITS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'];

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

function CallCtrlButton({ active, speaker = false, pressed, onClick, icon, label }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={pressed}
      className="group flex flex-col items-center gap-[5px] p-0 border-0 bg-transparent text-[#f8fafc] cursor-pointer"
    >
      <span
        className={`w-12 h-12 rounded-full border grid place-items-center transition duration-200 group-hover:scale-[1.03] ${active
          ? 'bg-white text-[#0f172a] border-white shadow-[0_0_0_4px_rgba(255,255,255,0.18),0_8px_20px_rgba(0,0,0,0.25)]'
          : 'bg-white/[.14] border-white/[.12] group-hover:bg-white/[.22]'
          }`}
      >
        {icon}
      </span>
      <small
        className={`text-[10px] ${speaker && active ? 'text-[#93c5fd] font-[650]' : 'text-[#f1f5f9]/90 font-medium'
          }`}
      >
        {label}
      </small>
    </button>
  );
}

/**
 * Props:
 *  - onCallEnded: called when the audio finishes playing (used by the page
 *    to auto-open the contact popup once).
 */
export default function DemoVoice({ onCallEnded }) {
  const [voiceLang, setVoiceLang] = useState('en');
  const [playing, setPlaying] = useState(false);
  const [speakerActive, setSpeakerActive] = useState(true);
  const [muted, setMuted] = useState(false);
  const [keypadOpen, setKeypadOpen] = useState(false);
  const [keypadDigits, setKeypadDigits] = useState('');
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(120);

  const audioRef = useRef(null);
  const onCallEndedRef = useRef(onCallEnded);
  onCallEndedRef.current = onCallEnded;

  const activeTrack = VOICE_AUDIO_TRACKS[voiceLang];

  const waveformBars = useMemo(
    () =>
      Array.from({ length: 24 }, (_, i) =>
        Math.round(28 + Math.abs(Math.sin(i * 0.72)) * 56 + Math.cos(i * 1.4) * 12)
      ),
    []
  );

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
      onCallEndedRef.current?.();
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
  const speakerOn = speakerActive && !muted;

  // Capability cards light up in order as the call plays (one quarter each).
  // -1 = nothing has played yet.
  const callStarted = playing || currentTime > 0;
  const activeCap = callStarted
    ? Math.min(VOICE_CAPABILITIES.length - 1, Math.floor(playingProgress * VOICE_CAPABILITIES.length))
    : -1;

  return (
    <section id="voice-demo" className={SECTION_WRAP}>
      <div className={CONTAINER}>
        <div className="grid grid-cols-[340px_1fr] gap-14 items-center max-[1040px]:grid-cols-1 max-[1040px]:gap-10 max-[640px]:gap-6">
          {/* LEFT: iPhone call screen.
              Tablet (641-1040px): phone goes last. Phone (<=640px): order-2, after the heading block. */}
          <div className={`${PHONE_STAGE} min-[641px]:max-[1040px]:order-last max-[640px]:order-2`}>
            <IphoneFrame
              screenClass={`text-[#f8fafc] ${playing
                ? 'bg-[radial-gradient(120%_65%_at_50%_24%,rgba(59,130,246,0.36)_0%,transparent_62%),linear-gradient(175deg,#1d2e4a_0%,#101c33_50%,#090e1a_100%)]'
                : 'bg-[radial-gradient(120%_60%_at_50%_18%,rgba(37,99,235,0.22)_0%,transparent_60%),linear-gradient(175deg,#1b273b_0%,#10192b_48%,#090e1a_100%)]'
                }`}
            >
              <IosStatusBar light />

              <div className="flex-none px-4 pt-2 text-center">
                <span className="inline-flex items-center gap-1.5 px-[9px] py-[3px] rounded-full bg-white/10 border border-white/[.12] text-[10px] font-semibold tracking-[0.02em] text-[#dbeafe]">
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${playing
                      ? 'bg-[#22c55e] shadow-[0_0_0_4px_rgba(34,197,94,0.25)]'
                      : 'bg-[#60a5fa]'
                      }`}
                  />
                  {playing
                    ? muted || !speakerActive
                      ? `${activeTrack.label} · Muted`
                      : `Speaker Active · ${activeTrack.label}`
                    : `${activeTrack.label} Audio Ready`}
                </span>
                <div className="mt-1.5 text-xs font-medium tabular-nums text-[#f8fafc]/80">
                  {playing || currentTime > 0 ? formatCallTimer(currentTime) : '00:00'}
                </div>
              </div>

              <div className="flex-none mt-2.5 px-4 text-center">
                <div className="relative w-[68px] h-[68px] mx-auto mb-2.5 grid place-items-center">
                  <span
                    className={`absolute inset-0 rounded-full border-[1.5px] border-[rgba(96,165,250,0.45)] opacity-0 ${playing ? 'animate-[call-ripple_2s_ease-out_infinite]' : ''
                      }`}
                    aria-hidden="true"
                  />
                  <span
                    className={`absolute inset-0 rounded-full border-[1.5px] border-[rgba(96,165,250,0.45)] opacity-0 ${playing ? 'animate-[call-ripple_2s_ease-out_0.9s_infinite]' : ''
                      }`}
                    aria-hidden="true"
                  />
                  <div className="relative z-[1] w-16 h-16 rounded-full grid place-items-center text-xl font-bold tracking-[-0.02em] text-white bg-gradient-to-br from-[#3b82f6] to-[#1d4ed8] border-2 border-white/35 shadow-[0_10px_24px_rgba(0,0,0,0.35)]">
                    AS
                  </div>
                </div>
                <h3 className="m-0 text-[17px] font-[650] tracking-[-0.02em] text-white">Aura Skin &amp; Wellness</h3>
                <p className="mt-[3px] mb-0 text-[11.5px] font-medium text-[#93c5fd]">
                  Shalini · AI Voice ({activeTrack.label})
                </p>
              </div>

              <div className="flex-none mt-3 mx-[15px] px-3 py-2.5 rounded-2xl bg-white/[.08] border border-white/[.12] backdrop-blur-[10px]">
                <div className="h-7 flex items-center justify-between gap-[2.5px] mb-2" aria-hidden="true">
                  {waveformBars.map((height, idx) => {
                    const passed = idx / waveformBars.length <= playingProgress;
                    return (
                      <span
                        key={idx}
                        className={`flex-1 min-h-1 rounded-full transition duration-200 ${passed ? 'bg-[#60a5fa]' : 'bg-white/25'
                          } ${playing ? 'animate-[ios-wave_0.7s_ease-in-out_infinite_alternate]' : ''}`}
                        style={{
                          height: `${height}%`,
                          animationDelay: `${(idx % 6) * 0.11}s`,
                        }}
                      />
                    );
                  })}
                </div>

                <div
                  className="relative h-[5px] rounded-full bg-white/[.18] cursor-pointer overflow-hidden"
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
                    className="h-full rounded-full bg-gradient-to-r from-[#60a5fa] to-[#3b82f6] transition-[width] duration-100 ease-linear"
                    style={{ width: `${playingProgress * 100}%` }}
                  />
                </div>

                <div className="mt-[5px] flex justify-between text-[9.5px] tabular-nums text-[#e2e8f0]/70">
                  <span>{formatClock(currentTime)}</span>
                  <span>{formatClock(duration)}</span>
                </div>
              </div>

              {keypadOpen && (
                <div
                  className="mt-2 mx-[15px] px-2.5 py-2 rounded-[14px] bg-[#0f172a]/90 border border-white/[.14]"
                  aria-label="Phone keypad"
                >
                  <div className="flex justify-between items-center mb-1.5 px-[3px] text-[11px] text-[#e2e8f0]">
                    <span>{keypadDigits || 'Tap digits'}</span>
                    {keypadDigits && (
                      <button
                        type="button"
                        className="border-0 bg-transparent text-[10.5px] font-semibold text-[#60a5fa] cursor-pointer"
                        onClick={() => setKeypadDigits((d) => d.slice(0, -1))}
                      >
                        Clear
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-3 gap-[5px]">
                    {KEYPAD_DIGITS.map((digit) => (
                      <button
                        key={digit}
                        type="button"
                        className="h-6 border-0 rounded-[7px] bg-white/[.12] text-xs font-semibold text-white cursor-pointer hover:bg-white/[.22]"
                        onClick={() => setKeypadDigits((d) => (d + digit).slice(0, 12))}
                      >
                        {digit}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="mt-auto px-5 pt-2.5 pb-2 grid grid-cols-3 gap-2.5">
                <CallCtrlButton
                  active={muted}
                  pressed={muted}
                  onClick={handleMuteToggle}
                  icon={muted ? <MicOff size={18} /> : <Mic size={18} />}
                  label={muted ? 'Unmute' : 'Mute'}
                />
                <CallCtrlButton
                  active={keypadOpen}
                  pressed={keypadOpen}
                  onClick={() => setKeypadOpen((v) => !v)}
                  icon={<Grid3x3 size={18} />}
                  label="Keypad"
                />
                <CallCtrlButton
                  speaker
                  active={speakerOn}
                  pressed={speakerOn}
                  onClick={handleSpeakerPress}
                  icon={speakerOn ? <Volume2 size={18} /> : <VolumeX size={18} />}
                  label={speakerOn ? 'Speaker On' : 'Speaker Off'}
                />
              </div>

              <div className="flex items-center justify-center gap-3 px-[18px] pt-1 pb-2">
                <button
                  type="button"
                  className="w-10 h-10 rounded-full border-0 grid place-items-center bg-white/[.14] text-[#f8fafc] cursor-pointer transition duration-150 hover:bg-white/[.22] hover:scale-[1.04]"
                  onClick={handleRestartAudio}
                  aria-label="Restart call recording"
                  title="Restart call"
                >
                  <RotateCcw size={16} />
                </button>

                <button
                  type="button"
                  className={`flex-1 max-w-[146px] h-10 border-0 rounded-full inline-flex items-center justify-center gap-1.5 text-xs font-[650] text-white cursor-pointer transition duration-150 hover:scale-[1.02] hover:brightness-105 bg-gradient-to-b ${playing
                    ? 'from-[#3b82f6] to-[#2563eb] shadow-[0_8px_20px_rgba(37,99,235,0.45)]'
                    : 'from-[#22c55e] to-[#16a34a] shadow-[0_8px_20px_rgba(22,163,74,0.45)]'
                    }`}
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
                  className="w-10 h-10 rounded-full border-0 grid place-items-center bg-[#ef4444] text-white cursor-pointer shadow-[0_6px_16px_rgba(239,68,68,0.45)] transition duration-150 hover:bg-[#dc2626] hover:scale-[1.04]"
                  onClick={handleEndCallPreview}
                  aria-label="Stop and reset call"
                  title="End call"
                >
                  <PhoneOff size={16} />
                </button>
              </div>

              <IosHomeIndicator light />
            </IphoneFrame>
          </div>

          {/* RIGHT: heading + language tabs + capabilities + audio panel.
              On phones this wrapper becomes `display: contents`, so each child
              is ordered individually around the phone. */}
          <div className="flex flex-col gap-6 min-w-0 max-[1040px]:order-first max-[640px]:contents">
            {/* Phone order 1: heading, description, language tabs */}
            <div className="max-[640px]:order-1">
              <span className={KICKER}>02 · VOICE CALL</span>
              <h2 className={`${SECTION_H2} [&_span]:text-[#3b82f6]`}>
                Multilingual call handling. <span>English &amp; Tamil.</span>
              </h2>
              <p className={SECTION_P}>
                Switch tabs to change the call audio and listen directly from the mobile
                speaker.
              </p>
              <div
                className="mt-4 inline-flex gap-1 p-1 rounded-xl bg-[#f1f5f9] border border-[#e2e8f0] max-[640px]:flex max-[640px]:w-full"
                role="tablist"
                aria-label="Voice call audio language"
              >
                {VOICE_TABS.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={voiceLang === tab.id}
                    className={`px-[18px] py-2 rounded-[9px] border-0 text-[13px] font-semibold cursor-pointer transition duration-200 max-[640px]:flex-1 max-[640px]:text-center ${voiceLang === tab.id
                      ? 'bg-white text-[#1d4ed8] shadow-[0_4px_10px_-4px_rgba(15,23,42,0.15)]'
                      : 'bg-transparent text-[#475569]'
                      }`}
                    onClick={() => switchVoiceLanguage(tab.id)}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Phone order 3: capabilities — light up in order as the call plays */}
            <div className="grid grid-cols-2 gap-3 max-[640px]:grid-cols-1 max-[640px]:order-3">
              {VOICE_CAPABILITIES.map((cap, idx) => {
                const Icon = cap.icon;
                const isActive = playing && activeCap === idx;
                const isDone = callStarted && activeCap > idx;
                return (
                  <div
                    key={cap.title}
                    className={`flex items-start gap-3 p-4 rounded-[16px] border transition duration-300 ${isActive
                      ? 'bg-[#f8fbff] border-[#93c5fd] shadow-[0_14px_30px_-18px_rgba(37,99,235,0.35)]'
                      : 'bg-white border-[#e4e9f0]'
                      }`}
                  >
                    <div
                      className={`flex-none w-[38px] h-[38px] rounded-[10px] grid place-items-center border transition-colors duration-300 ${isActive
                        ? 'bg-[#2563eb] border-[#2563eb] text-white'
                        : 'bg-[#eff6ff] border-[#dbeafe] text-[#2563eb]'
                        }`}
                    >
                      {isDone ? <Check size={18} strokeWidth={2.4} /> : <Icon size={19} />}
                    </div>
                    <div>
                      <h3 className="m-0 text-sm font-[650] text-[#192536]">{cap.title}</h3>
                      <p className="mt-[3px] mb-0 text-[12.5px] leading-[1.5] text-[#596778]">{cap.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Phone order 4: audio panel */}
            <div className="px-5 py-[18px] rounded-[18px] bg-gradient-to-b from-[#f8fbff] to-white border border-[#bfdbfe] shadow-[0_18px_40px_-28px_rgba(37,99,235,0.28)] max-[640px]:order-4">
              <div className="flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-1.5 text-[10.5px] font-bold tracking-[0.08em] text-[#1d4ed8]">
                  <PhoneCall size={14} /> {activeTrack.label.toUpperCase()} CALL AUDIO
                </span>
                <span className="text-xs font-semibold tabular-nums text-[#475569]">
                  {formatClock(currentTime)} / {formatClock(duration)}
                </span>
              </div>

              <div
                className="mt-3 h-1.5 rounded-full bg-[#dbeafe] overflow-hidden"
                aria-hidden="true"
              >
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#60a5fa] to-[#2563eb] transition-[width] duration-100 ease-linear"
                  style={{ width: `${playingProgress * 100}%` }}
                />
              </div>

              <p className="mt-3 mb-4 text-[13px] leading-[1.5] text-[#475569]">
                {playing
                  ? `Playing ${activeTrack.label} sample through the mobile speaker view. Use Mute, Keypad, Speaker, or scrub directly on the phone.`
                  : `Tap Play Audio or Speaker on the phone to listen to the ${activeTrack.label} call recording.`}
              </p>
              <div className="flex flex-wrap gap-2">
                <button type="button" className={BTN_PRIMARY_SM} onClick={togglePlay}>
                  {playing ? <Pause size={14} /> : <Play size={14} fill="currentColor" />}
                  {playing ? 'Pause Audio' : `Play ${activeTrack.label} Call`}
                </button>
                <button type="button" className={CONTROL_BTN} onClick={handleRestartAudio}>
                  <RotateCcw size={14} /> Restart
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <audio ref={audioRef} src={activeTrack.src} preload="metadata" className="hidden" />
    </section>
  );
}