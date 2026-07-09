// Sample data for standalone/preview mode.
// In production, data comes dynamically from bridge.toolResult.
const SAMPLE_DATA = [
  { name: 'SportGuru Unirii', address: 'Bulevardul Unirii nr. 69, Bucuresti', phone: '0374 050 029', hours: 'Luni-Vineri: 10:00-20:00, Sambata: 10:00-17:00' },
  { name: 'SportGuru Pipera', address: 'Soseaua Pipera nr. 44, Bucuresti', phone: '0374 992 999', hours: 'Luni-Vineri: 10:00-19:00, Sambata: 10:00-17:00' },
  { name: 'SportGuru Plaza Romania', address: 'Bd. Timisoara 26, Plaza Romania, Bucuresti', phone: '0374 056 900', hours: 'Luni-Duminica: 10:00-22:00' },
  { name: 'SportGuru Baneasa', address: 'Sos. Bucuresti-Ploiesti 42D, Baneasa Shopping City, Bucuresti', phone: '0374 024 024', hours: 'Luni-Duminica: 10:00-22:00' },
  { name: 'SportGuru Cluj', address: 'Strada Ploiesti nr. 39-45, Cluj', phone: '0374 027 028', hours: 'Luni-Vineri: 10:00-19:00, Sambata: 09:00-16:00' },
  { name: 'SportGuru Brasov', address: 'Str. Zaharia Stancu 1, Street Coresi, Brasov', phone: '0374 800 300', hours: 'Luni-Vineri: 10:00-21:00, Sambata-Duminica: 10:00-20:00' },
  { name: 'SportGuru Timisoara', address: 'Pta Consiliul Europei 2, Iulius Mall, Timisoara', phone: '0374 670 000', hours: 'Luni-Duminica: 10:00-22:00' },
  { name: 'SportGuru Iasi', address: 'Palas Shopping Street, Strada Palat nr. 3C, Cladire E3, Iasi', phone: '0374 026 026', hours: 'Luni-Vineri: 10:00-20:00, Sambata: 10:00-18:00' },
];

// Brand palette from BuildWidgetRequest.
// getThemedCardBg() darkens palette[0] to luminance <= 0.12 so white text has WCAG AA contrast.
const PALETTE = ['#6100a2', '#3de525'];
// palette[1] (bright green) is used for accents/CTAs — it has strong contrast against the
// darkened palette[0] card background, whereas palette[0] on itself would wash out.
const ACCENT = PALETTE[1] || PALETTE[0] || '#2563eb';

function getThemedCardBg(palette) {
  if (!palette || !palette[0]) return null;
  let hex = palette[0].replace('#', '');
  if (hex.length === 3) hex = hex[0]+hex[0]+hex[1]+hex[1]+hex[2]+hex[2];
  if (hex.length !== 6) return null;
  let [r, g, b] = [parseInt(hex.slice(0,2),16), parseInt(hex.slice(2,4),16), parseInt(hex.slice(4,6),16)];
  if (isNaN(r) || isNaN(g) || isNaN(b)) return null;
  const lum = (c) => { const s=c/255; return s<=0.03928?s/12.92:Math.pow((s+0.055)/1.055,2.4); };
  const relLum = (r,g,b) => 0.2126*lum(r)+0.7152*lum(g)+0.0722*lum(b);
  if (relLum(r,g,b) <= 0.12) return { bg: `#${hex}`, fg: '#ffffff' };
  let lo=0, hi=1;
  for (let i=0; i<20; i++) { const m=(lo+hi)/2; if (relLum(Math.round(r*m),Math.round(g*m),Math.round(b*m)) > 0.12) hi=m; else lo=m; }
  const dr=Math.round(r*lo), dg=Math.round(g*lo), db=Math.round(b*lo);
  return { bg:`#${dr.toString(16).padStart(2,'0')}${dg.toString(16).padStart(2,'0')}${db.toString(16).padStart(2,'0')}`, fg:'#ffffff' };
}
const theme = getThemedCardBg(PALETTE);

function pinSvg(color) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('width', '16');
  svg.setAttribute('height', '16');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', color);
  svg.setAttribute('stroke-width', '2');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  const p1 = document.createElementNS(ns, 'path');
  p1.setAttribute('d', 'M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z');
  const c1 = document.createElementNS(ns, 'circle');
  c1.setAttribute('cx', '12'); c1.setAttribute('cy', '10'); c1.setAttribute('r', '3');
  svg.appendChild(p1); svg.appendChild(c1);
  return svg;
}

export default async function decorate(block, bridge) {
  let stores;

  if (bridge) {
    bridge.applyHostStyles();
    const isPreview = bridge.hostContext?.preview === true;
    if (isPreview) {
      stores = SAMPLE_DATA;
    } else {
      const _result = await bridge.toolResult;
      const structuredContent = _result?.structuredContent || _result;
      // structuredContent.stores — bare array outputSchema; key derived from actionName "find_store"
      stores = structuredContent?.stores || [];
    }
  } else {
    stores = SAMPLE_DATA;
  }

  block.textContent = '';
  render(block, stores, bridge);

  if (bridge) {
    bridge.reportSize(block.offsetWidth, block.offsetHeight);
    let resizeTimer;
    const ro = new ResizeObserver(() => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => bridge.reportSize(block.offsetWidth, block.offsetHeight), 150);
    });
    ro.observe(block);
  }
}

function render(block, stores, bridge) {
  if (!stores || stores.length === 0) {
    renderEmpty(block, bridge);
    return;
  }
  renderStores(block, stores, bridge);
}

function renderEmpty(block, bridge) {
  const card = document.createElement('div');
  card.className = 'find-store-empty';
  card.style.cssText = `background:${theme?.bg ?? '#1a3a5c'};color:${theme?.fg ?? '#fff'}`;

  const pinWrap = document.createElement('div');
  pinWrap.className = 'find-store-empty-pin';
  const pin = pinSvg(theme?.fg ?? '#fff');
  pin.setAttribute('width', '28');
  pin.setAttribute('height', '28');
  pinWrap.appendChild(pin);
  card.appendChild(pinWrap);

  const heading = document.createElement('h3');
  heading.className = 'find-store-empty-title';
  heading.textContent = 'Gaseste un magazin';
  card.appendChild(heading);

  const input = document.createElement('input');
  input.type = 'text';
  input.className = 'find-store-input';
  input.placeholder = 'Introdu orasul...';
  input.setAttribute('aria-label', 'Oras sau adresa');
  card.appendChild(input);

  const btn = document.createElement('button');
  btn.className = 'find-store-search-btn';
  btn.textContent = 'Cauta magazin';
  btn.style.cssText = `background:${ACCENT};color:#0a0a0a;`;
  const submit = () => {
    const q = input.value.trim();
    if (bridge) bridge.sendMessage(q ? `Gaseste magazine SportGuru in ${q}` : 'Gaseste magazine SportGuru');
  };
  btn.addEventListener('click', submit);
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter') submit(); });
  card.appendChild(btn);

  block.appendChild(card);
}

function renderStores(block, stores, bridge) {
  const list = document.createElement('div');
  list.className = 'find-store-list';

  stores.slice(0, 2).forEach((store) => {
    const card = document.createElement('div');
    card.className = 'find-store-card';
    card.style.cssText = `background:${theme?.bg ?? '#1a3a5c'};color:${theme?.fg ?? '#fff'}`;

    const header = document.createElement('div');
    header.className = 'find-store-card-header';

    const pinCircle = document.createElement('div');
    pinCircle.className = 'find-store-pin';
    pinCircle.appendChild(pinSvg(theme?.fg ?? '#fff'));
    header.appendChild(pinCircle);

    const name = document.createElement('h3');
    name.className = 'find-store-name';
    name.textContent = store.name || '';
    header.appendChild(name);
    card.appendChild(header);

    if (store.address) {
      const addr = document.createElement('p');
      addr.className = 'find-store-address';
      addr.textContent = store.address;
      card.appendChild(addr);
    }

    if (store.phone) {
      const phone = document.createElement('p');
      phone.className = 'find-store-phone';
      phone.textContent = store.phone;
      phone.style.color = ACCENT;
      card.appendChild(phone);
    }

    if (store.hours) {
      const hours = document.createElement('p');
      hours.className = 'find-store-hours';
      hours.textContent = store.hours;
      card.appendChild(hours);
    }

    list.appendChild(card);
  });

  block.appendChild(list);
}
