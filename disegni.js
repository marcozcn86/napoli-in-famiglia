/* disegni.js: illustrazioni e icone, tutte disegnate in SVG (nessuna immagine esterna). */
(function (root) {
"use strict";
let UID = 0;
const G = (id, stops, x2, y2) => '<linearGradient id="' + id + '" x1="0" y1="0" x2="' + (x2 == null ? 0 : x2) + '" y2="' + (y2 == null ? 1 : y2) + '">' + stops.map(s => '<stop offset="' + s[0] + '" stop-color="' + s[1] + '"/>').join("") + '</linearGradient>';
const RG = (id, stops, cx, cy, r) => '<radialGradient id="' + id + '" cx="' + (cx || .4) + '" cy="' + (cy || .35) + '" r="' + (r || .7) + '">' + stops.map(s => '<stop offset="' + s[0] + '" stop-color="' + s[1] + '"/>').join("") + '</radialGradient>';

/* Illustrazioni 100x100 */
const ILL = {
vesuvio: u => '<defs>' + G(u + "s", [[0, "#8FD3FF"], [1, "#E9F6FF"]]) + G(u + "v", [[0, "#7C6FB0"], [1, "#4A4A86"]]) + G(u + "m", [[0, "#2C9BEA"], [1, "#0F5EA8"]]) + '</defs>' +
 '<rect x="4" y="8" width="92" height="84" rx="20" fill="url(#' + u + 's)"/><circle cx="76" cy="28" r="10" fill="#FFD34D"/>' +
 '<path d="M4 66 26 40c3-4 7-4 10 0l5 6 7-9c3-4 8-4 11 0l37 37v6H4z" fill="url(#' + u + 'v)"/>' +
 '<path d="M26 40c3-4 7-4 10 0l3 4-8 3-7-4zM48 37c3-4 8-4 11 0l4 5-9 2-8-4z" fill="#fff" fill-opacity=".28"/>' +
 '<path d="M4 68h92v4a20 20 0 0 1-20 20H24A20 20 0 0 1 4 72z" fill="url(#' + u + 'm)"/>' +
 '<g stroke="#fff" stroke-opacity=".55" stroke-width="2" stroke-linecap="round"><path d="M16 76h14M40 82h18M66 75h14"/></g>' +
 '<path d="M52 70l10-14v14z" fill="#fff"/><path d="M48 71h18l-3 5H51z" fill="#C8372D"/>',
pizza: u => '<defs>' + RG(u + "c", [[0, "#FFD58A"], [.8, "#E9A04A"], [1, "#C3772E"]], .45, .4, .62) + RG(u + "t", [[0, "#FF6A4D"], [1, "#D8321F"]]) + '</defs>' +
 '<circle cx="50" cy="52" r="44" fill="url(#' + u + 'c)"/><circle cx="50" cy="52" r="35" fill="url(#' + u + 't)"/>' +
 '<g fill="#FFF4D2"><path d="M30 40c4-4 10-3 11 1s-4 7-8 6-6-3-3-7z"/><path d="M58 30c5-2 10 1 9 5s-6 5-9 3-4-6 0-8z"/><path d="M62 60c5-3 11 0 10 5s-7 6-10 3-4-6 0-8z"/><path d="M36 64c4-3 9-1 9 3s-5 6-8 4-4-5-1-7z"/><path d="M46 49c3-2 7-1 7 2s-4 4-6 3-3-3-1-5z"/></g>' +
 '<g fill="#2FA35F"><path d="M55 44c3-5 9-5 10-3-2 4-6 5-10 3z"/><path d="M38 47c-1-5 2-9 5-9 1 4-1 8-5 9z"/><path d="M57 59c4-3 9-1 9 1-3 3-7 3-9-1z"/><path d="M40 73c2-4 7-5 9-3-2 4-6 5-9 3z"/></g>' +
 '<g fill="#6B1F14" fill-opacity=".35"><circle cx="24" cy="30" r="2.5"/><circle cx="78" cy="36" r="2"/><circle cx="20" cy="62" r="2"/><circle cx="74" cy="78" r="2.5"/></g>',
pasta: u => '<defs>' + G(u + "p", [[0, "#FFFFFF"], [1, "#D9DEE5"]]) + RG(u + "s", [[0, "#FF7A5C"], [.6, "#E23B2A"], [1, "#B3241A"]]) + '</defs>' +
 '<ellipse cx="50" cy="62" rx="45" ry="29" fill="url(#' + u + 'p)"/><ellipse cx="50" cy="60" rx="33" ry="20" fill="#EEF1F5"/><ellipse cx="50" cy="55" rx="27" ry="15" fill="#F8CF58"/>' +
 '<g fill="none" stroke="#E9A92A" stroke-width="2.4" stroke-linecap="round"><ellipse cx="50" cy="55" rx="22" ry="11.5"/><ellipse cx="48" cy="53" rx="15" ry="8" transform="rotate(-12 48 53)"/><ellipse cx="53" cy="56" rx="18" ry="9" transform="rotate(14 53 56)"/></g>' +
 '<ellipse cx="51" cy="48" rx="12" ry="7.5" fill="url(#' + u + 's)"/><path d="M54 42c4-6 10-6 12-4-2 4-7 6-12 4z" fill="#3BB36D"/><path d="M54 42c-1-6-6-9-9-8 0 4 4 8 9 8z" fill="#2A9A55"/>',
sfogliatella: u => '<defs>' + G(u + "a", [[0, "#FFE2A6"], [.55, "#EFA94A"], [1, "#B9691F"]]) + '</defs>' +
 '<ellipse cx="50" cy="86" rx="36" ry="6" fill="#000" fill-opacity=".1"/>' +
 '<path d="M12 64C12 36 30 16 52 16c20 0 36 14 36 34 0 18-14 32-40 34-20 1-36-6-36-20z" fill="url(#' + u + 'a)"/>' +
 '<g fill="none" stroke="#9A5314" stroke-opacity=".55" stroke-width="2.2" stroke-linecap="round"><path d="M20 68C24 44 38 26 56 22"/><path d="M30 74C32 50 44 32 64 26"/><path d="M42 79C42 56 54 38 73 33"/><path d="M55 80C54 62 64 46 81 42"/><path d="M68 77C67 64 74 54 86 51"/></g>' +
 '<path d="M18 58C22 38 34 24 50 20" stroke="#fff" stroke-opacity=".55" stroke-width="3" fill="none" stroke-linecap="round"/>' +
 '<g fill="#fff" fill-opacity=".85"><circle cx="36" cy="40" r="1.6"/><circle cx="52" cy="34" r="1.4"/><circle cx="66" cy="44" r="1.5"/><circle cx="46" cy="56" r="1.4"/><circle cx="62" cy="60" r="1.6"/><circle cx="30" cy="58" r="1.3"/></g>',
corno: u => '<defs>' + G(u + "r", [[0, "#FF6B55"], [.5, "#D8321F"], [1, "#8F1A10"]], 1, 1) + G(u + "g", [[0, "#FFE38A"], [1, "#D99B17"]]) + '</defs>' +
 '<path d="M30 14c22 2 44 16 44 40 0 18-10 30-24 36-4 2-6-3-3-5 9-7 13-16 11-28-2-14-14-24-30-27-6-1-5-17 2-16z" fill="url(#' + u + 'r)"/>' +
 '<path d="M36 22c14 3 26 12 30 26" stroke="#fff" stroke-opacity=".5" stroke-width="3.5" fill="none" stroke-linecap="round"/>' +
 '<rect x="20" y="10" width="16" height="22" rx="6" fill="url(#' + u + 'g)" transform="rotate(-8 28 21)"/><circle cx="26" cy="9" r="5" fill="none" stroke="url(#' + u + 'g)" stroke-width="3"/>',
pulcinella: u => '<defs>' + G(u + "h", [[0, "#FFFFFF"], [1, "#DCE2EA"]]) + G(u + "m", [[0, "#3A3A44"], [1, "#121218"]]) + '</defs>' +
 '<path d="M30 52C26 30 40 8 62 6c-6 8-2 16 4 22 6 7 6 16 2 24z" fill="url(#' + u + 'h)"/>' +
 '<path d="M24 52h52c4 0 6 3 6 6v2H18v-2c0-3 2-6 6-6z" fill="#fff"/>' +
 '<path d="M22 62h56c2 14-6 22-16 24l-6-10c-2-3-10-3-12 0l-6 10c-10-2-18-10-16-24z" fill="url(#' + u + 'm)"/>' +
 '<path d="M50 66c6 4 9 12 6 20-2 5-10 5-12 0-3-8 0-16 6-20z" fill="#24242C"/><ellipse cx="35" cy="69" rx="6" ry="4" fill="#fff"/><ellipse cx="65" cy="69" rx="6" ry="4" fill="#fff"/>' +
 '<path d="M36 40c2-12 8-22 18-28" stroke="#C8CFDA" stroke-width="2.4" fill="none" stroke-linecap="round"/>',
funicolare: u => '<defs>' + G(u + "c", [[0, "#FFE07A"], [1, "#F2A516"]]) + G(u + "w", [[0, "#BFEAFF"], [1, "#5FB4EA"]]) + '</defs>' +
 '<path d="M2 92 98 44v10L2 100z" fill="#6A5F58"/><path d="M2 86 98 38" stroke="#3E3631" stroke-width="3"/>' +
 '<g transform="rotate(-26.5 50 56)"><rect x="18" y="30" width="64" height="36" rx="9" fill="url(#' + u + 'c)"/><rect x="18" y="30" width="64" height="9" rx="4.5" fill="#C8372D"/>' +
 '<g fill="url(#' + u + 'w)"><rect x="24" y="43" width="14" height="13" rx="3"/><rect x="43" y="43" width="14" height="13" rx="3"/><rect x="62" y="43" width="14" height="13" rx="3"/></g>' +
 '<circle cx="32" cy="68" r="5" fill="#2A2420"/><circle cx="68" cy="68" r="5" fill="#2A2420"/><path d="M22 34h40" stroke="#fff" stroke-opacity=".5" stroke-width="2.5" stroke-linecap="round"/></g>' +
 '<path d="M50 6v22" stroke="#3E3631" stroke-width="2.5"/>',
pallone: u => '<defs>' + RG(u + "b", [[0, "#FFFFFF"], [.7, "#E8EEF5"], [1, "#B9C6D6"]], .35, .3, .75) + '</defs>' +
 '<circle cx="50" cy="52" r="40" fill="url(#' + u + 'b)"/>' +
 '<path d="M50 34l15 11-6 18H41l-6-18z" fill="#1583D6"/>' +
 '<g fill="#1583D6"><path d="M50 12l12 6-12 9-12-9z"/><path d="M88 42l-1 14-11 4-6-15 9-8z"/><path d="M73 84l-13 5-8-9 7-10h12z"/><path d="M27 84l2-14h12l7 10-8 9z"/><path d="M12 42l9-5 9 8-6 15-11-4z"/></g>' +
 '<g stroke="#0F5EA8" stroke-width="1.8" fill="none"><path d="M50 27v7M65 45l5-2M59 63l3 7M41 63l-3 7M35 45l-5-2"/></g>' +
 '<ellipse cx="36" cy="30" rx="9" ry="5" fill="#fff" fill-opacity=".7" transform="rotate(-30 36 30)"/>',
colonne: u => '<defs>' + G(u + "m", [[0, "#FFFFFF"], [1, "#D5DCE6"]]) + G(u + "r", [[0, "#E2513F"], [1, "#A82015"]]) + '</defs>' +
 '<path d="M8 36 50 10l42 26z" fill="url(#' + u + 'r)"/><path d="M22 33 50 16l28 17z" fill="#fff" fill-opacity=".25"/>' +
 '<rect x="10" y="36" width="80" height="8" rx="2" fill="url(#' + u + 'm)"/>' +
 '<g fill="url(#' + u + 'm)"><rect x="16" y="46" width="11" height="34" rx="2"/><rect x="35" y="46" width="11" height="34" rx="2"/><rect x="54" y="46" width="11" height="34" rx="2"/><rect x="73" y="46" width="11" height="34" rx="2"/></g>' +
 '<g stroke="#B7C1CE" stroke-width="1.5"><path d="M19.5 48v30M23.5 48v30M38.5 48v30M42.5 48v30M57.5 48v30M61.5 48v30M76.5 48v30M80.5 48v30"/></g>' +
 '<rect x="6" y="80" width="88" height="6" rx="2" fill="url(#' + u + 'm)"/><rect x="2" y="86" width="96" height="7" rx="2" fill="#C9D1DC"/>',
cupola: u => '<defs>' + G(u + "d", [[0, "#6FD3C0"], [1, "#1F8F86"]]) + G(u + "w", [[0, "#FFF6E3"], [1, "#E2CBA0"]]) + '</defs>' +
 '<rect x="14" y="58" width="72" height="34" rx="4" fill="url(#' + u + 'w)"/><path d="M20 58a30 32 0 0 1 60 0z" fill="url(#' + u + 'd)"/>' +
 '<g stroke="#fff" stroke-opacity=".45" stroke-width="2" fill="none"><path d="M50 26v32M36 31c-5 7-7 16-7 27M64 31c5 7 7 16 7 27"/></g>' +
 '<rect x="44" y="14" width="12" height="14" rx="3" fill="url(#' + u + 'w)"/><path d="M50 2v12M45 7h10" stroke="#D99B17" stroke-width="3" stroke-linecap="round"/>' +
 '<path d="M42 92V74a8 8 0 0 1 16 0v18z" fill="#8E4A2A"/><g fill="#7FC5E8"><rect x="22" y="68" width="9" height="13" rx="4.5"/><rect x="69" y="68" width="9" height="13" rx="4.5"/></g>' +
 '<rect x="12" y="56" width="76" height="5" rx="2" fill="#C9AE7E"/>',
castello: u => '<defs>' + G(u + "s", [[0, "#F0D9A8"], [1, "#B98F4C"]]) + G(u + "t", [[0, "#E6CB93"], [1, "#9C7636"]]) + '</defs>' +
 '<rect x="26" y="44" width="48" height="48" fill="url(#' + u + 's)"/>' +
 '<g fill="url(#' + u + 't)"><path d="M8 30h6v-7h5v7h5v-7h5v7h5v62H8z"/><path d="M66 30h6v-7h5v7h5v-7h5v7h5v62H66z"/></g>' +
 '<path d="M26 44h6v-6h6v6h6v-6h12v6h6v-6h6v6h6" stroke="#9C7636" stroke-width="0" fill="url(#' + u + 's)"/><path d="M30 44v-7h6v7M44 44v-7h12v7M64 44v-7h6v7" fill="url(#' + u + 's)"/>' +
 '<path d="M41 92V70a9 9 0 0 1 18 0v22z" fill="#5E2C16"/><g fill="#5E3A1A" fill-opacity=".55"><rect x="17" y="46" width="6" height="11" rx="3"/><rect x="77" y="46" width="6" height="11" rx="3"/><rect x="17" y="68" width="6" height="11" rx="3"/><rect x="77" y="68" width="6" height="11" rx="3"/></g>' +
 '<path d="M12 34v52" stroke="#fff" stroke-opacity=".35" stroke-width="3" stroke-linecap="round"/><path d="M21 6v17" stroke="#6A5F58" stroke-width="2"/><path d="M21 6l14 5-14 5z" fill="#C8372D"/>',
pino: u => '<defs>' + G(u + "g", [[0, "#6FD08C"], [1, "#1F7F47"]]) + G(u + "t", [[0, "#A9713F"], [1, "#6B3F1D"]], 1, 0) + '</defs>' +
 '<ellipse cx="50" cy="90" rx="34" ry="6" fill="#000" fill-opacity=".1"/>' +
 '<path d="M46 90c2-20 0-36 4-54h6c-2 18 2 34 2 54z" fill="url(#' + u + 't)"/><path d="M52 58c6-8 14-12 22-14" stroke="#6B3F1D" stroke-width="4" fill="none" stroke-linecap="round"/>' +
 '<g fill="url(#' + u + 'g)"><ellipse cx="50" cy="30" rx="42" ry="17"/><ellipse cx="30" cy="22" rx="20" ry="12"/><ellipse cx="66" cy="20" rx="24" ry="13"/><ellipse cx="78" cy="42" rx="16" ry="8"/></g>' +
 '<path d="M16 26c8-8 24-12 40-10" stroke="#fff" stroke-opacity=".4" stroke-width="3" fill="none" stroke-linecap="round"/>',
vicolo: u => '<defs>' + G(u + "a", [[0, "#F6C667"], [1, "#D98A2B"]]) + G(u + "b", [[0, "#F08A6A"], [1, "#C8492D"]]) + '</defs>' +
 '<rect x="4" y="10" width="30" height="84" rx="4" fill="url(#' + u + 'a)"/><rect x="66" y="4" width="30" height="90" rx="4" fill="url(#' + u + 'b)"/>' +
 '<g fill="#3E6E9A"><rect x="11" y="22" width="9" height="13" rx="2"/><rect x="11" y="46" width="9" height="13" rx="2"/><rect x="11" y="70" width="9" height="13" rx="2"/><rect x="80" y="18" width="9" height="13" rx="2"/><rect x="80" y="44" width="9" height="13" rx="2"/><rect x="80" y="70" width="9" height="13" rx="2"/></g>' +
 '<path d="M34 30c10 7 22 7 32 0M34 56c10 7 22 7 32 0" stroke="#6A5F58" stroke-width="1.6" fill="none"/>' +
 '<path d="M39 34h8v12h-8z" fill="#fff"/><path d="M50 36l9-1 1 12-9 1z" fill="#1583D6"/><path d="M38 60l8 2-1 11h-7z" fill="#C8372D"/><path d="M50 63h10l-2 10h-6z" fill="#FFD34D"/><path d="M36 94h28l-6-14H42z" fill="#8A7F78" fill-opacity=".5"/>',
spray: u => '<defs>' + G(u + "c", [[0, "#49B2F5"], [1, "#0F5EA8"]], 1, 0) + '</defs>' +
 '<rect x="30" y="34" width="34" height="58" rx="8" fill="url(#' + u + 'c)"/><rect x="30" y="50" width="34" height="18" fill="#fff"/><path d="M36 59h22" stroke="#C8372D" stroke-width="5" stroke-linecap="round"/>' +
 '<path d="M34 34c0-8 6-12 13-12s13 4 13 12z" fill="#C9D2DA"/><rect x="41" y="12" width="12" height="11" rx="3" fill="#2A2420"/>' +
 '<path d="M36 40v46" stroke="#fff" stroke-opacity=".45" stroke-width="3.5" stroke-linecap="round"/>' +
 '<g fill="#F3B61F"><circle cx="70" cy="14" r="3.5"/><circle cx="80" cy="8" r="2.5"/><circle cx="82" cy="20" r="3"/><circle cx="92" cy="14" r="2"/><circle cx="90" cy="27" r="2.5"/><circle cx="74" cy="26" r="2"/></g>',
lanterna: u => '<defs>' + G(u + "r", [[0, "#5C5068"], [1, "#2B2433"]]) + RG(u + "l", [[0, "#FFF6C2"], [.5, "#FFD34D"], [1, "#F29A1B"]], .5, .5, .6) + '</defs>' +
 '<path d="M6 94V52a44 44 0 0 1 88 0v42z" fill="url(#' + u + 'r)"/><path d="M22 94V56a28 28 0 0 1 56 0v38z" fill="#14101A"/>' +
 '<g fill="#6E6280"><rect x="10" y="60" width="9" height="6" rx="1"/><rect x="82" y="72" width="8" height="6" rx="1"/><rect x="12" y="80" width="7" height="6" rx="1"/><rect x="81" y="54" width="9" height="6" rx="1"/></g>' +
 '<circle cx="50" cy="66" r="22" fill="url(#' + u + 'l)" fill-opacity=".35"/><path d="M50 40v10" stroke="#C9D2DA" stroke-width="2.5"/>' +
 '<rect x="41" y="50" width="18" height="26" rx="4" fill="url(#' + u + 'l)"/><rect x="39" y="48" width="22" height="5" rx="2" fill="#C9D2DA"/><rect x="39" y="75" width="22" height="5" rx="2" fill="#C9D2DA"/>' +
 '<path d="M30 94l6-10h28l6 10z" fill="#3B3145"/>',
metro: u => '<defs>' + G(u + "r", [[0, "#E2513F"], [1, "#A82015"]]) + G(u + "w", [[0, "#BFEAFF"], [1, "#5FB4EA"]]) + '</defs>' +
 '<rect x="16" y="12" width="68" height="68" rx="16" fill="url(#' + u + 'r)"/><rect x="24" y="22" width="52" height="24" rx="7" fill="url(#' + u + 'w)"/>' +
 '<path d="M30 26l14 16" stroke="#fff" stroke-opacity=".6" stroke-width="4" stroke-linecap="round"/><circle cx="33" cy="62" r="6" fill="#FFE38A"/><circle cx="67" cy="62" r="6" fill="#FFE38A"/>' +
 '<rect x="42" y="56" width="16" height="12" rx="3" fill="#7A1A10"/><path d="M28 80l-8 12M72 80l8 12M30 88h40" stroke="#6A5F58" stroke-width="4" stroke-linecap="round"/>' +
 '<path d="M22 20c6-4 14-6 24-6" stroke="#fff" stroke-opacity=".4" stroke-width="3" fill="none" stroke-linecap="round"/>',
barca: u => '<defs>' + G(u + "m", [[0, "#49B2F5"], [1, "#0F5EA8"]]) + G(u + "h", [[0, "#FFFFFF"], [1, "#DDE4EC"]]) + '</defs>' +
 '<circle cx="76" cy="22" r="11" fill="#FFD34D"/><path d="M48 14v46" stroke="#6B3F1D" stroke-width="3"/><path d="M51 16c16 8 24 22 24 40H51z" fill="url(#' + u + 'h)"/><path d="M45 24c-10 8-16 18-18 32h18z" fill="#F08A6A"/>' +
 '<path d="M12 62h76c-4 14-14 22-28 22H36c-12 0-20-8-24-22z" fill="#C8372D"/><path d="M12 62h76l-2 6H14z" fill="#fff"/>' +
 '<path d="M2 84c8-6 14 6 22 0s14 6 22 0 14 6 22 0 14 6 22 0 8 2 8 2v12H2z" fill="url(#' + u + 'm)"/>',
guglia: u => '<defs>' + G(u + "m", [[0, "#FFFFFF"], [1, "#CBD3DE"]], 1, 0) + G(u + "g", [[0, "#FFE38A"], [1, "#D99B17"]]) + '</defs>' +
 '<ellipse cx="50" cy="92" rx="34" ry="5" fill="#000" fill-opacity=".1"/><rect x="26" y="80" width="48" height="12" rx="3" fill="#B7C1CE"/><rect x="32" y="66" width="36" height="14" rx="2" fill="url(#' + u + 'm)"/>' +
 '<path d="M38 66 44 26h12l6 40z" fill="url(#' + u + 'm)"/><rect x="40" y="44" width="20" height="5" rx="2" fill="#B7C1CE"/><rect x="42" y="24" width="16" height="5" rx="2" fill="#B7C1CE"/>' +
 '<circle cx="50" cy="14" r="8" fill="url(#' + u + 'g)"/><path d="M50 2v5M42 8l3 3M58 8l-3 3" stroke="#D99B17" stroke-width="2" stroke-linecap="round"/>' +
 '<path d="M45 30l-3 34" stroke="#fff" stroke-width="2.5" stroke-opacity=".7" stroke-linecap="round"/>',
cuoppo: u => '<defs>' + G(u + "c", [[0, "#F4E2B8"], [1, "#CFA968"]], 1, 0) + RG(u + "f", [[0, "#FFD98A"], [1, "#D9862C"]]) + '</defs>' +
 '<g fill="url(#' + u + 'f)"><circle cx="34" cy="28" r="11"/><circle cx="54" cy="20" r="12"/><circle cx="70" cy="32" r="10"/><ellipse cx="46" cy="36" rx="13" ry="8" transform="rotate(-20 46 36)"/><ellipse cx="62" cy="40" rx="11" ry="7" transform="rotate(25 62 40)"/></g>' +
 '<g fill="#fff" fill-opacity=".5"><ellipse cx="30" cy="24" rx="4" ry="2.4"/><ellipse cx="50" cy="15" rx="4" ry="2.4"/><ellipse cx="67" cy="28" rx="3.5" ry="2"/></g>' +
 '<path d="M18 38h66L54 96c-1 2-4 2-5 0z" fill="url(#' + u + 'c)"/><path d="M18 38h66l-4 8H22z" fill="#B98B4E" fill-opacity=".45"/>' +
 '<g stroke="#C8372D" stroke-width="2.5" stroke-opacity=".8"><path d="M30 52l34 0M36 64h24M42 76h12"/></g>',
caffe: u => '<defs>' + G(u + "c", [[0, "#FFFFFF"], [1, "#DDE2E8"]]) + '</defs>' +
 '<ellipse cx="50" cy="82" rx="40" ry="10" fill="url(#' + u + 'c)"/><path d="M22 44h50v14a25 25 0 0 1-50 0z" fill="url(#' + u + 'c)"/><path d="M72 50h6a8 8 0 0 1 0 16h-8" fill="none" stroke="#DDE2E8" stroke-width="6"/>' +
 '<ellipse cx="47" cy="44" rx="25" ry="6" fill="#4A2412"/><ellipse cx="47" cy="44" rx="14" ry="3" fill="#C98A55"/>' +
 '<g fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-opacity=".9"><path d="M38 32c-4-5 4-8 0-14"/><path d="M52 32c-4-5 4-8 0-14"/></g><path d="M22 52h50" stroke="#1583D6" stroke-width="3"/>',
gelato: u => '<defs>' + G(u + "c", [[0, "#F8D08C"], [1, "#D08D3A"]], 1, 0) + RG(u + "p", [[0, "#FFD3E5"], [.6, "#FF86B6"], [1, "#E2558F"]]) + RG(u + "m", [[0, "#D4FBE8"], [.6, "#7FE0B5"], [1, "#38B582"]]) + '</defs>' +
 '<path d="M30 54h40L52 96a2.5 2.5 0 0 1-4 0z" fill="url(#' + u + 'c)"/><g stroke="#B87322" stroke-width="1.6" stroke-opacity=".7"><path d="M35 60l22 22M42 56l18 18M65 60 43 82M58 56 40 74"/></g>' +
 '<circle cx="39" cy="46" r="15" fill="url(#' + u + 'm)"/><circle cx="61" cy="46" r="15" fill="url(#' + u + 'p)"/><circle cx="50" cy="30" r="16" fill="#FFF3D6"/>' +
 '<g fill="#fff" fill-opacity=".6"><ellipse cx="44" cy="23" rx="5" ry="3"/><ellipse cx="33" cy="40" rx="4" ry="2.4"/></g>',
treno: u => '<defs>' + G(u + "t", [[0, "#3BB36D"], [1, "#1F7F47"]]) + G(u + "w", [[0, "#BFEAFF"], [1, "#5FB4EA"]]) + '</defs>' +
 '<path d="M10 34a14 14 0 0 1 14-14h40c14 0 26 14 28 30v22H10z" fill="url(#' + u + 't)"/><rect x="10" y="56" width="82" height="7" fill="#fff"/>' +
 '<g fill="url(#' + u + 'w)"><rect x="18" y="30" width="16" height="17" rx="4"/><rect x="40" y="30" width="16" height="17" rx="4"/><path d="M62 30h6c8 0 13 8 15 17H62z"/></g>' +
 '<circle cx="28" cy="78" r="7" fill="#2A2420"/><circle cx="72" cy="78" r="7" fill="#2A2420"/><path d="M2 88h96" stroke="#6A5F58" stroke-width="4" stroke-linecap="round"/>' +
 '<path d="M18 26c8-3 20-4 34-3" stroke="#fff" stroke-opacity=".45" stroke-width="3" fill="none" stroke-linecap="round"/>',
biglietto: u => '<defs>' + G(u + "a", [[0, "#FFE07A"], [1, "#F2A516"]]) + '</defs>' +
 '<g transform="rotate(-10 50 50)"><path d="M10 30h80v14a7 7 0 0 0 0 14v14H10V58a7 7 0 0 0 0-14z" fill="url(#' + u + 'a)"/><path d="M64 32v38" stroke="#fff" stroke-width="2.5" stroke-dasharray="4 4"/>' +
 '<g stroke="#7A4E00" stroke-width="4" stroke-linecap="round"><path d="M22 42h28M22 52h20M22 62h26"/></g><path d="M77 45l2.5 5 5.5.8-4 3.9 1 5.5-5-2.6-5 2.6 1-5.5-4-3.9 5.5-.8z" fill="#C8372D"/></g>',
scudo: u => '<defs>' + G(u + "s", [[0, "#49B2F5"], [1, "#0F5EA8"]]) + '</defs>' +
 '<path d="M50 8 86 20v28c0 22-14 36-36 44C28 84 14 70 14 48V20z" fill="url(#' + u + 's)"/><path d="M50 16 78 26v22c0 17-10 28-28 35z" fill="#fff" fill-opacity=".18"/>' +
 '<path d="M34 50l11 11 21-23" stroke="#fff" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
ombrello: u => '<defs>' + G(u + "o", [[0, "#F08A6A"], [1, "#C8372D"]]) + '</defs>' +
 '<path d="M6 52a44 40 0 0 1 88 0c-6-6-14-6-20 0-6-6-18-6-24 0-6-6-18-6-24 0-6-6-14-6-20 0z" fill="url(#' + u + 'o)"/><path d="M50 12v-6" stroke="#6A5F58" stroke-width="4" stroke-linecap="round"/>' +
 '<path d="M50 50v30a9 9 0 0 0 18 0" stroke="#6A5F58" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M20 38c6-12 16-18 30-20" stroke="#fff" stroke-opacity=".45" stroke-width="3.5" fill="none" stroke-linecap="round"/>' +
 '<g stroke="#49B2F5" stroke-width="3.5" stroke-linecap="round"><path d="M14 70l-3 8M30 74l-3 8M84 70l-3 8"/></g>',
libro: u => '<defs>' + G(u + "b", [[0, "#A77BF3"], [1, "#6B3FD0"]]) + '</defs>' +
 '<path d="M10 22c14-6 28-6 40 2 12-8 26-8 40-2v58c-14-6-28-6-40 2-12-8-26-8-40-2z" fill="url(#' + u + 'b)"/><path d="M16 28c11-4 22-3 32 3v44c-10-6-21-7-32-3zM84 28c-11-4-22-3-32 3v44c10-6 21-7 32-3z" fill="#fff"/>' +
 '<g stroke="#C9BFEA" stroke-width="2.5" stroke-linecap="round"><path d="M22 38c7-2 14-1 20 2M22 48c7-2 14-1 20 2M22 58c7-2 14-1 20 2M58 40c6-3 13-4 20-2M58 50c6-3 13-4 20-2"/></g><path d="M66 58l3 6 6 1-4.5 4 1 6-5.5-3-5.5 3 1-6-4.5-4 6-1z" fill="#F3B61F"/>',
mappa: u => '<defs>' + G(u + "m", [[0, "#FFFFFF"], [1, "#E3E9F0"]]) + G(u + "p", [[0, "#E2513F"], [1, "#A82015"]]) + '</defs>' +
 '<path d="M8 26l26-8 32 10 26-8v58l-26 8-32-10-26 8z" fill="url(#' + u + 'm)"/><path d="M34 18v58M66 28v58" stroke="#C7D0DB" stroke-width="2"/>' +
 '<path d="M14 62c10-8 18 4 28-4s14-14 22-8 14 0 22-8" stroke="#1583D6" stroke-width="3" fill="none" stroke-dasharray="1 7" stroke-linecap="round"/>' +
 '<path d="M56 8c-9 0-16 7-16 16 0 12 16 28 16 28s16-16 16-28c0-9-7-16-16-16z" fill="url(#' + u + 'p)"/><circle cx="56" cy="24" r="6" fill="#fff"/>',
borsa: u => '<defs>' + G(u + "b", [[0, "#FF9A76"], [1, "#D8432F"]]) + G(u + "s", [[0, "#FFF2A8"], [1, "#F3B61F"]]) + '</defs>' +
 '<path d="M36 36v-8a14 14 0 0 1 28 0v8" fill="none" stroke="#7A2418" stroke-width="5" stroke-linecap="round"/>' +
 '<path d="M19 34h62l6 50a8 8 0 0 1-8 9H21a8 8 0 0 1-8-9z" fill="url(#' + u + 'b)"/>' +
 '<path d="M19 34h62l1.6 13H17.4z" fill="#fff" fill-opacity=".22"/>' +
 '<circle cx="36" cy="45" r="3.6" fill="#7A2418"/><circle cx="64" cy="45" r="3.6" fill="#7A2418"/>' +
 '<path d="M50 54l4.4 9 9.9 1.4-7.2 7 1.7 9.8L50 76.6l-8.8 4.6 1.7-9.8-7.2-7 9.9-1.4z" fill="url(#' + u + 's)"/>',
stella: u => '<defs>' + G(u + "s", [[0, "#FFF2A8"], [1, "#F3B61F"]]) + G(u + "n", [[0, "#2B3A7A"], [1, "#141B42"]]) + '</defs>' +
 '<rect x="6" y="6" width="88" height="88" rx="22" fill="url(#' + u + 'n)"/><path d="M14 80 50 52l36 28v8H14z" fill="#8E4A2A"/><path d="M26 88V72l24-18 24 18v16z" fill="#F0D9A8"/><path d="M44 88V76a6 6 0 0 1 12 0v12z" fill="#5E2C16"/>' +
 '<path d="M66 12l3.5 8 8.5 1-6.5 5.8 2 8.4-7.5-4.6-7.5 4.6 2-8.4L54 21l8.5-1z" fill="url(#' + u + 's)"/><path d="M60 32 34 50" stroke="url(#' + u + 's)" stroke-width="3" stroke-linecap="round" stroke-opacity=".7"/>' +
 '<g fill="#fff" fill-opacity=".8"><circle cx="22" cy="22" r="1.6"/><circle cx="36" cy="14" r="1.2"/><circle cx="84" cy="44" r="1.4"/><circle cx="18" cy="44" r="1.2"/></g>'
};

/* Copertina: il golfo con il Vesuvio, 400x250 */
const golfo = () => { const u = "h" + (++UID); return '<svg class="golfo" viewBox="0 0 400 250" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>' +
 G(u + "s", [[0, "#1583D6"], [.55, "#6CC3F5"], [1, "#FFE3A3"]]) + G(u + "v", [[0, "#6F69B8"], [1, "#3E4190"]]) + G(u + "w", [[0, "#8F8AD0"], [1, "#5A5AA8"]]) + G(u + "m", [[0, "#1E8FE0"], [1, "#0B4A8A"]]) + G(u + "c", [[0, "#F6C667"], [1, "#D98A2B"]]) + '</defs>' +
 '<rect width="400" height="250" fill="url(#' + u + 's)"/><circle cx="318" cy="96" r="26" fill="#FFF1B8"/><circle cx="318" cy="96" r="42" fill="#FFF1B8" fill-opacity=".25"/>' +
 '<g fill="#fff" fill-opacity=".75"><ellipse cx="74" cy="112" rx="34" ry="8"/><ellipse cx="102" cy="106" rx="22" ry="7"/><ellipse cx="368" cy="142" rx="30" ry="6"/></g>' +
 '<path d="M0 178c40-6 86-30 126-66 8-7 18-8 26-1l12 11 16-17c9-9 21-9 30 0 44 42 110 66 190 74v20H0z" fill="url(#' + u + 'w)" fill-opacity=".55"/>' +
 '<path d="M40 182c44-8 78-34 110-70 7-8 17-9 25-1l13 12 14-16c8-9 20-10 29-1 40 40 86 66 169 78v14H40z" fill="url(#' + u + 'v)"/>' +
 '<path d="M150 112c7-8 17-9 25-1l9 8-17 6-20-9zM202 107c8-9 20-10 29-1l12 12-24 5-19-13z" fill="#fff" fill-opacity=".22"/>' +
 '<path d="M0 186h400v64H0z" fill="url(#' + u + 'm)"/>' +
 '<g fill="url(#' + u + 'c)"><path d="M0 170h26v-8h8v8h22v-12h10v12h18v22H0z"/><rect x="96" y="174" width="30" height="18"/></g>' +
 '<g fill="#C8372D"><rect x="20" y="158" width="3" height="10"/><path d="M23 158l10 3-10 3z"/></g><g fill="#7A4E1A" fill-opacity=".6"><rect x="8" y="176" width="5" height="7"/><rect x="36" y="176" width="5" height="7"/><rect x="70" y="174" width="5" height="7"/><rect x="104" y="180" width="5" height="6"/></g>' +
 '<g stroke="#fff" stroke-opacity=".45" stroke-width="2.5" stroke-linecap="round"><path d="M150 204h44M230 216h60M96 226h40M300 200h50M190 236h70"/></g>' +
 '<g transform="translate(250 176)"><path d="M0 14h40l-6 10H6z" fill="#fff"/><path d="M18 14V-12l18 26z" fill="#fff"/><path d="M15 14V-6L2 14z" fill="#F08A6A"/></g>' +
 '<g transform="translate(330 196) scale(.6)"><path d="M0 14h40l-6 10H6z" fill="#C8372D"/><path d="M18 14V-12l18 26z" fill="#fff"/></g></svg>'; };

/* Icone a tratto, 24x24 */
const P = {
pin: '<path d="M12 21s-7-6.1-7-11.5A7 7 0 0 1 19 9.5C19 14.9 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.2 2"/>',
walk: '<circle cx="13" cy="4.5" r="2"/><path d="M9 21l2.5-7L9 11.5l1.5-4.5 4 1.5 2 3.5h3M11.5 14l3 2.5V21"/>',
train: '<rect x="5" y="3.5" width="14" height="13" rx="3.5"/><path d="M5 11h14M9 20l-2 1.5M15 20l2 1.5M8.5 14h.1M15.5 14h.1"/>',
euro: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5a4.5 4.5 0 1 0 0 7M7.5 11h6M7.5 13.5h5"/>',
cal: '<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8"/><path d="M18.5 14.2A6 6 0 0 1 21.5 20"/>',
alert: '<path d="M12 3.8 21 19.5H3z"/><path d="M12 10v4M12 16.8v.2"/>',
check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
x: '<path d="M6 6l12 12M18 6 6 18"/>',
chev: '<path d="M9 5l7 7-7 7"/>',
up: '<path d="M6 15l6-6 6 6"/>', down: '<path d="M6 9l6 6 6-6"/>',
plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>',
trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
swap: '<path d="M4 8h13l-3.5-3.5M20 16H7l3.5 3.5"/>',
copy: '<rect x="8" y="8" width="12" height="12" rx="2.5"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
ext: '<path d="M14 5h5v5"/><path d="M19 5l-7.5 7.5"/><path d="M18 14.5V18a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 4 18V7a1.5 1.5 0 0 1 1.5-1.5H9"/>',
search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
roof: '<path d="M3.5 11 12 4l8.5 7"/><path d="M6 10v10h12V10"/>',
stairs: '<path d="M3 20h5v-4h4v-4h4V8h5"/>',
star: '<path d="M12 3.2l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17.2l-5.4 2.9 1-6.1L3.2 9.7l6.1-.9z"/>',
ticket: '<path d="M4 8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-2a2 2 0 0 0 0-4z"/><path d="M14 6v12" stroke-dasharray="2 2.5"/>',
sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>',
phone: '<path d="M5 4h3.5l2 5-2.4 1.6a11 11 0 0 0 5.3 5.3L15 13.5l5 2V19a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
magic: '<path d="M5 19 16 8M14 6l4 4"/><path d="M18.5 3.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7zM7 4l.5 1.5L9 6l-1.5.5L7 8l-.5-1.5L5 6l1.5-.5zM19 14l.5 1.5 1.5.5-1.5.5-.5 1.5-.5-1.5L17 16l1.5-.5z"/>',
home: '<path d="M4 11 12 4l8 7v8.5a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19.5z"/><path d="M9.5 20.5V14h5v6.5"/>',
info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
fork: '<path d="M7 3v7a2.5 2.5 0 0 0 5 0V3M9.5 3v18M17 3c-2 2-3 5-3 8h3zm0 8v10"/>'
};

root.Disegni = {
  ill: (k, cls) => { const u = "g" + (++UID); return '<svg viewBox="0 0 100 100" aria-hidden="true"' + (cls ? ' class="' + cls + '"' : "") + '>' + (ILL[k] || ILL.vesuvio)(u) + '</svg>'; },
  golfo,
  ic: (n, c) => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"' + (c ? ' class="' + c + '"' : "") + '>' + (P[n] || P.info) + '</svg>',
  has: k => !!ILL[k]
};
})(window);
