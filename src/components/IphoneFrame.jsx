export function IosStatusBar({ light = false }) {
  return (
    <div
      className={`relative flex-none z-[5] h-9 px-4 pt-2 flex items-center justify-between ${
        light ? 'text-[#f8fafc]' : 'text-[#0f172a]'
      }`}
      aria-hidden="true"
    >
      <span className="w-10 text-xs font-bold tracking-[-0.02em]">9:41</span>
      <div className="absolute left-1/2 top-[7px] -translate-x-1/2 w-[84px] h-[22px] rounded-[18px] bg-[#06090f] flex items-center justify-end pr-[7px] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)]">
        <span className="w-2 h-2 rounded-full border border-white/[.12] bg-[radial-gradient(circle_at_35%_35%,#2e4a7d_0%,#0d1524_65%,#020409_100%)]" />
      </div>
      <div className="flex items-center gap-1">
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

export function IosHomeIndicator({ light = false }) {
  return (
    <div
      className={`flex-none h-1 w-24 rounded-full opacity-85 mx-auto my-[5px] ${
        light ? 'bg-white/85' : 'bg-[#0f172a]'
      }`}
      aria-hidden="true"
    />
  );
}

export default function IphoneFrame({ screenClass = '', children }) {
  const hwBtn = 'absolute w-[3px] rounded-sm bg-gradient-to-r from-[#1f2937] to-[#374151]';
  return (
    <div className="relative p-[9px] rounded-[46px] h-[clamp(500px,calc(100dvh_-_185px),620px)] w-[calc(clamp(500px,calc(100dvh_-_185px),620px)_*_0.51)] bg-[linear-gradient(145deg,#2b3446_0%,#111827_45%,#1e2636_100%)] shadow-[0_28px_56px_-18px_rgba(15,23,42,0.34),0_10px_20px_-10px_rgba(15,23,42,0.2),inset_0_0_0_1.5px_rgba(255,255,255,0.22),inset_0_0_0_3px_#070b12] max-[980px]:w-[332px] max-[980px]:h-[650px] max-[420px]:w-[min(334px,calc(100vw_-_28px))] max-[420px]:h-[644px] max-[420px]:rounded-[44px] max-[420px]:p-2">
      <span className={`${hwBtn} -left-[3px] top-24 h-5`} aria-hidden="true" />
      <span className={`${hwBtn} -left-[3px] top-[132px] h-9`} aria-hidden="true" />
      <span className={`${hwBtn} -left-[3px] top-[178px] h-9`} aria-hidden="true" />
      <span className={`${hwBtn} -right-[3px] top-[148px] h-14`} aria-hidden="true" />
      <div
        className={`relative w-full h-full rounded-[37px] overflow-hidden flex flex-col max-[420px]:rounded-[36px] ${screenClass}`}
      >
        {children}
      </div>
    </div>
  );
}
