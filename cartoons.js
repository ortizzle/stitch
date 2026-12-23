// Stitch cartoons: a tiny player, the holiday story (12 chapters, Dec 23 to Jan 3) and the everyday jokes. All drawn here; no image files.
// The art below is fixed text from this file (never data), parsed as SVG; every spoken line goes in as text.
const Film = (() => {
  const NS = 'http://www.w3.org/2000/svg';
  const CSS = `
.film{position:fixed;inset:0;z-index:80;background:#19132F;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:calc(14px + env(safe-area-inset-top)) 16px calc(14px + env(safe-area-inset-bottom));overflow-y:auto}
.film>*{width:100%;max-width:480px}.film .ft{display:flex;justify-content:space-between;align-items:center;gap:10px}.film .fk{font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#D5CDF2}.film .fh{font-family:var(--head);font-weight:700;font-size:22px;line-height:1.15}
.film .x{width:44px;height:44px;border-radius:12px;border:1.5px solid #6B5FA0;background:none;color:#fff;font-size:18px;flex:none}
.film .stage{position:relative;border-radius:18px;overflow:hidden;background:#251C49;padding:0;border:0;display:block;color:inherit}.film .stage svg{display:block;width:100%}
.film .bub{position:absolute;left:4%;right:4%;top:4%;background:#fff;color:#12161F;border-radius:14px;padding:10px 14px;font:700 17px/1.32 var(--body);text-align:center;animation:fbub .22s ease-out}
.film .bub.cap{background:#FFF4DC;color:#5A3700}.film .bub i{position:absolute;bottom:-9px;width:18px;height:18px;margin-left:-9px;background:#fff;transform:rotate(45deg);border-radius:3px}
.film .pg{display:flex;gap:5px;justify-content:center}.film .pg i{height:5px;flex:1;border-radius:3px;background:#463A78}.film .pg i.on{background:#F2B233}
.film .fb{min-height:50px;border:0;border-radius:12px;font-weight:700;font-size:16px;background:#F2B233;color:#3D2600;width:100%}.film .fb.g{background:none;color:#fff;border:1.5px solid #6B5FA0}
.film .mv{transition:transform 1.1s cubic-bezier(.4,.1,.3,1),opacity .35s}.film .off{opacity:0}
.film .in{transform-box:fill-box;transform-origin:50% 100%}
.film .eye{transform-box:fill-box;transform-origin:center;animation:fblink 4s infinite}.film .mouth{transform-box:fill-box;transform-origin:50% 0}.film .talk .mouth{animation:ftalk .22s infinite alternate}
.film .wag{transform-box:fill-box;transform-origin:100% 100%;animation:fwag .3s infinite alternate}
.film .hop{animation:fhop .45s ease-in-out 3}.film .walk{animation:fwalk .26s ease-in-out 4}.film .shake{animation:fshake .12s linear 8}.film .laugh{animation:flaugh .2s ease-in-out 9 alternate}.film .spin{transform-origin:50% 50%;animation:fspin 1s ease-in-out}.film .slip{animation:fslip 1.2s ease-in-out}.film .pop{animation:fpop .5s cubic-bezier(.3,1.6,.5,1)}.film .float{animation:ffloat 1.6s ease-in-out infinite alternate}.film .glow{animation:fglow .7s ease-in-out infinite alternate}.film .roll{animation:froll 1s ease-in-out infinite alternate}
.film .thread{fill:none;stroke:#E0435C;stroke-width:4;stroke-linecap:round;stroke-dasharray:1;animation:fdraw 1.6s ease-in-out both}
.film .flake{animation:fsnow linear infinite}.film .boom{transform-box:fill-box;transform-origin:center;animation:fboom 1.5s ease-out infinite}.film .tw{animation:ftw 1.2s ease-in-out infinite alternate}
.film .quilt .sew{animation:fsew .9s cubic-bezier(.3,1.4,.5,1) .25s both;transform-box:fill-box;transform-origin:center}
@keyframes fbub{from{opacity:0;transform:translateY(6px)}}@keyframes fblink{0%,94%,100%{transform:scaleY(1)}97%{transform:scaleY(.1)}}@keyframes ftalk{from{transform:scaleY(.7)}to{transform:scaleY(1.7)}}@keyframes fwag{from{transform:rotate(-12deg)}to{transform:rotate(14deg)}}
@keyframes fhop{50%{transform:translateY(-16px)}}@keyframes fwalk{50%{transform:translateY(-6px) rotate(2deg)}}@keyframes fshake{25%{transform:translateX(-3px)}75%{transform:translateX(3px)}}@keyframes flaugh{from{transform:rotate(-3deg)}to{transform:rotate(3deg) scaleY(.96)}}@keyframes fspin{to{transform:rotate(360deg)}}@keyframes fslip{30%{transform:rotate(-24deg)}60%{transform:rotate(26deg)}80%{transform:rotate(-8deg)}}
@keyframes fpop{from{transform:scale(0)}}@keyframes ffloat{to{transform:translateY(-9px)}}@keyframes fglow{to{filter:brightness(1.35)}}@keyframes froll{from{transform:translateX(-5px)}to{transform:translateX(5px)}}@keyframes fdraw{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}@keyframes fsnow{from{transform:translateY(-20px)}to{transform:translate(-18px,340px)}}@keyframes fboom{0%{transform:scale(.1);opacity:1}70%{opacity:1}100%{transform:scale(1.25);opacity:0}}@keyframes ftw{from{opacity:.25}}@keyframes fsew{from{opacity:0;transform:scale(2.4) rotate(18deg)}}
@media(prefers-reduced-motion:reduce){.film *{animation:none!important;transition:none!important}}`;
  const eyes = (x1, x2, y, r) => `<g class="eye" fill="#251C49"><circle cx="${x1}" cy="${y}" r="${r}"/><circle cx="${x2}" cy="${y}" r="${r}"/></g>`;
  const mouth = (x, y, w) => `<path class="mouth" d="M${x - w} ${y}q${w} ${w} ${w * 2} 0q-${w} ${w * .5} -${w * 2} 0z" fill="#7A1E33" stroke="#251C49" stroke-width="2" stroke-linejoin="round"/>`;
  // Everyone stands on 0,0 (feet, middle)
  const ART = {
    dog: `<g class="wag"><path d="M-32 -62q-32 -8 -28 -38" fill="none" stroke="#D99A4E" stroke-width="12" stroke-linecap="round"/></g><rect x="-32" y="-38" width="14" height="38" rx="7" fill="#C98A40"/><rect x="18" y="-38" width="14" height="38" rx="7" fill="#C98A40"/><ellipse cy="-50" rx="42" ry="29" fill="#E5AB60"/><circle cx="6" cy="-103" r="33" fill="#E5AB60"/><path d="M-24 -121q-18 10 -10 40 14 4 18 -22z" fill="#A9682A"/><path d="M36 -121q18 10 10 40 -14 4 -18 -22z" fill="#A9682A"/><path d="M-18 -76q24 14 48 0l3 12q-27 14 -54 0z" fill="#E0435C"/><ellipse cx="7" cy="-89" rx="17" ry="12" fill="#FFF0D6"/><ellipse cx="7" cy="-96" rx="6.5" ry="4.5" fill="#251C49"/>${mouth(7, -89, 7)}${eyes(-6, 20, -107, 4.2)}`,
    pip: `<ellipse cx="-13" cy="-3" rx="12" ry="5" fill="#F29A2E"/><ellipse cx="13" cy="-3" rx="12" ry="5" fill="#F29A2E"/><ellipse cy="-46" rx="33" ry="44" fill="#27385F"/><ellipse cx="-33" cy="-46" rx="8" ry="24" fill="#1D2B4C" transform="rotate(14 -33 -46)"/><ellipse cx="33" cy="-46" rx="8" ry="24" fill="#1D2B4C" transform="rotate(-14 33 -46)"/><ellipse cy="-38" rx="23" ry="33" fill="#fff"/><circle cx="-10" cy="-68" r="13" fill="#fff"/><circle cx="10" cy="-68" r="13" fill="#fff"/>${eyes(-8, 8, -69, 4)}<path class="mouth" d="M-8 -61h16l-8 9z" fill="#F29A2E"/><path d="M-29 -50q29 14 58 0l1 11q-30 13 -60 0z" fill="#3FA7C9"/><path d="M14 -42l10 24 -12 2z" fill="#3FA7C9"/>`,
    deer: `<g stroke="#7B4A24" stroke-width="7" stroke-linecap="round" fill="none"><path d="M-14 -128l-14 -24m4 10l-15 -3M14 -128l14 -24m-4 10l15 -3"/></g><g fill="#8A5A34"><rect x="-28" y="-46" width="12" height="46" rx="6"/><rect x="16" y="-46" width="12" height="46" rx="6"/></g><ellipse cy="-58" rx="38" ry="28" fill="#A66E42"/><ellipse cy="-104" rx="25" ry="29" fill="#A66E42"/><ellipse cx="-29" cy="-120" rx="12" ry="6" fill="#8A5A34"/><ellipse cx="29" cy="-120" rx="12" ry="6" fill="#8A5A34"/><ellipse cy="-90" rx="17" ry="13" fill="#E3BD95"/><circle cy="-97" r="7" fill="#C9372C"/>${mouth(0, -87, 6)}${eyes(-10, 10, -111, 3.8)}`,
    bird: `<path d="M-6 0v-10M6 0v-10" stroke="#F29A2E" stroke-width="3"/><ellipse cy="-26" rx="21" ry="18" fill="#7C5A46"/><ellipse cx="4" cy="-22" rx="14" ry="13" fill="#E8673C"/><path d="M-20 -28l-16 -7 6 13z" fill="#5F4434"/>${eyes(3, 14, -33, 2.8)}<path class="mouth" d="M18 -29l12 4 -12 4z" fill="#F2B233"/>`,
    snow: `<circle cy="-28" r="31" fill="#fff"/><circle cy="-74" r="24" fill="#F5F9FF"/><circle cy="-110" r="19" fill="#fff"/><path d="M-22 -78l-26 -18M22 -78l26 -18" stroke="#6B4A2E" stroke-width="4" stroke-linecap="round"/><path d="M-19 -99q19 9 38 0l1 9q-20 9 -40 0z" fill="#3C9A63"/><rect x="-13" y="-148" width="26" height="22" rx="2" fill="#2B2350"/><rect x="-21" y="-129" width="42" height="6" rx="3" fill="#2B2350"/>${eyes(-7, 7, -115, 2.8)}${mouth(0, -104, 5)}<g fill="#2B2350"><circle cy="-78" r="2.6"/><circle cy="-66" r="2.6"/></g>`,
    carrot: `<path d="M0 -5l20 5 -20 5z" fill="#F08A24"/>`,
    owl: `<ellipse cy="-38" rx="32" ry="38" fill="#7A6552"/><ellipse cy="-30" rx="20" ry="26" fill="#D9C7AE"/><circle cx="-12" cy="-56" r="14" fill="#FFF6E0"/><circle cx="12" cy="-56" r="14" fill="#FFF6E0"/>${eyes(-12, 12, -56, 6)}<path class="mouth" d="M-5 -49h10l-5 9z" fill="#F29A2E"/><path d="M-27 -72q27 -16 54 0l-3 -16q-24 -10 -48 0z" fill="#27385F"/><rect x="-27" y="-76" width="54" height="6" rx="3" fill="#F2B233"/><path d="M-10 0v-5M10 0v-5" stroke="#F29A2E" stroke-width="6" stroke-linecap="round"/>`,
    star: `<path d="M0 -62l9 20 22 2 -17 15 5 21 -19 -11 -19 11 5 -21 -17 -15 22 -2z" fill="#F7C948" stroke="#E0A21B" stroke-width="3" stroke-linejoin="round"/>${eyes(-6, 6, -34, 2.8)}${mouth(0, -27, 5)}`,
    yeti: `<path d="M-46 0q-14 -50 4 -96 8 -44 42 -44t42 44q18 46 4 96z" fill="#D8ECF7"/><path d="M-46 0l9 -9 9 9 9 -9 9 9 10 -9 9 9 9 -9 9 9 9 -9 9 9z" fill="#BBDCEC"/><ellipse cx="-50" cy="-52" rx="12" ry="30" fill="#D8ECF7" transform="rotate(14 -50 -52)"/><ellipse cx="50" cy="-52" rx="12" ry="30" fill="#D8ECF7" transform="rotate(-14 50 -52)"/><ellipse cy="-104" rx="27" ry="22" fill="#8FB9D3"/>${eyes(-10, 10, -109, 4.5)}${mouth(0, -99, 9)}<path d="M-14 -140l5 -11 6 9 5 -11 5 11 7 -7 1 11z" fill="#D8ECF7"/>`,
    sweater: `<path d="M-41 -78q41 18 82 0l5 46q-46 16 -92 0z" fill="#3C9A63"/><path d="M-44 -54q44 16 88 0" stroke="#FFF4DC" stroke-width="5" stroke-dasharray="7 6" fill="none"/>`,
    gift: `<rect x="-32" y="-46" width="64" height="46" rx="4" fill="#3C9A63"/><rect x="-6" y="-46" width="12" height="46" fill="#F2B233"/><rect x="-37" y="-58" width="74" height="15" rx="4" fill="#2F7E50"/><rect x="-6" y="-58" width="12" height="15" fill="#F2B233"/><path d="M0 -58q-26 -4 -20 -18t20 18q26 -4 20 -18t-20 18z" fill="#F2B233"/>`,
    openbox: `<rect x="-32" y="-46" width="64" height="46" rx="4" fill="#3C9A63"/><rect x="-6" y="-46" width="12" height="46" fill="#F2B233"/><ellipse cy="-46" rx="32" ry="7" fill="#1F5636"/>`,
    tree: `<rect x="-8" y="-18" width="16" height="18" fill="#6B4A2E"/><path d="M0 -150l34 52h-68z" fill="#3C9A63"/><path d="M0 -118l46 58h-92z" fill="#33885A"/><path d="M0 -82l58 66h-116z" fill="#2B774C"/><g class="tw"><circle cx="-12" cy="-104" r="5" fill="#F2B233"/><circle cx="22" cy="-72" r="5" fill="#E0435C"/><circle cx="-26" cy="-44" r="5" fill="#7FD0EE"/><circle cx="14" cy="-32" r="5" fill="#F2B233"/></g><path d="M0 -165l5 10 11 1 -8 8 2 11 -10 -6 -10 6 2 -11 -8 -8 11 -1z" fill="#F7C948"/>`,
    pine: `<rect x="-6" y="-14" width="12" height="14" fill="#4B3423"/><path d="M0 -118l34 56h-68zM0 -80l46 66h-92z" fill="#235B4A"/><path d="M0 -118l14 23q-14 8 -28 0zM0 -80l17 24q-17 9 -34 0z" fill="#EAF4FB"/>`,
    quilt: `<g stroke="#FFF4DC" stroke-width="2" stroke-dasharray="4 3"><rect x="-54" y="-80" width="36" height="27" fill="#E0435C"/><rect x="-18" y="-80" width="36" height="27" fill="#F2B233"/><rect x="18" y="-80" width="36" height="27" fill="#3FA7C9"/><rect x="-54" y="-53" width="36" height="27" fill="#3C9A63"/><rect x="-18" y="-53" width="36" height="27" fill="#C2367F"/><rect x="18" y="-53" width="36" height="27" fill="#E8673C"/><rect x="-54" y="-26" width="36" height="26" fill="#7B5FC7"/><rect x="-18" y="-26" width="36" height="26" fill="#3FA7C9"/><rect x="18" y="-26" width="36" height="26" fill="#E0435C"/></g>`,
    rope: `<path d="M-62 -82h124" stroke="#B98B52" stroke-width="5" stroke-linecap="round"/>`,
    patch: `<rect x="-17" y="-34" width="34" height="34" rx="4" fill="#F2B233" stroke="#fff" stroke-width="2.5" stroke-dasharray="5 3.5"/><path d="M0 -10q-13 -8 -8 -14 5 -4 8 2 3 -6 8 -2 5 6 -8 14z" fill="#E0435C"/>`,
    bridge: `<path d="M-90 0q90 -58 180 0l0 14q-90 -50 -180 0z" fill="#B5743A"/><path d="M-86 -1q86 -54 172 0" fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="1 10" stroke-linecap="round"/>`,
    bite: `<circle cx="-10" cy="-20" r="17" fill="#2C4C86"/><circle cx="8" cy="-24" r="15" fill="#2C4C86"/>`,
    train: `<g><rect x="-118" y="-66" width="82" height="50" rx="6" fill="#C2367F"/><g fill="#FFE9A8" class="tw"><rect x="-108" y="-56" width="18" height="18" rx="3"/><rect x="-84" y="-56" width="18" height="18" rx="3"/><rect x="-60" y="-56" width="18" height="18" rx="3"/></g><rect x="-26" y="-50" width="92" height="34" rx="10" fill="#2F7E9A"/><rect x="-26" y="-82" width="40" height="66" rx="5" fill="#27607A"/><rect x="-18" y="-74" width="24" height="22" rx="3" fill="#FFE9A8"/><rect x="40" y="-72" width="14" height="26" fill="#1D2B4C"/><circle cx="66" cy="-34" r="7" fill="#F7C948"/><rect x="-38" y="-26" width="14" height="6" fill="#1D2B4C"/><g fill="#1D2B4C"><circle cx="-98" cy="-10" r="10"/><circle cx="-56" cy="-10" r="10"/><circle cx="-8" cy="-10" r="10"/><circle cx="22" cy="-10" r="10"/><circle cx="50" cy="-10" r="10"/></g></g>`,
    clock: `<rect x="-34" y="-170" width="68" height="170" fill="#8A6E9E"/><path d="M-44 -170h88l-44 -40z" fill="#5B4676"/><circle cy="-128" r="27" fill="#FFF6E0" stroke="#F2B233" stroke-width="5"/><g stroke="#2B2350" stroke-width="4" stroke-linecap="round"><path d="M0 -128v-19"/><path d="M0 -128l-3 -13"/></g><rect x="-13" y="-38" width="26" height="38" rx="13" fill="#3D2F57"/><path d="M-20 -88h40M-20 -74h40" stroke="#6F5686" stroke-width="4"/>`,
    prints: `<g fill="#A9C6DC"><ellipse cx="-70" cy="-4" rx="19" ry="8"/><ellipse cx="-22" cy="-18" rx="19" ry="8"/><ellipse cx="30" cy="-6" rx="19" ry="8"/><ellipse cx="80" cy="-22" rx="17" ry="7"/></g>`,
    bone: `<g transform="translate(0 -14)" fill="#FFF6E0"><rect x="-17" y="-6" width="34" height="12"/><circle cx="-18" cy="-6" r="8"/><circle cx="-18" cy="6" r="8"/><circle cx="18" cy="-6" r="8"/><circle cx="18" cy="6" r="8"/></g>`,
    boom: [[70, 120, '#F7C948'], [180, 95, '#FF7B9C'], [290, 125, '#7FE0C3']].map(([x, y, c], i) => `<g class="boom" style="animation-delay:${i * .45}s" stroke="${c}" stroke-width="4" stroke-linecap="round">${Array.from({ length: 10 }, (_, k) => { const a = k * .628; return `<path d="M${(x + Math.cos(a) * 14).toFixed(1)} ${(y + Math.sin(a) * 14).toFixed(1)}L${(x + Math.cos(a) * 36).toFixed(1)} ${(y + Math.sin(a) * 36).toFixed(1)}"/>`; }).join('')}</g>`).join(''),
    thread: `<path class="thread" pathLength="1" d="M-20 304q60 -30 104 -8t62 -14 -34 -12 34 26 90 -2 150 -20"/>`,
  };
  const stars = Array.from({ length: 18 }, (_, i) => `<circle class="tw" style="animation-delay:${(i % 5) * .25}s" cx="${(i * 71) % 356}" cy="${8 + (i * 47) % 150}" r="${1.2 + i % 3 * .6}" fill="#FFF3C4"/>`).join('');
  const flakes = Array.from({ length: 16 }, (_, i) => `<circle class="flake" style="animation-duration:${5 + i % 5}s;animation-delay:-${(i * 1.3) % 8}s" cx="${(i * 53 + 12) % 372}" cy="0" r="${1.8 + i % 3}" fill="#fff" opacity=".85"/>`).join('');
  const sky = (a, b, id) => `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="360" height="320" fill="url(#${id})"/>`;
  const house = (x, y, c, w) => `<g transform="translate(${x} ${y})"><rect x="-26" y="-40" width="52" height="40" fill="${c}"/><path d="M-33 -38l33 -28 33 28z" fill="#EAF4FB"/><rect class="tw" x="-15" y="-28" width="13" height="14" fill="${w || '#FFD977'}"/><rect x="5" y="-26" width="13" height="26" rx="3" fill="#3D2F57"/></g>`;
  const BG = {
    home: `<rect width="360" height="320" fill="#6B3F4E"/><g fill="#7A4B5B"><rect x="30" width="16" height="250"/><rect x="100" width="16" height="250"/><rect x="170" width="16" height="250"/><rect x="240" width="16" height="250"/><rect x="310" width="16" height="250"/></g><rect y="250" width="360" height="70" fill="#8A5A34"/><g stroke="#754A2A" stroke-width="3"><path d="M0 272h360M0 296h360"/></g><rect x="262" y="150" width="90" height="102" fill="#9A8F9E"/><rect x="254" y="142" width="106" height="13" fill="#5B4032"/><path d="M276 252v-48q30 -30 60 0v48z" fill="#2B1C22"/><path class="glow" d="M306 250q-24 -10 -12 -30 4 8 8 6 -4 -16 8 -26 0 14 10 20 12 20 -14 30z" fill="#F7A23B"/>`,
    town: sky('#1B2558', '#5A5FA8', 'fg1') + stars + `<path d="M0 232q90 -40 180 -8t180 -14v110h-360z" fill="#A9C6E4"/>${house(46, 232, '#A6553F')}${house(120, 222, '#3F7C8A')}${house(256, 222, '#8A6E9E')}${house(324, 228, '#B5743A')}<path d="M0 252q180 -30 360 0v68h-360z" fill="#EAF4FB"/>` + flakes,
    hill: sky('#22306B', '#7C8AD0', 'fg2') + stars + `<circle cx="300" cy="64" r="24" fill="#FFF3C4"/><path d="M0 220q110 -70 220 -10t140 -20v130h-360z" fill="#B9D2EA"/><path d="M0 258q160 -34 360 -6v68h-360z" fill="#F4FAFF"/>` + flakes,
    forest: sky('#173049', '#4B7A8C', 'fg3') + stars + `<path d="M0 230h360v90h-360z" fill="#CFE2F0"/>${[[24, 236, 1], [84, 226, .8], [150, 222, .7], [226, 222, .75], [290, 230, .9], [344, 238, 1.05]].map(([x, y, k]) => `<g transform="translate(${x} ${y}) scale(${k})">${ART.pine}</g>`).join('')}<path d="M0 256q180 -24 360 0v64h-360z" fill="#F4FAFF"/>` + flakes,
    pond: sky('#1D2C63', '#8D86CF', 'fg4') + stars + `<path d="M0 214q120 -40 360 -6v112h-360z" fill="#EAF4FB"/><ellipse cx="180" cy="284" rx="172" ry="42" fill="#9FD0EA"/><g stroke="#D5EEF9" stroke-width="4" stroke-linecap="round" fill="none"><path d="M70 280q40 -14 80 0M200 300q50 -14 90 -4M210 268h40"/></g>` + flakes,
    canyon: sky('#33235E', '#C2708F', 'fg5') + stars + `<path d="M0 262h112q14 40 6 58h-118zM360 262h-112q-14 40 -6 58h118z" fill="#F4FAFF"/><path d="M112 262h136q12 40 6 58h-136q8 -18 -6 -58z" fill="#2C4C86"/><g stroke="#7FB0DC" stroke-width="4" stroke-linecap="round"><path d="M136 300h26M184 308h34M200 290h20"/></g>` + flakes,
    rails: sky('#141A45', '#4C5CA6', 'fg6') + stars + `<path d="M0 214l60 -70 50 50 70 -90 90 96 40 -36 50 50v106h-360z" fill="#7F93C9"/><path d="M180 104l22 24 -14 8 -12 -8 -14 10z" fill="#fff"/><path d="M0 246h360v74h-360z" fill="#EAF4FB"/><g stroke="#6B4A2E" stroke-width="6">${Array.from({ length: 13 }, (_, i) => `<path d="M${i * 30} 262v14"/>`).join('')}</g><path d="M0 266h360M0 273h360" stroke="#59627E" stroke-width="3"/>` + flakes,
    dawn: sky('#6D8FD0', '#FFD3B0', 'fg7') + `<circle cx="280" cy="196" r="34" fill="#FFF0B8"/><path d="M0 220q90 -50 190 -8t170 -10v118h-360z" fill="#D4E5F4"/><path d="M0 254q180 -26 360 0v66h-360z" fill="#fff"/>`,
    cave: `<rect width="360" height="320" fill="#33476E"/><path d="M0 0h360v50l-24 34 -20 -40 -26 24 -28 -34 -40 26 -44 -30 -36 34 -40 -30 -30 36 -36 -22 -20 28 -16 -20z" fill="#8FB9D3"/><path d="M0 252q180 -20 360 0v68h-360z" fill="#A9C6DC"/><g class="glow"><circle cx="40" cy="236" r="7" fill="#F7C948"/><circle cx="326" cy="236" r="7" fill="#F7C948"/></g><path d="M36 243h8v14h-8zM322 243h8v14h-8z" fill="#8A5A34"/>`,
    show: `<rect width="360" height="320" fill="#3A2E6E"/><ellipse cx="180" cy="290" rx="220" ry="46" fill="#5A4A9C"/><path d="M0 0h30q8 120 -30 210zM360 0h-30q-8 120 30 210z" fill="#B4243C"/>`,
  };
  const P = [['#E0435C', '🧶'], ['#3C9A63', '🦌'], ['#F2B233', '🎁'], ['#3FA7C9', '⛄'], ['#7B5FC7', '⛸️'], ['#E8673C', '🍪'], ['#2F7E9A', '🚂'], ['#27385F', '⭐'], ['#C2367F', '🎆'], ['#8FB9D3', '👣'], ['#3C9A63', '🧣'], ['#E0435C', '💛']];
  // beat: [who | null (the storyteller), words, { do: {actor: move}, to: {actor: [x, y]}, on: [...], off: [...] }]
  const STORY = [
    { date: '2026-12-23', title: 'The loose thread', bg: 'home', cast: { rope: [130, 214], quilt: [130, 214], dog: [-60, 286], pip: [270, 290], thread: 0, patch: 0 }, beats: [
      [null, 'In the town of Button Hollow, one big quilt keeps every light glowing all winter long.', { do: { quilt: 'glow' } }],
      ['dog', 'Ooh, a loose thread! I’ll give it one teeny, tiny tug…', { to: { dog: [90, 286] }, do: { dog: 'walk' } }],
      [null, 'FWIP! The thread shot out the door, and the patches flew after it!', { do: { quilt: 'shake', dog: 'spin' }, on: ['thread'], off: ['quilt'] }],
      ['pip', 'Biscuit. What did you DO?', { do: { pip: 'hop' } }],
      ['dog', 'I think… I un-did it.', { do: { dog: 'shake' } }],
      ['pip', 'Look, one patch is stuck to your tail! Eleven more to find.', { on: ['patch'], put: { patch: [38, 226] }, do: { patch: 'pop', pip: 'hop' } }],
      ['dog', 'Then let’s follow that thread!', { do: { dog: 'hop' } }]] },
    { date: '2026-12-24', title: 'The sleepy reindeer', bg: 'hill', cast: { deer: [250, 290], dog: [-60, 292], pip: [-120, 294], patch: 0, thread: 0 }, beats: [
      [null, 'The red thread ran up a snowy hill, and stopped at a very big yawn.', { on: ['thread'], to: { dog: [70, 292], pip: [152, 294] }, do: { dog: 'walk', pip: 'walk' } }],
      ['deer', 'Yaaawn. Big night tonight, and I can’t fall asleep for my nap.', { do: { deer: 'float' }, off: ['thread'] }],
      ['pip', 'Maybe a joke will help. What do you call a reindeer with bad manners?', {}],
      ['deer', 'I don’t know. What?', {}],
      ['pip', 'RUDE-olph!', { do: { pip: 'hop' } }],
      ['deer', 'Ha! I feel all warm now. You can have my blanket. I think it’s yours.', { do: { deer: 'laugh', dog: 'laugh', patch: 'pop' }, on: ['patch'], put: { patch: [200, 280] } }],
      ['dog', 'Patch two! Sleep tight, deer.', { do: { dog: 'hop' } }]] },
    { date: '2026-12-25', title: 'The gift with no name', bg: 'home', cast: { tree: [184, 268], gift: [262, 292], openbox: 0, dog: [70, 292], pip: [-60, 296], bird: 0, patch: 0 }, beats: [
      [null, 'The thread led to a little house, and to one last gift under the tree.', {}],
      ['dog', 'The tag says, “To whoever needs it most.” Is that me?', { do: { dog: 'hop' } }],
      ['pip', 'Hmm. Do you need it, or do you want it?', { to: { pip: [146, 296] }, do: { pip: 'walk' } }],
      ['bird', 'B-b-brrr. Hello. May I warm up in here?', { on: ['bird'], put: { bird: [318, 142] }, do: { bird: 'shake' } }],
      ['dog', 'Oh. It’s for you, little one. Open it!', { do: { dog: 'hop' } }],
      ['bird', 'A tiny scarf! And something square. You two should have that part.', { off: ['gift'], on: ['openbox', 'patch'], put: { openbox: [262, 292], patch: [262, 246] }, do: { patch: 'pop', bird: 'hop' } }],
      ['dog', 'Giving it away felt even better than getting it.', { do: { dog: 'float' } }]] },
    { date: '2026-12-26', title: 'The snowman’s nose', bg: 'hill', cast: { snow: [250, 288], dog: [-60, 292], pip: [-120, 294], carrot: 0, patch: 0 }, beats: [
      [null, 'Next, they met a snowman who was having a very hard day.', { to: { dog: [70, 292], pip: [152, 294] }, do: { dog: 'walk', pip: 'walk' } }],
      ['snow', 'I can’t smell anything. I’ve lost my nose!', { do: { snow: 'shake' } }],
      ['dog', 'Mmf mmf mmf.', { do: { dog: 'laugh' } }],
      ['pip', 'Biscuit… what’s in your mouth?', { do: { pip: 'hop' } }],
      ['dog', 'I thought it was a snack. Sorry! Here you go.', { on: ['carrot'], put: { carrot: [252, 180] }, do: { carrot: 'pop' } }],
      ['snow', 'Ahh! Now I can smell… carrots. Only carrots. Forever.', { do: { snow: 'laugh' } }],
      ['snow', 'Take this patch. It was keeping my head warm, and that’s bad for a snowman!', { on: ['patch'], put: { patch: [196, 286] }, do: { patch: 'pop' } }]] },
    { date: '2026-12-27', title: 'The slippery pond', bg: 'pond', cast: { patch: [262, 292], dog: [60, 286], pip: [130, 290], thread: 0 }, beats: [
      [null, 'The thread slid across a frozen pond. A patch was stuck in the ice, far out in the middle.', { on: ['thread'] }],
      ['dog', 'Easy! I have four feet. That’s twice as good as two.', { off: ['thread'], to: { dog: [180, 286] }, do: { dog: 'slip' } }],
      ['dog', 'That’s twice as many feet to fall over!', { do: { dog: 'spin' } }],
      ['pip', 'Watch me. Small steps, bend your knees, and don’t rush.', { to: { pip: [60, 290] }, do: { pip: 'float' } }],
      ['dog', 'Small steps… small steps… I’m doing it!', { to: { dog: [208, 286] }, do: { dog: 'walk' } }],
      ['pip', 'You got it! How did you learn so fast?', { do: { patch: 'pop', pip: 'hop' } }],
      ['dog', 'I fell down lots, and then I didn’t.', { do: { dog: 'hop' } }]] },
    { date: '2026-12-28', title: 'The cookie bridge', bg: 'canyon', cast: { bridge: [180, 262], bite: 0, dog: [66, 262], pip: [-60, 264], patch: [318, 262] }, beats: [
      [null, 'A gingerbread bridge crossed the river. The next patch was on the other side.', {}],
      ['pip', 'Remember, Biscuit. It’s a bridge. Not a snack.', { to: { pip: [140, 250] }, do: { pip: 'walk' } }],
      ['dog', 'Of course! I would never…', { do: { dog: 'float' } }],
      [null, 'CRUNCH.', { on: ['bite'], put: { bite: [186, 254] }, do: { dog: 'laugh' } }],
      ['pip', 'Did you eat the bridge?!', { do: { pip: 'hop' } }],
      ['dog', 'Only the middle. I can fix it. I’ll be the bridge!', { to: { dog: [184, 268] }, do: { dog: 'walk' } }],
      ['pip', 'Best bridge ever. And I got the patch!', { to: { pip: [292, 264] }, do: { pip: 'hop', patch: 'pop' } }]] },
    { date: '2026-12-29', title: 'The night train', bg: 'rails', cast: { train: [-160, 272], owl: 0, dog: [250, 302], pip: [318, 304], patch: 0 }, beats: [
      [null, 'Choo-choo! The thread was tied to the back of the night train.', { to: { train: [130, 272] }, do: { train: 'roll' } }],
      ['owl', 'Tickets, please. Whoo’s first?', { on: ['owl'], put: { owl: [150, 300] }, do: { owl: 'pop' } }],
      ['dog', 'We don’t have tickets. We have… half a cookie.', { do: { dog: 'shake' } }],
      ['owl', 'Then pay with a riddle. What gets wetter the more it dries?', {}],
      ['pip', 'A towel!', { do: { pip: 'hop' } }],
      ['owl', 'Whoo-hoo! Nobody ever gets that one. All aboard!', { do: { owl: 'spin' } }],
      ['dog', 'Look what I’m sitting on. Patch seven!', { on: ['patch'], put: { patch: [212, 302] }, do: { patch: 'pop', dog: 'hop' } }]] },
    { date: '2026-12-30', title: 'The star that fell', bg: 'forest', cast: { star: [250, 296], dog: [70, 296], pip: [154, 298], patch: 0, thread: 0 }, beats: [
      [null, 'Deep in the forest, something small was glowing in the snow.', { do: { star: 'glow' } }],
      ['star', 'I tripped on a red thread and fell out of the sky. How embarrassing.', { do: { star: 'shake' } }],
      ['dog', 'I trip all the time! You just say “I meant to do that.”', { do: { dog: 'laugh' } }],
      ['star', 'I meant to do that. Oh! That does feel better.', { do: { star: 'hop' } }],
      ['pip', 'Hold on to the thread. One… two… three… swing!', { on: ['thread'], do: { pip: 'hop', dog: 'hop' } }],
      ['star', 'Wheeee! Look behind my tree. That one’s for you!', { to: { star: [250, 178] }, do: { star: 'spin' }, off: ['thread'] }],
      ['pip', 'Patch eight. And look: she’s shining right on us.', { on: ['patch'], put: { patch: [250, 292] }, do: { patch: 'pop', star: 'glow' } }]] },
    { date: '2026-12-31', title: 'The stuck clock', bg: 'town', cast: { clock: [180, 268], dog: [70, 298], pip: [290, 300], patch: 0, boom: 0, thread: 0 }, beats: [
      [null, 'New Year’s Eve! But the big clock was stuck at one minute to midnight.', {}],
      ['pip', 'There’s thread jammed in the gears. The new year can’t get in!', { do: { clock: 'shake' }, on: ['thread'] }],
      ['dog', 'Everybody pull! Ready?', { do: { dog: 'shake', pip: 'shake' } }],
      [null, 'Three… two… one…', { do: { dog: 'shake', pip: 'shake', clock: 'shake' } }],
      ['dog', 'HAPPY NEW YEAR!', { on: ['boom'], off: ['thread'], do: { dog: 'hop', pip: 'hop' } }],
      ['pip', 'And a patch flew out of the clock! What do you wish for this year?', { on: ['patch'], put: { patch: [226, 292] }, do: { patch: 'pop' } }],
      ['dog', 'More of this.', { do: { dog: 'float' } }]] },
    { date: '2027-01-01', title: 'The giant footprints', bg: 'dawn', cast: { prints: [170, 282], dog: [-60, 296], pip: [-120, 298], yeti: 0, patch: 0 }, beats: [
      [null, 'On the first morning of the year, there were footprints. Big ones. REALLY big ones.', { to: { dog: [70, 296], pip: [152, 298] }, do: { dog: 'walk', pip: 'walk' } }],
      ['dog', 'I’m not scared. My legs are just dancing.', { do: { dog: 'shake' } }],
      ['yeti', 'Hello?', { on: ['yeti'], put: { yeti: [276, 296] }, do: { yeti: 'pop' } }],
      ['dog', 'AAAAAH!', { do: { dog: 'hop', pip: 'spin' } }],
      ['yeti', 'AAAAAH! Why are we yelling?', { do: { yeti: 'hop' } }],
      ['pip', 'We thought you were scary. We should have said hello first.', { do: { pip: 'float' } }],
      ['yeti', 'That’s okay. I found this patch. Come over tomorrow? I never have visitors.', { on: ['patch'], put: { patch: [206, 296] }, do: { patch: 'pop' } }]] },
    { date: '2027-01-02', title: 'The yeti’s sweater', bg: 'cave', cast: { yeti: [262, 292], sweater: [262, 292], dog: [68, 294], pip: [150, 296], patch: 0 }, beats: [
      ['yeti', 'Welcome! I knitted this sweater all by myself. With thread I found!', { do: { yeti: 'hop', sweater: 'hop' } }],
      ['pip', 'Oh no. That’s OUR thread. The whole quilt needs it.', {}],
      ['dog', 'But it’s his favorite thing. We can’t just take it.', { do: { dog: 'float' } }],
      ['yeti', 'What if I help you sew? Then it’s everybody’s.', {}],
      ['dog', 'You’d do that? Even though you’ll be cold?', {}],
      ['yeti', 'I’m a yeti. I was never cold. I was only lonely.', { off: ['sweater'], do: { yeti: 'float' } }],
      ['pip', 'Not anymore. One more patch to go!', { on: ['patch'], put: { patch: [200, 292] }, do: { patch: 'pop', pip: 'hop', dog: 'hop' } }]] },
    { date: '2027-01-03', title: 'Stitched together', bg: 'town', cast: { rope: [180, 236], quilt: 0, patch: 0, deer: [44, 270, .55], snow: [168, 276, .5], owl: [206, 280, .6], yeti: [318, 276, .72], bird: [180, 156, .8], dog: [108, 306, .8], pip: [256, 306, .85], star: 0, boom: 0 }, beats: [
      [null, 'Back in Button Hollow, everyone came to help. But one patch was still missing.', {}],
      ['pip', 'We looked everywhere. Eleven patches, and one big hole.', { do: { pip: 'float' } }],
      ['dog', 'Wait. What if everyone gives one little piece?', { do: { dog: 'hop' } }],
      [null, 'A bit of blanket, a bit of scarf, a bit of yeti fluff. Stitch, stitch, stitch.', { on: ['patch'], put: { patch: [180, 292] }, do: { patch: 'pop', deer: 'hop', snow: 'hop', owl: 'hop', yeti: 'hop' } }],
      [null, 'And every light in town came on at once!', { off: ['patch'], on: ['quilt', 'boom', 'star'], put: { quilt: [180, 238], star: [300, 172, .7] }, do: { quilt: 'glow' } }],
      ['pip', 'It isn’t the same as it was before.', {}],
      ['dog', 'No. Now it has all our friends in it.', { do: { dog: 'hop', pip: 'hop', yeti: 'laugh', deer: 'laugh', snow: 'laugh', owl: 'laugh' } }],
      [null, 'The end. Until somebody finds another loose thread…', {}]] },
  ];
  const JOKES = `What do you call a dog who does magic?|A labra-cadabra-dor!
Why did the cookie go to the doctor?|It felt crumby.
What do you call a sleeping dinosaur?|A dino-snore!
Why can’t your nose be twelve inches long?|Because then it would be a foot.
What did zero say to eight?|Nice belt!
How do you make an octopus laugh?|With ten-tickles!
What kind of tree fits in your hand?|A palm tree.
Why did the bicycle fall over?|It was two-tired.
What do you call cheese that isn’t yours?|Nacho cheese!
Why was six afraid of seven?|Because seven eight nine!
What do you get when you cross a snowman and a vampire?|Frostbite!
Where do cows go on Friday nights?|To the moo-vies.
What did one wall say to the other?|I’ll meet you at the corner.
Why did the teddy bear skip dessert?|She was already stuffed.
What has ears but can’t hear?|A cornfield.
How do bees brush their hair?|With a honeycomb.
What do you call a fish with no eyes?|A fsh.
Why do bees hum?|They forgot the words.
What’s orange and sounds like a parrot?|A carrot!
What did the ocean say to the beach?|Nothing. It just waved.
Why are ghosts bad at telling lies?|You can see right through them.
What’s a cat’s favorite color?|Purr-ple.
How does the moon cut its hair?|Eclipse it!
Why did the student eat his homework?|The teacher said it was a piece of cake.
What do you call a bear with no teeth?|A gummy bear!
What time is it when the clock strikes thirteen?|Time to get a new clock.
What do elves learn in school?|The elf-abet.
Why was the math book so sad?|It had too many problems.
What do you call an alligator in a vest?|An investi-gator.
How do you stop an astronaut’s baby from crying?|You rocket.
What do you call a pig who knows karate?|A pork chop!
Why did the banana go to the doctor?|It wasn’t peeling well.
What did the big flower say to the little flower?|Hi, bud!
What kind of shoes do ninjas wear?|Sneakers.
Why can’t Elsa have a balloon?|She’d let it go.
What’s the best thing to put into a pie?|Your teeth.
What do lawyers wear to court?|Lawsuits.
How do you throw a party in space?|You planet.
Why did the scarecrow win a prize?|He was outstanding in his field.
What gets wetter the more it dries?|A towel. We told that one on a train once.
What building has the most stories?|The library!
Why do fish live in salt water?|Pepper makes them sneeze.
What did the left eye say to the right eye?|Something between us smells.
What animal is always at a baseball game?|A bat.
Why did the golfer bring two pairs of pants?|In case he got a hole in one.
What do you call a boomerang that won’t come back?|A stick.
What do you call two birds in love?|Tweet-hearts.
How do you catch a squirrel?|Climb a tree and act like a nut.
What does a cloud wear under his raincoat?|Thunderwear!
Why is the obtuse triangle always upset?|Because it’s never right.
What did the stamp say to the envelope?|Stick with me and we’ll go places.
Why did the tomato turn red?|It saw the salad dressing.
What do you call a train that sneezes?|Achoo-choo train!
What do you get from a pampered cow?|Spoiled milk.
What’s brown and sticky?|A stick.
Why don’t eggs tell jokes?|They’d crack each other up.
What did one plate whisper to the other?|Dinner is on me.
What do you call a dog on the beach in summer?|A hot dog!
Why did the kid bring a ladder to school?|She wanted to go to high school.
What do you call a snowman in July?|A puddle.`.split('\n').map(x => x.split('|'));
  const DUO = [['dog', 'pip'], ['pip', 'dog'], ['owl', 'dog'], ['dog', 'yeti'], ['snow', 'pip'], ['deer', 'dog'], ['pip', 'yeti'], ['star', 'dog'], ['bird', 'deer'], ['yeti', 'owl']], SETS = ['show', 'home', 'dawn', 'cave', 'show', 'home', 'dawn'], HA = [['hop', 'laugh'], ['spin', 'laugh'], ['laugh', 'spin'], ['float', 'shake'], ['hop', 'hop']];
  function joke(n) {   // the same one for both girls on a night, so they can talk about it
    const i = ((n % JOKES.length) + JOKES.length) % JOKES.length, k = Math.abs(n), [a, c] = DUO[k % DUO.length], m = HA[k % HA.length], [q, z] = JOKES[i];
    return { key: 'joke_' + i, title: 'Tonight’s joke', bg: SETS[k % SETS.length], cast: { [a]: [-70, 292], [c]: [430, 292], bone: 0 }, beats: [
      [a, 'Psst. I’ve got one for you.', { to: { [a]: [100, 292], [c]: [260, 292] }, do: { [a]: 'walk', [c]: 'walk' } }], [a, q, { do: { [a]: 'hop' } }], [c, 'Hmm… I give up. Tell me!', { do: { [c]: 'float' } }],
      [a, z, { on: ['bone'], put: { bone: [180, 250] }, do: { [a]: m[0], bone: 'pop' } }], [c, ['Ha! I’m telling that one at breakfast.', 'Oh no. That’s terrible. Tell me another!', 'Ha ha ha! I didn’t see that coming.', 'I’m laughing AND groaning.'][k % 4], { do: { [c]: m[1], [a]: 'laugh' } }]] };
  }
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const art = str => { const d = new DOMParser().parseFromString('<svg xmlns="' + NS + '">' + str + '</svg>', 'image/svg+xml'), g = document.createElementNS(NS, 'g'); [...d.documentElement.childNodes].forEach(n => g.appendChild(document.importNode(n, true))); return g; };
  function quilt(has, fresh) {   // the 12 patches she has, 4 by 3
    const s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', '0 0 248 188'); s.setAttribute('class', 'quilt'); s.setAttribute('role', 'img'); s.setAttribute('aria-label', has.length + ' of ' + STORY.length + ' patches');
    P.forEach(([c, e], i) => { const x = 4 + i % 4 * 60, y = 4 + (i / 4 | 0) * 60, on = has.includes(i); const g = art(`<g transform="translate(${x} ${y})"><rect width="60" height="60" rx="5" fill="#2B2350" stroke="#6B5FA0" stroke-width="1.5" stroke-dasharray="4 4"/>${on ? `<g class="${i === fresh ? 'sew' : ''}"><rect width="60" height="60" rx="5" fill="${c}"/><rect x="5" y="5" width="50" height="50" rx="3" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="6 4"/><text x="30" y="40" font-size="26" text-anchor="middle">${e}</text></g>` : `<text x="30" y="37" font-size="17" font-weight="700" text-anchor="middle" fill="#B9AEE3">${i + 1}</text>`}</g>`); s.appendChild(g); });
    return s;
  }
  function play(f, o) {   // o: kicker, has (chapters she had), onEnd (called once, when the last line has shown), buttons(box, close, again), onClose
    o = o || {}; if (!document.getElementById('film-css')) { const st = el('style', '', CSS); st.id = 'film-css'; document.head.appendChild(st); }
    const back = document.activeElement, box = el('div', 'film modal-overlay'); box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', f.title);
    let timer = 0, ended = false; const key = e => { if (e.key === 'Escape') close(); };
    const close = () => { clearTimeout(timer); document.removeEventListener('keydown', key); box.remove(); if (back && back.isConnected) back.focus(); if (o.onClose) o.onClose(); };
    document.addEventListener('keydown', key);
    const top = () => { const t = el('div', 'ft'), l = el('div'), x = el('button', 'x', '✕'); l.append(el('div', 'fk', o.kicker || 'Tonight’s cartoon'), el('div', 'fh', f.title)); x.setAttribute('aria-label', 'Close'); x.onclick = close; t.append(l, x); return t; };
    function run() {
      clearTimeout(timer); box.textContent = ''; const stage = el('button', 'stage'), svg = document.createElementNS(NS, 'svg'); stage.type = 'button'; stage.setAttribute('aria-label', 'Next line'); svg.setAttribute('viewBox', '0 0 360 320'); svg.setAttribute('aria-hidden', 'true'); svg.appendChild(art(BG[f.bg]));
      const A = {}, put = (a, p) => { a.x = p[0]; a.o.style.transform = `translate(${p[0]}px,${p[1]}px) scale(${p[2] || a.k || 1})`; a.k = p[2] || a.k; };
      Object.entries(f.cast).forEach(([id, p]) => { const o_ = document.createElementNS(NS, 'g'), i_ = document.createElementNS(NS, 'g'); o_.setAttribute('class', 'mv' + (p ? '' : ' off')); i_.setAttribute('class', 'in'); if (p || !/thread|boom/.test(id)) i_.appendChild(art(ART[id])); o_.appendChild(i_); svg.appendChild(o_); A[id] = { o: o_, i: i_, id }; put(A[id], p || [0, 0]); });
      const pg = el('div', 'pg'), dots = f.beats.map(() => pg.appendChild(el('i'))), say = el('div'); say.setAttribute('aria-live', 'polite'); stage.append(svg, say); const nx = el('button', 'fb g', 'Next ›'); box.append(top(), stage, pg, nx);
      let n = -1;
      const step = () => {
        clearTimeout(timer); if (++n >= f.beats.length) return end();
        const [who, words, d] = f.beats[n]; dots[n].className = 'on';
        Object.values(A).forEach(a => a.i.setAttribute('class', 'in'));
        Object.entries(d.put || {}).forEach(([id, p]) => { const a = A[id]; a.o.style.transition = 'none'; put(a, p); a.o.getBoundingClientRect(); a.o.style.transition = ''; });
        (d.off || []).forEach(id => A[id].o.classList.add('off')); (d.on || []).forEach(id => { const a = A[id]; if (/thread|boom/.test(id)) { a.i.textContent = ''; a.i.appendChild(art(ART[id])); } a.o.classList.remove('off'); });
        svg.getBoundingClientRect(); Object.entries(d.to || {}).forEach(([id, p]) => put(A[id], p)); Object.entries(d.do || {}).forEach(([id, m]) => A[id].i.setAttribute('class', 'in ' + m)); if (who) A[who].i.classList.add('talk');
        say.textContent = ''; const b = el('div', 'bub' + (who ? '' : ' cap'), words); if (who) { const t = el('i'); t.style.left = Math.max(8, Math.min(92, (A[who].x / 360 * 100 - 4) / .92)) + '%'; b.appendChild(t); } say.appendChild(b);
        timer = setTimeout(step, 1500 + words.split(' ').length * 370);
      };
      stage.onclick = step; nx.onclick = step; step(); nx.focus({ preventScroll: true });
    }
    function end() {
      if (!ended) { ended = true; if (o.onEnd) o.onEnd(); }
      if (f.n != null) { const has = [...new Set((o.has || []).concat(f.n))]; box.textContent = ''; const q = el('div'); q.append(quilt(has, f.n)); const nx = STORY[f.n + 1], c = el('div', '', has.length === STORY.length ? 'Your quilt is finished! 🎉' : 'Patch ' + (f.n + 1) + ' is sewn on. ' + has.length + ' of ' + STORY.length + '.'); c.style.cssText = 'text-align:center;font-weight:700;font-size:17px'; box.append(top(), q, c); if (nx) { const t = el('div', '', 'Next: ' + nx.title); t.style.cssText = 'text-align:center;color:#D5CDF2'; box.append(t); } }
      else { const nxb = box.querySelector('.fb.g'); if (nxb) nxb.remove(); }
      if (o.buttons) o.buttons(box, close, run); const ag = el('button', 'fb g', '↻ Play again'); ag.onclick = run; box.append(ag); if (!o.buttons) { const d = el('button', 'fb', 'Done'); d.onclick = close; box.append(d); }
      const first = box.querySelector('.fb'); if (first) first.focus({ preventScroll: true });
    }
    document.body.appendChild(box); run(); return close;
  }
  STORY.forEach((s, i) => { s.n = i; s.key = 'story_' + i; });
  return { STORY, JOKES, joke, play, quilt, P };
})();
