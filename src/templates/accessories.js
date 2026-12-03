import { REWARD_COLORS } from './palette.js';

function crown(cx, top, scale = 1) {
  const y = top - 2 * scale;
  return `<g transform="translate(${cx} ${y}) scale(${scale})" class="crown">
    <path d="M -11 2 L -13 -9 L -5 -3 L 0 -12 L 5 -3 L 13 -9 L 11 2 Z"
      fill="url(#goldGrad)" stroke="#2A1504" stroke-width="1.2" stroke-linejoin="round"/>
    <circle cx="0" cy="-3" r="2" fill="#E83E35" stroke="#2A1504" stroke-width="0.6"/>
  </g>`;
}

function partyHat(cx, top, scale = 1) {
  return `<g transform="translate(${cx} ${top}) scale(${scale})" class="party-hat">
    <path d="M -9 2 L 0 -17 L 9 2 Z" fill="${REWARD_COLORS.partyPink}" stroke="#1E0B14" stroke-width="1.2" stroke-linejoin="round"/>
    <path d="M -6 -4 L 6 -4 L 4 -9 L -4 -9 Z" fill="${REWARD_COLORS.partyBlue}"/>
    <circle cx="0" cy="-18" r="2.6" fill="url(#goldGrad)"/>
  </g>`;
}

function nightCap(cx, top, scale = 1) {
  return `<g transform="translate(${cx} ${top}) scale(${scale})" class="night-cap">
    <path d="M -10 2 C -8 -10, 6 -16, 16 -14 C 12 -8, 10 -2, 10 2 Z"
      fill="${REWARD_COLORS.nightCap}" stroke="#191D3D" stroke-width="1.2" stroke-linejoin="round"/>
    <path d="M -11 2 Q 0 5 11 2" fill="none" stroke="#FFF0B8" stroke-width="2.5" stroke-linecap="round"/>
    <circle cx="16" cy="-14" r="2.6" fill="#FFF0B8"/>
  </g>`;
}

function glasses(eye) {
  const cx = eye.x + eye.w * 0.4;
  const cy = eye.y + eye.h * 0.4;
  return `<g class="glasses">
    <ellipse cx="${cx}" cy="${cy}" rx="7.5" ry="5" fill="#8DE8FF" fill-opacity="0.16" stroke="${REWARD_COLORS.glasses}" stroke-width="1.6"/>
    <path d="M ${cx + 7.5} ${cy} Q ${cx + 12} ${cy - 1} ${cx + 16} ${cy + 1}" fill="none" stroke="${REWARD_COLORS.glasses}" stroke-width="1.4"/>
  </g>`;
}

function sunglasses(eye) {
  const x = eye.x - 3;
  const y = eye.y - 2;
  return `<g class="sunglasses">
    <path d="M ${x} ${y} C ${x + 5} ${y - 2}, ${x + 12} ${y - 1}, ${x + 15} ${y + 2} C ${x + 13} ${y + 6}, ${x + 3} ${y + 6}, ${x} ${y + 2} Z"
      fill="#0D131F" stroke="#F5B841" stroke-width="0.9"/>
    <path d="M ${x + 3} ${y + 1} L ${x + 8} ${y + 1}" stroke="#8DE8FF" stroke-width="1.1" opacity="0.7" stroke-linecap="round"/>
  </g>`;
}

function scarf(neck) {
  const x = neck.x - 1;
  const y = neck.y + 6;
  const w = neck.w + 2;
  return `<g class="scarf">
    <path d="M ${x} ${y} Q ${x + w / 2} ${y + 4} ${x + w} ${y} L ${x + w} ${y + 4.5} Q ${x + w / 2} ${y + 8.5} ${x} ${y + 4.5} Z"
      fill="${REWARD_COLORS.scarf}" stroke="#4A0E12" stroke-width="1"/>
    <path d="M ${x + 1} ${y + 3} C ${x - 6} ${y + 7}, ${x - 9} ${y + 13}, ${x - 5} ${y + 16} C ${x - 1} ${y + 13}, ${x + 3} ${y + 8}, ${x + 5} ${y + 4} Z"
      fill="${REWARD_COLORS.scarfShade}" stroke="#4A0E12" stroke-width="0.9"/>
  </g>`;
}

function eggScarf() {
  return `<g class="scarf egg-scarf">
    <path d="M -16 -17 Q 0 -13 16 -17 L 15 -13 Q 0 -9 -15 -13 Z" fill="${REWARD_COLORS.scarf}" stroke="#4A0E12" stroke-width="1"/>
    <path d="M -14 -14 C -20 -10, -22 -4, -18 -1 C -14 -3, -12 -8, -11 -13 Z" fill="${REWARD_COLORS.scarfShade}" stroke="#4A0E12" stroke-width="0.9"/>
  </g>`;
}

function rustArmor(geo) {
  const x = geo.belly.x;
  const y = geo.belly.y + 4;
  const w = geo.belly.w;
  return `<g class="rust-armor">
    <path d="M ${x} ${y} Q ${x + w / 2} ${y - 3} ${x + w} ${y} L ${x + w - 2} ${y + 12} Q ${x + w / 2} ${y + 15} ${x + 2} ${y + 12} Z"
      fill="#C96A2D" stroke="#4D230B" stroke-width="1.2"/>
    <path d="M ${x + 2} ${y + 3} Q ${x + w / 2} ${y + 1} ${x + w - 2} ${y + 3}" fill="none" stroke="#F0A55E" stroke-width="1.3"/>
  </g>`;
}

function javascriptScales(geo) {
  return `<g class="js-scales">
    <path d="M -14 ${geo.bodyTop + 8} Q -10 ${geo.bodyTop + 5} -8 ${geo.bodyTop + 9} M -16 ${geo.bodyTop + 16} Q -12 ${geo.bodyTop + 13} -10 ${geo.bodyTop + 17}"
      fill="none" stroke="#F7DF4F" stroke-width="1.8" stroke-linecap="round"/>
  </g>`;
}

function flag(paw) {
  return `<g transform="translate(${paw.x + 2} ${paw.y})">
    <path d="M 0 0 L 0 -28" stroke="#D9E2EC" stroke-width="2" stroke-linecap="round"/>
    <g class="flag-wave">
      <path d="M 1 -28 C 8 -30, 14 -26, 22 -27 L 18 -22 L 22 -17 C 14 -18, 8 -15, 1 -17 Z" fill="${REWARD_COLORS.scarf}" stroke="#4A0E12" stroke-width="0.8"/>
    </g>
  </g>`;
}

function coin(paw) {
  return `<g transform="translate(${paw.x + 6} ${paw.y - 16})" class="coin">
    <circle cx="0" cy="0" r="7" fill="url(#goldGrad)" stroke="#5E3A08" stroke-width="1.1"/>
    <circle cx="0" cy="0" r="4.5" fill="none" stroke="#FFF2A8" stroke-width="0.9"/>
  </g>`;
}

function coffee(paw) {
  return `<g transform="translate(${paw.x + 4} ${paw.y - 10})" class="coffee">
    <path d="M -5 -4 L 5 -4 L 4 5 Q 0 7 -4 5 Z" fill="${REWARD_COLORS.coffee}" stroke="#4A321F" stroke-width="1"/>
    <path d="M 5 -2 C 9 -2, 9 3, 5 3" fill="none" stroke="#D7C3A4" stroke-width="1.4"/>
    <path d="M -2 -7 Q 0 -11 -1 -14 M 2 -7 Q 4 -11 3 -14" fill="none" stroke="#DDEBFF" stroke-width="1.2" opacity="0.6" class="steam" stroke-linecap="round"/>
  </g>`;
}

function vectorGem(cx, cy, r, color) {
  return `<g class="gem-float" filter="url(#softGlow)">
    <path d="M ${cx} ${cy - r} L ${cx + r * 0.75} ${cy} L ${cx} ${cy + r} L ${cx - r * 0.75} ${cy} Z"
      fill="${color}" stroke="#140608" stroke-width="1"/>
    <path d="M ${cx} ${cy - r} L ${cx + r * 0.35} ${cy} L ${cx} ${cy + r * 0.4} L ${cx - r * 0.35} ${cy} Z"
      fill="#FFFFFF" opacity="0.35"/>
  </g>`;
}

function headwear(ctx, egg = false) {
  const { geo, pet } = ctx;
  const cx = egg ? 0 : geo.headCenterX;
  const top = egg ? -42 : geo.headTop;
  const scale = egg ? 0.75 : pet.growth.id === 'hatchling' ? 0.75 : 1;
  let out = '';
  if (pet.accessories.crown) out += crown(cx, top, scale);
  if (pet.accessories.partyHat) out += partyHat(cx - 2, top - (pet.accessories.crown ? 5 : 0), scale);
  else if (pet.accessories.nightCap) out += nightCap(cx + 2, top - (pet.accessories.crown ? 3 : 0), scale);
  return out;
}

function faceWear(ctx, egg = false) {
  const { geo, pet } = ctx;
  if (egg) {
    if (pet.accessories.glasses) return glasses({ x: -6, y: -28, w: 12, h: 8 });
    if (pet.accessories.sunglasses) return sunglasses({ x: -6, y: -28, w: 12, h: 8 });
    return '';
  }
  if (pet.accessories.glasses) return glasses(geo.eye);
  if (pet.accessories.sunglasses) return sunglasses(geo.eye);
  return '';
}

function hearts(ctx, egg = false) {
  if (!ctx.pet.accessories.heartEyes) return '';
  const cx = egg ? 0 : (ctx.geo.headCenterX || 0);
  const top = egg ? -48 : (ctx.geo.headTop || -70);
  return `<g class="heart-float" style="animation-delay:-.3s">
    <path d="M ${cx - 22} ${top - 8} C ${cx - 26} ${top - 13}, ${cx - 32} ${top - 8}, ${cx - 22} ${top - 1} C ${cx - 12} ${top - 8}, ${cx - 18} ${top - 13}, ${cx - 22} ${top - 8} Z" fill="#EF5D7A"/>
  </g>`;
}

export function drawAccessories(ctx, layer) {
  const { pet, geo } = ctx;
  const stage = pet.growth.id;
  const companion = pet.accessories.companion;

  if (layer === 'body') {
    let out = '';
    if (companion === 'rust') out += rustArmor(geo);
    if (companion === 'javascript') out += javascriptScales(geo);
    return out;
  }
  if (layer === 'neck') return pet.accessories.scarf ? scarf(geo.neck) : '';
  if (layer === 'head') return `${headwear(ctx)}${faceWear(ctx)}`;
  if (layer === 'held') {
    let out = '';
    if (pet.accessories.flag) out += flag(geo.paw);
    if (pet.accessories.coin) out += coin(geo.paw);
    if (pet.accessories.coffee) out += coffee(geo.paw);
    return out;
  }
  if (layer === 'egg-body') return pet.accessories.scarf ? eggScarf() : '';
  if (layer === 'egg-overlay') {
    let out = `${headwear(ctx, true)}${faceWear(ctx, true)}`;
    if (pet.accessories.flag) out += flag({ x: 16, y: -4 });
    if (pet.accessories.coin) out += coin({ x: 16, y: -4 });
    if (pet.accessories.coffee) out += coffee({ x: 16, y: -4 });
    return out;
  }
  if (layer === 'floating') return hearts(ctx, stage === 'egg');
  return '';
}

export function drawCompanion(ctx) {
  const companion = ctx.pet.accessories.companion;
  const color = ctx.languageColor || '#F5B841';
  const x = -46;
  const y = -2;

  if (companion === 'python') {
    return `<g transform="translate(${x} ${y})" class="companion companion-python">
      <path d="M -8 2 C -12 -6, -4 -12, 2 -8 C 8 -4, 12 2, 18 -2" fill="none" stroke="#3572A5" stroke-width="5" stroke-linecap="round"/>
      <path d="M -6 -2 C -2 -6, 4 -4, 10 -1" fill="none" stroke="#FFD343" stroke-width="3.5" stroke-linecap="round"/>
      <circle cx="18" cy="-2" r="2.6" fill="#3572A5"/><circle cx="19" cy="-3" r="0.8" fill="#FFF"/>
    </g>`;
  }
  if (companion === 'rust') {
    return `<g transform="translate(${x} ${y - 8})" class="companion companion-rust">
      <circle cx="0" cy="0" r="8" fill="#DEA584" stroke="#4D230B" stroke-width="1.2"/>
      <circle cx="0" cy="0" r="3" fill="#2A1008"/>
    </g>`;
  }
  if (companion === 'blade') {
    return `<g transform="translate(${x} ${y})" class="companion companion-blade">
      <path d="M 0 -20 L 3 -4 L -3 -4 Z" fill="#D9E2EC" stroke="#140608" stroke-width="1"/>
      <path d="M -6 -4 L 6 -4" stroke="url(#goldGrad)" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M 0 -4 L 0 2" stroke="#5A3722" stroke-width="2.5"/>
    </g>`;
  }
  if (companion === 'terminal') {
    return `<g transform="translate(${x - 8} ${y - 12})" class="companion companion-terminal">
      <path d="M 0 0 L 18 0 L 18 12 L 0 12 Z" fill="#101D2E" stroke="#3B5373" stroke-width="1.2"/>
      <path d="M 3 4 L 6 6 L 3 8 M 8 8 L 13 8" fill="none" stroke="#79E0C0" stroke-width="1.3" stroke-linecap="round"/>
    </g>`;
  }
  return `<g transform="translate(${x} ${y - 6})" class="companion language-gem">${vectorGem(0, -10, 7, color)}</g>`;
}
