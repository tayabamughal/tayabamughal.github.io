// Turns the content into the finished page. Used by the build, by the admin preview and by the admin's Publish button,
// so all three always agree. Every text is escaped and every address is checked here.
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export const link = u => { u = String(u ?? '').trim(); return /^(https?:\/\/|mailto:|tel:|#)/i.test(u) ? u : /^[\w-]+(\.[\w-]+)+(\/|$)/.test(u) ? 'https://' + u : ''; };
const file = u => { u = String(u ?? '').trim(); return /^(media\/[\w.() -]+|blob:[^"'<>\s]+|https:\/\/[^"'<>\s]+)$/.test(u) ? u : ''; };
const hex = (c, d) => /^#[0-9a-f]{6}$/i.test(c) ? c : d, on = a => (a || []).filter(x => x && x.show !== false), num = (n, a, b) => Math.min(b, Math.max(a, Math.round(+n) || a));
const ext = 'target="_blank" rel="noopener"', btn = (l, u, q) => { const h = link(u); return l && h ? `<a class="btn${q ? ' q' : ''}" href="${esc(h)}"${h[0] === '#' ? '' : ' ' + ext}>${esc(l)}</a>` : ''; };

// what is really visible, in order: the page, the menu and the 3D all read this one list
export function plan(c) {
  const parts = [], custom = Object.fromEntries((c.sections || []).map(s => [s.id, s])), seen = new Set();
  const order = [...(c.order || []), 'work', 'demo', 'about', 'certs', ...Object.keys(custom)].filter(k => !seen.has(k) && seen.add(k));
  for (const k of order) {
    if (k === 'work') { if (c.work?.show !== false && on(c.work?.items).length) parts.push(['work', c.work]); if (c.services?.show !== false && on(c.services?.items).length) parts.push(['services', c.services]); }
    else if (k === 'certs') { if (c.certs?.show !== false && on(c.certs?.items).some(i => file(i.image))) parts.push(['certs', c.certs]); }
    else if (k === 'demo' || k === 'about') { if (c[k]?.show !== false) parts.push([k, c[k]]); }
    else if (custom[k] && custom[k].show !== false) parts.push([k, custom[k]]);
  }
  return parts;
}

const DRAW = {
  work: s => { const it = on(s.items); return `<section id="work" tabindex="-1" style="--n:${it.length}"><div class="pin">
${it.map(a => `<div class="glow" style="background:radial-gradient(60% 75% at 76% 50%,color-mix(in srgb,color-mix(in srgb,${hex(a.color, '#2f7dff')} 68%,#000) 58%,transparent),transparent 72%)"></div>`).join('')}
<video class="flatv" muted playsinline loop preload="none"></video>
<div class="list${it.length > 5 ? ' tight' : ''}"><h2>${esc(s.title)}</h2>
${it.map((a, i) => `<button class="app" aria-pressed="${!i}"><span class="n">${esc(a.name)} <small>${esc(a.sub)}</small></span><span class="d"><span><i>${esc(a.text)}</i>${a.tech ? `<em>${esc(a.tech)}</em>` : ''}</span></span></button>`).join('\n')}
${s.note ? `<p class="soon">${esc(s.note)}</p>` : ''}</div></div></section>`; },
  services: s => { const it = on(s.items); return `<section id="services" tabindex="-1" style="--n:${it.length}"><div class="pin"><div class="list${it.length > 5 ? ' tight' : ''}"><h2>${esc(s.title)}</h2>
<ul class="sv">${it.map((a, i) => `<li${i ? '' : ' class="on"'}><button>${esc(a.title)}</button><div class="d"><p><span>${esc(a.text)}</span></p></div></li>`).join('\n')}</ul></div></div></section>`; },
  demo: s => `<section id="demo" tabindex="-1"><div class="dg"><div><div class="dh"><h2 class="rv">${esc(s.title)}</h2><p>${esc(s.text)}</p></div><div id="say">${(s.examples || []).filter(Boolean).map(t => `<button>${esc(t)}</button>`).join('')}</div>
<form id="order"><label class="sr" for="words">Your order</label><input id="words" maxlength="90" autocomplete="off" placeholder="Teen beef burger bina cheese"><button>Order</button></form><small>${esc(s.small)}</small></div>
<div class="ear"><canvas id="orb" aria-hidden="true"></canvas><p id="heard"></p><p id="reply" aria-live="polite"></p></div>
<div class="slot"><div><div id="paper"><h3>Zaiqa</h3><p>Kitchen ticket</p><ul id="lines"></ul><div class="tt"><span>Total</span><span id="tot"></span></div></div></div></div></div></section>`,
  about: s => { const st = s.study || {}, v = s.stat || {}, n = num(st.total, 1, 16), d = num(st.done, 0, n), side = st.show !== false || v.show !== false, tools = (s.tools || []).filter(Boolean); return `<section id="about" tabindex="-1"><h2>${esc(s.title)}</h2><p id="lit">${esc(s.text)}</p>
<div class="ag"${side && tools.length ? '' : ' style="grid-template-columns:minmax(0,1fr)"'}>${tools.length ? `<div><canvas id="globe" aria-hidden="true"></canvas><ul id="tools" class="sr">${tools.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div>` : ''}
${side ? `<div>${st.show !== false ? `<div class="pl rv"><h3>${esc(st.title)}</h3><p>${esc(st.line)}</p><div class="sem" style="grid-template-columns:repeat(${n},1fr)" aria-hidden="true">${Array.from({ length: n }, (_, i) => `<i class="${i + 1 < d ? 'y' : i + 1 === d ? 'y now' : ''}"></i>`).join('')}</div><p>${d >= n ? 'Completed' : `Now in ${esc(st.unit || 'semester')} ${d} of ${n}`}</p></div>` : ''}
${v.show !== false ? `<div class="pl yt rv"><div id="subs">${esc(v.value)}</div><div><h3>${esc(v.title)}</h3><p>${esc(v.line)}</p></div></div>` : ''}</div>` : ''}</div></section>`; },
  certs: s => { const it = on(s.items).filter(i => file(i.image)), im = (i, a) => `<img src="${esc(file(i.image))}" alt="${esc(a)}" loading="lazy" decoding="async">`; return `<section id="certs" tabindex="-1"><h2 class="rv">${esc(s.title)}</h2>
<div id="stage" tabindex="0" role="group" aria-label="${esc(s.title)}, use the left and right arrow keys">${it.map(i => `<figure><div class="pq">${im(i, `${i.title}. ${i.line}`)}</div><div class="rf" aria-hidden="true">${im(i, '')}</div></figure>`).join('')}</div>
<div class="cb"><button id="prev" aria-label="Previous">&#8592;</button><div id="capt" aria-live="polite">${it.map((i, n) => `<div${n ? ' hidden' : ''}><b>${esc(i.title)}</b><p>${esc(i.line)}</p>${link(i.link) ? `<a href="${esc(link(i.link))}" ${ext}>Verify this certificate</a>` : ''}</div>`).join('')}</div><button id="next" aria-label="Next">&#8594;</button></div>
${s.more ? `<p class="more">${esc(s.more)}</p>` : ''}</section>`; },
};
const pic = (u, a) => file(u) ? `<img src="${esc(file(u))}" alt="${esc(a)}" loading="lazy" decoding="async">` : '';
const CUSTOM = {
  text: s => { const t = `<div><h2 class="rv">${esc(s.title)}</h2><p>${esc(s.text)}</p>${btn(s.button, s.url)}</div>`; return file(s.image) ? `<div class="xt">${t}${pic(s.image, s.title)}</div>` : t.replace('<p>', '<p class="lede">').replace(/^<div>|<\/div>$/g, ''); },
  cards: s => `<h2 class="rv">${esc(s.title)}</h2>${s.text ? `<p class="lede">${esc(s.text)}</p>` : ''}<div class="xc">${on(s.items).map(i => `<div class="pl rv">${pic(i.image, '')}<h3>${esc(i.title)}</h3><p>${esc(i.text)}</p>${link(i.url) ? `<a href="${esc(link(i.url))}" ${ext}>${esc(i.button || 'Open')}</a>` : ''}</div>`).join('')}</div>`,
  gallery: s => `<h2 class="rv">${esc(s.title)}</h2>${s.text ? `<p class="lede">${esc(s.text)}</p>` : ''}<div class="xg" tabindex="0" role="group" aria-label="${esc(s.title)}">${on(s.items).filter(i => file(i.image)).map(i => `<figure>${pic(i.image, i.title)}${i.title ? `<figcaption>${esc(i.title)}</figcaption>` : ''}</figure>`).join('')}</div>`,
  list: s => `<h2 class="rv">${esc(s.title)}</h2>${s.text ? `<p class="lede">${esc(s.text)}</p>` : ''}<ol class="xl">${on(s.items).map(i => `<li><time>${esc(i.date)}</time><div><b>${esc(i.title)}</b><span>${esc(i.text)}</span></div></li>`).join('')}</ol>`,
};

export function page(c, css, { base = '', preview = false } = {}) {
  const parts = plan(c), t = c.theme || {}, h = c.hero || {}, k = c.contact || {}, first = parts[0]?.[0], nav = [...parts.filter(([, s]) => s.nav).map(([id, s]) => [id, s.nav]), ['contact', k.nav || 'Contact']];
  const theme = `:root{--navy:${hex(t.base, '#030a18')};--blue:${hex(t.blue, '#2f7dff')};--sky:${hex(t.sky, '#8fc4ff')};--ember:${hex(t.ember, '#ff6a24')}}`, data = JSON.stringify(c).replace(/</g, '\\u003c').replace(/\u2028|\u2029/g, ' '), said = (h.voice?.words || []).map(w => w[1]).join(' ');
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8">${base ? `<base href="${esc(base)}">` : ''}<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>${esc(c.site.title)}</title>
<meta name="description" content="${esc(c.site.description)}"><meta property="og:title" content="${esc(c.site.title)}"><meta property="og:description" content="${esc(c.site.description)}"><meta property="og:type" content="website">${link(c.site.url) && !preview ? `<link rel="canonical" href="${esc(link(c.site.url))}"><meta property="og:image" content="${esc(link(c.site.url).replace(/\/$/, '') + '/media/share.jpg')}">` : ''}
<meta name="theme-color" content="${hex(t.base, '#030a18')}"><link rel="icon" href="favicon.svg"><link rel="preload" as="image" href="${esc(file(h.poster))}" fetchpriority="high"><link rel="preload" as="font" type="font/woff2" href="fonts/onest.woff2" crossorigin>
<link rel="modulepreload" href="js/main.js"><link rel="modulepreload" href="js/three.js"><style>${theme}
${css.replaceAll('@@fonts/', 'fonts/')}</style></head><body>
<script>(function(b,n){var c=navigator.connection||{};${preview ? 'window.__preview=1;' : ''}var no=${preview || !c.film?.on ? 1 : 0}||location.hash||matchMedia("(prefers-reduced-motion:reduce)").matches||c.saveData||/2g|3g/.test(c.effectiveType||"");if(!no){b.classList.add("film");setTimeout(function(){if(!b.classList.contains("ready")&&b.classList.contains("film")){window.__nofilm=1;b.classList.remove("film");b.classList.add("nofilm","done")}},5000)}else{b.classList.add("nofilm");setTimeout(function(){b.classList.add("done")},2600)}})(document.body)</script>
<div id="black" aria-hidden="true"></div><div id="wait" role="status">${esc(c.site.name)}<i></i></div><div class="fctl"><button id="loud">Play with sound</button><button id="skip">Skip</button></div>
<canvas id="gl" aria-hidden="true"></canvas>
<main>
<section class="hero" id="top"><header><b>${esc(c.site.name)}</b><nav>${nav.map(([id, l]) => `<a href="#${esc(id)}">${esc(l)}</a>`).join('')}</nav></header>
<video id="intro" style="background-image:url('${esc(file(h.poster))}')" poster="${esc(file(h.poster))}" data-src="${esc(file(h.video))}" data-small="${esc(file(h.videoSmall) || file(h.video))}" muted playsinline preload="none" aria-label="${esc(said ? 'Avatar says: ' + said : 'Avatar')}"></video>
<div class="t"><h1${Math.max(String(h.line1 || '').length, String(h.line2 || '').length) > 22 ? ' class="long"' : ''} aria-label="${esc(h.line1)} ${esc(h.line2)}"><span id="l1" aria-hidden="true">${esc(h.line1)}</span><span id="l2" class="r" aria-hidden="true">${esc(h.line2)}</span></h1>
<p class="late">${esc(h.text)}</p><div class="row late">${h.button && first ? `<a class="btn" href="#${esc(first)}">${esc(h.button)}</a>` : ''}${file(h.video) && h.voiceButton ? `<button class="btn q" id="hear" aria-pressed="false"><i aria-hidden="true"></i><span>${esc(h.voiceButton)}</span></button>` : ''}</div>
<p id="cap" class="late"></p></div><canvas id="ribbon" aria-hidden="true"></canvas></section>
${parts.map(([id, s]) => DRAW[id] ? DRAW[id](s) : `<section class="xs" id="${esc(id)}" tabindex="-1">${(CUSTOM[s.type] || CUSTOM.text)(s)}</section>`).join('\n')}
<section id="contact" tabindex="-1"><h2 class="rv">${esc(k.title)}</h2><p>${esc(k.text)}</p>
${k.showEmail !== false && k.email ? `<div class="mail"><a href="mailto:${esc(k.email)}">${esc(k.email)}</a><button id="copy">Copy email</button></div>` : ''}
<div class="row">${on(k.links).map((l, i) => btn(l.label, l.url, i)).join('')}</div>
<footer><span>${esc(c.site.name)}</span><span><button id="replay">Play the film again</button><a href="privacy.html">Privacy</a> <a href="#top">Back to top</a></span></footer></section>
</main>
<script type="application/json" id="content">${data}</script>
<script type="module" src="js/main.js"></script></body></html>
`;
}
