/* Shared Tailwind class strings + keyframes for the /demo page sections.
   Tailwind can't declare @keyframes inline, so they're exported here and
   rendered once via <style> in DemoPage.jsx. */

export const KEYFRAMES = `
@keyframes wa-typing{to{opacity:.35;transform:translateY(-2.5px)}}
@keyframes wa-msg-pop{from{opacity:0;transform:translateY(6px) scale(.98)}to{opacity:1;transform:translateY(0) scale(1)}}
@keyframes call-ripple{0%{transform:scale(1);opacity:.7}100%{transform:scale(1.48);opacity:0}}
@keyframes ios-wave{from{transform:scaleY(.7)}to{transform:scaleY(1.12)}}
@keyframes demo-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}
`;

export const CONTAINER = 'w-full max-w-[1180px] mx-auto px-7 max-[760px]:px-[18px]';

export const SECTION_WRAP =
  'flex items-center max-[980px]:block bg-white pt-[66px] pb-16 max-[980px]:pt-14 max-[980px]:pb-[52px]';

export const KICKER = 'inline-block text-[11px] font-bold tracking-[0.12em] text-[#2563eb]';
export const SECTION_H2 =
  'mt-[5px] mb-1.5 text-[length:clamp(24px,2.9vw,34px)] leading-[1.12] tracking-[-0.035em] font-semibold text-[#192536]';
export const SECTION_P = 'm-0 max-w-[520px] text-sm leading-[1.55] text-[#596778]';

export const BTN_BASE =
  'inline-flex items-center justify-center gap-[7px] text-[13.5px] font-semibold no-underline cursor-pointer transition duration-200';
export const BTN_PRIMARY_HERO = `${BTN_BASE} min-h-12 px-[21px] py-3 rounded-[14px] border-0 text-white bg-gradient-to-b from-[#2879ee] to-[#075bd5] shadow-[0_12px_26px_-10px_rgba(25,100,220,0.68)] hover:-translate-y-px max-[760px]:px-[13px] max-[760px]:py-[11px] max-[760px]:text-xs`;
export const BTN_SECONDARY_HERO = `${BTN_BASE} min-h-12 px-[21px] py-3 rounded-[14px] bg-white text-[#192536] border border-[#cbd5e1] hover:bg-[#f8fafc] hover:border-[#94a3b8] hover:-translate-y-px max-[760px]:px-[13px] max-[760px]:py-[11px] max-[760px]:text-xs`;
export const BTN_GHOST = `${BTN_BASE} px-[15px] py-[11px] rounded-[13px] bg-white border border-[#dce5f0] text-[#33435f] hover:bg-[#eff6ff]`;
export const BTN_PRIMARY_SM = `${BTN_BASE} px-[15px] py-[9px] text-[13px] rounded-xl border-0 text-white bg-gradient-to-b from-[#3b82f6] to-[#2563eb] shadow-[0_10px_24px_-8px_rgba(37,99,235,0.5)] hover:-translate-y-px hover:shadow-[0_14px_28px_-8px_rgba(37,99,235,0.6)]`;

export const CONTROL_BTN =
  'inline-flex items-center gap-[7px] px-[13px] py-2 rounded-[10px] border border-[#cbd5e1] bg-white text-[#1e293b] text-[12.5px] font-semibold cursor-pointer whitespace-nowrap transition duration-200 hover:bg-[#f8fafc] hover:border-[#94a3b8]';
export const CONTROL_BTN_ACCENT =
  'inline-flex items-center gap-[7px] px-[13px] py-2 rounded-[10px] border border-[#bfdbfe] bg-[#eff6ff] text-[#1d4ed8] text-[12.5px] font-semibold cursor-pointer whitespace-nowrap transition duration-200 hover:bg-[#dbeafe]';

export const PHONE_STAGE = 'flex justify-center items-center';
