// Sample data for standalone/preview mode.
// In production, data comes dynamically from bridge.toolResult.
const SAMPLE_DATA = [
  { name: 'Pantofi alergare barbati Hoka Clifton PRO', description: "Men's road running shoe from Hoka's Clifton line.", image_url: 'https://media.sportguru.ro/media/catalog/product/1/1/1176510-vft_1_1.jpg?width=304&height=219&store=default&image-type=small_image', price: 'De la 885,00 Lei', category: 'Pantofi alergare' },
  { name: 'Pantofi alergare trail barbati NNormal Cadí FW 2026', description: "Men's trail running shoe built for accidental terrain.", image_url: 'https://media.sportguru.ro/media/catalog/product/n/s/ns4cd1m-0016_1.jpg?width=304&height=219&store=default&image-type=small_image', price: 'De la 795,00 Lei', category: 'Pantofi alergare' },
  { name: 'Pantofi alergare dama Adidas Adizero Evo SL FW 2026', description: "Women's lightweight road running shoe from Adidas Adizero.", image_url: 'https://media.sportguru.ro/media/catalog/product/k/i/ki4794_b2b012_plp_1_1.jpg?width=304&height=219&store=default&image-type=small_image', price: 'De la 750,00 Lei', category: 'Pantofi alergare' },
  { name: 'Ceas Garmin Forerunner 170 Music', description: 'GPS running smartwatch with onboard music storage.', image_url: 'https://media.sportguru.ro/media/catalog/product/0/1/010-03920-11_1__1.jpg?width=304&height=219&store=default&image-type=small_image', price: 'De la 1.789,00 Lei', category: 'Ceasuri sport' },
  { name: 'Ceas Huawei Watch Fit 5 Pro', description: 'Fitness smartwatch with GPS and activity tracking.', image_url: 'https://media.sportguru.ro/media/catalog/product/f/i/fit_5_pro_orange_1_1.jpg?width=304&height=219&store=default&image-type=small_image', price: 'De la 1.399,00 Lei', category: 'Ceasuri sport' },
  { name: 'Ceas Garmin Quatix 8 Pro AMOLED - 47 mm', description: 'Premium multisport GPS smartwatch with AMOLED display.', image_url: 'https://media.sportguru.ro/media/catalog/product/c/1/c18cd661-b6b1-4283-9792-5512d4e8b8b7_1_1.jpg?width=304&height=219&store=default&image-type=small_image', price: 'De la 5.899,00 Lei', category: 'Ceasuri sport' },
];

// Brand palette from BuildWidgetRequest.
const PALETTE = ['#6100a2', '#3de525'];

function getThemedCardBg(palette) {
  if (!palette || !palette[0]) return null;
  let hex = palette[0].replace('#', '');
  if (hex.length === 3) hex = hex[0] + hex[0] + hex[1] + hex[1] + hex[2] + hex[2];
  if (hex.length !== 6) return null;
  let [r, g, b] = [parseInt(hex.slice(0, 2), 16), parseInt(hex.slice(2, 4), 16), parseInt(hex.slice(4, 6), 16)];
  if (isNaN(r) || isNaN(g) || isNaN(b)) return null;
  const lum = (c) => { const s = c / 255; return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4); };
  const relLum = (rr, gg, bb) => 0.2126 * lum(rr) + 0.7152 * lum(gg) + 0.0722 * lum(bb);
  if (relLum(r, g, b) <= 0.12) return { bg: `#${hex}`, fg: '#ffffff' };
  let lo = 0; let hi = 1;
  for (let i = 0; i < 20; i += 1) { const m = (lo + hi) / 2; if (relLum(Math.round(r * m), Math.round(g * m), Math.round(b * m)) > 0.12) hi = m; else lo = m; }
  const dr = Math.round(r * lo); const dg = Math.round(g * lo); const db = Math.round(b * lo);
  return { bg: `#${dr.toString(16).padStart(2, '0')}${dg.toString(16).padStart(2, '0')}${db.toString(16).padStart(2, '0')}`, fg: '#ffffff' };
}
const theme = getThemedCardBg(PALETTE);

const CARD_COLORS = ['#378ef0', '#9256d9', '#0fb5ae', '#e68619', '#d83790', '#2dca72', '#4046ca', '#72b340'];

export default async function decorate(block, bridge) {
  let items;

  if (bridge) {
    bridge.applyHostStyles();
    const isPreview = bridge.hostContext?.preview === true;
    if (isPreview) {
      items = SAMPLE_DATA;
    } else {
      const _result = await bridge.toolResult;
      const structuredContent = _result?.structuredContent || _result;
      // structuredContent.products — derived from action name "search_products" (bare array outputSchema rule)
      items = structuredContent?.products || [];
    }
  } else {
    items = SAMPLE_DATA;
  }

  block.textContent = '';
  renderItems(block, items, bridge);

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

function renderItems(block, items, bridge) {
  const wrapper = document.createElement('div');
  wrapper.className = 'search-products-wrapper';

  const track = document.createElement('div');
  track.className = 'search-products-track';

  const list = (items || []).slice(0, 6);

  list.forEach((item, i) => {
    const card = document.createElement('div');
    card.className = 'search-products-card';

    const imageContainer = document.createElement('div');
    imageContainer.className = 'search-products-image';
    const fallbackColor = CARD_COLORS[i % CARD_COLORS.length];
    const colorDiv = () => {
      const d = document.createElement('div');
      d.style.cssText = `width:100%;height:100%;background-color:${fallbackColor};`;
      return d;
    };
    if (item.image_url) {
      const img = document.createElement('img');
      img.src = item.image_url;
      img.alt = item.name || '';
      img.style.cssText = 'width:100%;height:100%;object-fit:cover;display:block;';
      img.onerror = () => img.parentNode && img.parentNode.replaceChild(colorDiv(), img);
      imageContainer.appendChild(img);
    } else {
      imageContainer.appendChild(colorDiv());
    }
    card.appendChild(imageContainer);

    const info = document.createElement('div');
    info.className = 'search-products-info';
    info.style.cssText = `background:${theme?.bg ?? '#1a1a1a'};color:${theme?.fg ?? '#fff'};`;

    const title = document.createElement('h3');
    title.className = 'search-products-name';
    title.textContent = item.name || '';
    info.appendChild(title);

    const meta = document.createElement('div');
    meta.className = 'search-products-meta';

    const price = document.createElement('span');
    price.className = 'search-products-price';
    price.textContent = item.price || '';
    meta.appendChild(price);

    if (item.category) {
      const badge = document.createElement('span');
      badge.className = 'search-products-badge';
      badge.textContent = item.category;
      meta.appendChild(badge);
    }
    info.appendChild(meta);

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'search-products-cta';
    btn.textContent = 'Vezi detalii';
    if (bridge) {
      btn.addEventListener('click', () => {
        if (item.source_url) bridge.openLink(item.source_url);
        else bridge.sendMessage(`Tell me more about ${item.name}`);
      });
    }
    info.appendChild(btn);

    card.appendChild(info);
    track.appendChild(card);
  });

  wrapper.appendChild(track);

  const fade = document.createElement('div');
  fade.className = 'search-products-fade';
  fade.style.cssText = `position:absolute;top:0;right:0;height:100%;width:60px;background:linear-gradient(to right,transparent,${theme?.bg ?? '#1a1a1a'}cc);pointer-events:none;`;
  wrapper.appendChild(fade);

  const mkArrow = (dir) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = `search-products-arrow search-products-arrow-${dir}`;
    b.setAttribute('aria-label', dir === 'left' ? 'Scroll left' : 'Scroll right');
    b.textContent = dir === 'left' ? '◀' : '▶';
    const step = () => track.scrollBy({ left: dir === 'left' ? -236 : 236, behavior: 'smooth' });
    b.addEventListener('click', step);
    b.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); step(); }
    });
    return b;
  };
  const leftArrow = mkArrow('left');
  const rightArrow = mkArrow('right');
  wrapper.appendChild(leftArrow);
  wrapper.appendChild(rightArrow);

  const updateArrows = () => {
    const atStart = track.scrollLeft <= 2;
    const atEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 2;
    leftArrow.style.display = atStart ? 'none' : '';
    rightArrow.style.display = atEnd ? 'none' : '';
    fade.style.display = atEnd ? 'none' : '';
  };
  track.addEventListener('scroll', updateArrows);
  setTimeout(updateArrows, 0);

  block.appendChild(wrapper);
}
