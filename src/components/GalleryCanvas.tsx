import { useEffect, useMemo, useRef } from 'react';
import {
  MAP_COLS,
  MAP_ROWS,
  PLAYER_SPAWN,
  TILE_SIZE,
  WORLD_HEIGHT,
  WORLD_WIDTH,
  buildCollisionBoxes,
  buildGalleryProps,
  detectZoneAt,
  getBoothCenter,
  type AvatarId,
  type Direction,
  type ExhibitionBooth,
  type GallerySettings,
  type PropItem,
  type RectBox,
  type ZoneDefinition,
} from '../data/galleryData';
import { soundFx } from '../utils/soundFx';

export interface VirtualInputState {
  up: boolean;
  down: boolean;
  left: boolean;
  right: boolean;
}

export interface TeleportCommand {
  x: number;
  y: number;
  nonce: number;
}

export interface TourGuideTarget {
  x: number;
  y: number;
  color: string;
}

interface GalleryCanvasProps {
  booths: ExhibitionBooth[];
  settings: GallerySettings;
  playerName: string;
  avatarId: AvatarId;
  paused: boolean;
  visitedBoothIds: Set<string>;
  virtualInputRef: React.MutableRefObject<VirtualInputState>;
  teleportCommand: TeleportCommand | null;
  tourGuideTarget?: TourGuideTarget | null;
  onNearbyBoothChange: (booth: ExhibitionBooth | null) => void;
  onZoneChange: (zone: ZoneDefinition) => void;
  onOpenBooth: (booth: ExhibitionBooth) => void;
  onTalkToGuide?: () => void;
  onPlayerMove: (pos: { x: number; y: number }) => void;
}

const WALK_SPEED = 240;
const SPRINT_SPEED = 320;
const PLAYER_HITBOX_HALF_W = 12;
const PLAYER_HITBOX_HALF_H = 10;
const INTERACTION_RADIUS = 114;
const GUIDE_NPC_POS = { x: 19.2 * TILE_SIZE, y: 15.8 * TILE_SIZE };
const GUIDE_TALK_RADIUS = 96;

interface AmbientParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  phase: number;
  color: string;
}

function createAmbientParticles(): AmbientParticle[] {
  const list: AmbientParticle[] = [];
  const zones = [
    { x1: 2, y1: 3, x2: 19, y2: 13, color: '#38BDF8', count: 16 },
    { x1: 23, y1: 3, x2: 40, y2: 13, color: '#FDE047', count: 18 },
    { x1: 2, y1: 15, x2: 19, y2: 26, color: '#EAB949', count: 16 },
    { x1: 23, y1: 15, x2: 40, y2: 26, color: '#C4B5FD', count: 18 },
    { x1: 16, y1: 10, x2: 26, y2: 19, color: '#F7D774', count: 12 },
  ];
  for (const z of zones) {
    for (let i = 0; i < z.count; i++) {
      list.push({
        x: (z.x1 + Math.random() * (z.x2 - z.x1)) * TILE_SIZE,
        y: (z.y1 + Math.random() * (z.y2 - z.y1)) * TILE_SIZE,
        vx: (Math.random() - 0.5) * 12,
        vy: -4 - Math.random() * 10,
        size: 1.5 + Math.random() * 2.2,
        phase: Math.random() * Math.PI * 2,
        color: z.color,
      });
    }
  }
  return list;
}

function rectsOverlap(a: RectBox, b: RectBox): boolean {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function drawMultiZoneWorldFloor(
  ctx: CanvasRenderingContext2D,
  time: number,
  exhibitionTitle: string
) {
  // 1. Render distinct themed flooring for each of the 4 wings + Central Atrium
  for (let row = 0; row < MAP_ROWS; row++) {
    for (let col = 0; col < MAP_COLS; col++) {
      const tx = col * TILE_SIZE;
      const ty = row * TILE_SIZE;
      const isAlt = (row + col) % 2 === 0;

      const isAtrium = col >= 16 && col <= 25 && row >= 10 && row <= 18;
      if (isAtrium) {
        // Polished obsidian & slate marble checkerboard
        ctx.fillStyle = isAlt ? '#171B2B' : '#131726';
        ctx.fillRect(tx, ty, TILE_SIZE, TILE_SIZE);
        ctx.strokeStyle = 'rgba(234, 185, 73, 0.08)';
        ctx.strokeRect(tx + 0.5, ty + 0.5, TILE_SIZE - 1, TILE_SIZE - 1);
      } else if (col < 21 && row < 14) {
        // Zone 1 (NW): Cyber & Code Observatory — dark tech slate + subtle circuit grid
        ctx.fillStyle = isAlt ? '#0E1729' : '#0B1322';
        ctx.fillRect(tx, ty, TILE_SIZE, TILE_SIZE);
        ctx.fillStyle = 'rgba(56, 189, 248, 0.045)';
        ctx.fillRect(tx, ty, TILE_SIZE, 1);
        ctx.fillRect(tx, ty, 1, TILE_SIZE);
        if (col % 3 === 0 && row % 3 === 0) {
          ctx.fillStyle = 'rgba(56, 189, 248, 0.16)';
          ctx.fillRect(tx + 22, ty + 22, 4, 4);
        }
      } else if (col >= 21 && row < 14) {
        // Zone 2 (NE): Botanical Eco Conservatory — sunlit limestone & lush mossy border
        const isGardenEdge = col >= 39 || row <= 2 || col === 22;
        if (isGardenEdge) {
          ctx.fillStyle = isAlt ? '#133126' : '#102920';
          ctx.fillRect(tx, ty, TILE_SIZE, TILE_SIZE);
        } else {
          ctx.fillStyle = isAlt ? '#1D2824' : '#19231F';
          ctx.fillRect(tx, ty, TILE_SIZE, TILE_SIZE);
          ctx.strokeStyle = 'rgba(52, 211, 153, 0.07)';
          ctx.strokeRect(tx + 0.5, ty + 0.5, TILE_SIZE - 1, TILE_SIZE - 1);
        }
      } else if (col < 21 && row >= 14) {
        // Zone 3 (SW): Royal Art & Heritage Salon — warm parquet walnut wood
        ctx.fillStyle = isAlt ? '#2B1E19' : '#261A16';
        ctx.fillRect(tx, ty, TILE_SIZE, TILE_SIZE);
        ctx.fillStyle = 'rgba(255, 224, 178, 0.035)';
        ctx.fillRect(tx, ty + 16, TILE_SIZE, 1);
        ctx.fillRect(tx, ty + 32, TILE_SIZE, 1);
      } else {
        // Zone 4 (SE): Cosmic Sound & Media Lounge — deep starry nebula indigo
        ctx.fillStyle = isAlt ? '#141129' : '#110E24';
        ctx.fillRect(tx, ty, TILE_SIZE, TILE_SIZE);
        if ((col * 17 + row * 31) % 7 === 0) {
          const twinkle = 0.25 + Math.sin(time * 0.003 + col + row) * 0.2;
          ctx.fillStyle = `rgba(196, 181, 253, ${twinkle})`;
          ctx.fillRect(tx + ((col * 13) % 36) + 6, ty + ((row * 19) % 36) + 6, 2.5, 2.5);
        }
      }
    }
  }

  // 2. Botanical Conservatory Soft Glass Skylight Sunbeams (NE)
  ctx.save();
  for (let i = 0; i < 3; i++) {
    const bx = (26 + i * 5) * TILE_SIZE;
    const beamGrad = ctx.createLinearGradient(bx, TILE_SIZE * 2, bx + 120, TILE_SIZE * 11);
    beamGrad.addColorStop(0, 'rgba(253, 224, 71, 0.09)');
    beamGrad.addColorStop(1, 'rgba(52, 211, 153, 0)');
    ctx.fillStyle = beamGrad;
    ctx.beginPath();
    ctx.moveTo(bx, TILE_SIZE * 2);
    ctx.lineTo(bx + 76, TILE_SIZE * 2);
    ctx.lineTo(bx + 170, TILE_SIZE * 11);
    ctx.lineTo(bx + 94, TILE_SIZE * 11);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // 3. Chic Carpet Runners & Illuminated Walkways connecting all 4 zones to the Central Atrium
  const drawLuxuryRunner = (
    x: number,
    y: number,
    w: number,
    h: number,
    fill: string,
    inner: string,
    trim: string
  ) => {
    ctx.fillStyle = fill;
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = inner;
    ctx.fillRect(x + 5, y + 5, w - 10, h - 10);
    ctx.strokeStyle = trim;
    ctx.lineWidth = 1.8;
    ctx.strokeRect(x + 4, y + 4, w - 8, h - 8);
  };

  // Horizontal main promenade through Central Atrium linking West <-> East wings
  drawLuxuryRunner(
    TILE_SIZE * 10.5,
    TILE_SIZE * 10.5,
    TILE_SIZE * 21,
    TILE_SIZE * 1.4,
    '#1B2542',
    '#233056',
    'rgba(56, 189, 248, 0.45)'
  );
  drawLuxuryRunner(
    TILE_SIZE * 10.5,
    TILE_SIZE * 16.9,
    TILE_SIZE * 21,
    TILE_SIZE * 1.4,
    '#5C1322',
    '#781A2E',
    'rgba(234, 185, 73, 0.65)'
  );

  // Vertical central royal red carpet from South entrance up through Central Atrium
  drawLuxuryRunner(
    TILE_SIZE * 19.7,
    TILE_SIZE * 10.0,
    TILE_SIZE * 2.6,
    TILE_SIZE * 10.0,
    '#6B1424',
    '#871C30',
    '#EAB949'
  );

  // West Archway Bridge (between Cyber NW & Art SW at x: 10..15, y: 12..16)
  drawLuxuryRunner(
    TILE_SIZE * 11.4,
    TILE_SIZE * 11.4,
    TILE_SIZE * 2.4,
    TILE_SIZE * 6.0,
    '#28213A',
    '#32294A',
    'rgba(234, 185, 73, 0.55)'
  );

  // East Archway Bridge (between Botanical NE & Cosmic SE at x: 28..31, y: 12..16)
  drawLuxuryRunner(
    TILE_SIZE * 28.2,
    TILE_SIZE * 11.4,
    TILE_SIZE * 2.4,
    TILE_SIZE * 6.0,
    '#1D2C3A',
    '#24384A',
    'rgba(52, 211, 153, 0.55)'
  );

  // 4. Grand Golden Celestial Compass Inlay in Central Starlight Atrium
  const acx = 21 * TILE_SIZE;
  const acy = 14.0 * TILE_SIZE;
  ctx.save();
  ctx.strokeStyle = 'rgba(234, 185, 73, 0.32)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(acx, acy, 138, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([8, 8]);
  ctx.beginPath();
  ctx.arc(acx, acy, 158, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // 5. Subtle Chic Zone Floor Labels at every wing entrance
  const floorLabels = [
    { x: 10.5 * TILE_SIZE, y: 7.4 * TILE_SIZE, text: 'CYBER & CODE OBSERVATORY', color: 'rgba(125,211,252,0.42)' },
    { x: 31.5 * TILE_SIZE, y: 7.4 * TILE_SIZE, text: 'BOTANICAL CONSERVATORY', color: 'rgba(110,231,183,0.42)' },
    { x: 10.5 * TILE_SIZE, y: 21.4 * TILE_SIZE, text: 'ROYAL ART SALON', color: 'rgba(253,230,138,0.42)' },
    { x: 31.5 * TILE_SIZE, y: 21.4 * TILE_SIZE, text: 'COSMIC SOUND LOUNGE', color: 'rgba(196,181,253,0.45)' },
  ];
  ctx.save();
  ctx.font = '600 12px "Cinzel", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const fl of floorLabels) {
    ctx.fillStyle = fl.color;
    ctx.fillText(fl.text, fl.x, fl.y);
  }
  ctx.restore();

  // 6. Upper Architectural Wall (rows 0..1.9) across full width
  const wallH = TILE_SIZE * 1.9;
  const wallGrad = ctx.createLinearGradient(0, 0, 0, wallH);
  wallGrad.addColorStop(0, '#0E1220');
  wallGrad.addColorStop(0.64, '#192138');
  wallGrad.addColorStop(0.65, '#34231B');
  wallGrad.addColorStop(1, '#241712');
  ctx.fillStyle = wallGrad;
  ctx.fillRect(0, 0, WORLD_WIDTH, wallH);

  ctx.fillStyle = '#EAB949';
  ctx.fillRect(0, wallH * 0.63, WORLD_WIDTH, 2.5);
  ctx.fillStyle = '#090C16';
  ctx.fillRect(0, wallH - 3, WORLD_WIDTH, 3);

  // Arched Starlight Windows along top wall
  const windowXs = [
    TILE_SIZE * 4.5,
    TILE_SIZE * 11.5,
    TILE_SIZE * 17.5,
    TILE_SIZE * 24.5,
    TILE_SIZE * 31.5,
    TILE_SIZE * 37.5,
  ];
  for (const wx of windowXs) {
    ctx.fillStyle = wx < WORLD_WIDTH / 2 ? '#091836' : '#0B2420';
    ctx.beginPath();
    ctx.arc(wx, 34, 21, Math.PI, 0);
    ctx.lineTo(wx + 21, 56);
    ctx.lineTo(wx - 21, 56);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#EAB949';
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  // Grand Exhibition Wall Banner (Center North Wall)
  drawRoundedRect(ctx, WORLD_WIDTH / 2 - 175, 14, 350, 42, 8);
  ctx.fillStyle = '#12182C';
  ctx.fill();
  ctx.strokeStyle = '#EAB949';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#F7D774';
  ctx.font = '700 15.5px "IBM Plex Sans Thai", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const bannerLabel =
    exhibitionTitle.length > 36 ? `${exhibitionTitle.slice(0, 35)}…` : exhibitionTitle;
  ctx.fillText(bannerLabel, WORLD_WIDTH / 2, 35);

  // Glowing Sconces along north wall
  const pulse = 0.85 + Math.sin(time * 0.004) * 0.15;
  for (let sx = TILE_SIZE * 8; sx < WORLD_WIDTH - TILE_SIZE * 4; sx += TILE_SIZE * 6.5) {
    const glow = ctx.createRadialGradient(sx, 48, 2, sx, 48, 40 * pulse);
    glow.addColorStop(0, 'rgba(250, 204, 21, 0.42)');
    glow.addColorStop(1, 'rgba(250, 204, 21, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(sx, 48, 40 * pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FDE047';
    ctx.beginPath();
    ctx.arc(sx, 45, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Perimeter Obsidian Frame
  ctx.fillStyle = '#0C101C';
  ctx.fillRect(0, 0, TILE_SIZE * 0.85, WORLD_HEIGHT);
  ctx.fillRect(WORLD_WIDTH - TILE_SIZE * 0.85, 0, TILE_SIZE * 0.85, WORLD_HEIGHT);
  ctx.fillRect(0, WORLD_HEIGHT - TILE_SIZE * 0.85, WORLD_WIDTH, TILE_SIZE * 0.85);

  ctx.strokeStyle = 'rgba(234, 185, 73, 0.35)';
  ctx.lineWidth = 2;
  ctx.strokeRect(
    TILE_SIZE * 0.85,
    wallH,
    WORLD_WIDTH - TILE_SIZE * 1.7,
    WORLD_HEIGHT - wallH - TILE_SIZE * 0.85
  );
}

function drawProp(ctx: CanvasRenderingContext2D, prop: PropItem, time: number) {
  const x = prop.tileX * TILE_SIZE;
  const y = prop.tileY * TILE_SIZE;
  const w = prop.widthTiles * TILE_SIZE;
  const h = prop.heightTiles * TILE_SIZE;
  const cx = x + w / 2;
  const cy = y + h / 2;

  if (prop.kind === 'wall_segment') {
    // Architectural gilded gallery partition wall
    ctx.fillStyle = 'rgba(0,0,0,0.42)';
    ctx.fillRect(x + 4, y + h - 4, w, 10);
    drawRoundedRect(ctx, x, y, w, h, 6);
    ctx.fillStyle = '#182035';
    ctx.fill();
    ctx.strokeStyle = 'rgba(234, 185, 73, 0.45)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#252F4A';
    ctx.fillRect(x + 5, y + 5, Math.max(4, w - 10), Math.max(4, h - 14));
  } else if (prop.kind === 'fountain') {
    // Central Starlight Crystal Fountain with animated water ripples
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 10, w * 0.5, h * 0.45, 0, 0, Math.PI * 2);
    ctx.fill();

    // Stone marble basin
    ctx.fillStyle = '#243049';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 2, w * 0.48, h * 0.44, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#EAB949';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Luminous turquoise-cyan pool
    ctx.fillStyle = '#0C4A6E';
    ctx.beginPath();
    ctx.ellipse(cx, cy, w * 0.4, h * 0.35, 0, 0, Math.PI * 2);
    ctx.fill();

    // Expanding concentric ripples
    const r1 = ((time * 0.025) % 34) + 8;
    const r2 = (((time * 0.025) + 17) % 34) + 8;
    ctx.strokeStyle = `rgba(125, 211, 252, ${1 - r1 / 44})`;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(cx, cy, r1 * 1.1, r1 * 0.8, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = `rgba(253, 224, 71, ${1 - r2 / 44})`;
    ctx.beginPath();
    ctx.ellipse(cx, cy, r2 * 1.1, r2 * 0.8, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Levitating central starlight crystal spire
    const bob = Math.sin(time * 0.004) * 4;
    ctx.save();
    ctx.shadowColor = '#38BDF8';
    ctx.shadowBlur = 18;
    ctx.fillStyle = '#7DD3FC';
    ctx.beginPath();
    ctx.moveTo(cx, cy - 30 + bob);
    ctx.lineTo(cx + 12, cy - 8 + bob);
    ctx.lineTo(cx, cy + 8 + bob);
    ctx.lineTo(cx - 12, cy - 8 + bob);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#FDE68A';
    ctx.beginPath();
    ctx.arc(cx, cy - 10 + bob, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else if (prop.kind === 'pond') {
    // Botanical Lotus Koi Pond (NE Conservatory)
    ctx.fillStyle = '#144438';
    ctx.beginPath();
    ctx.ellipse(cx, cy, w * 0.49, h * 0.46, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#6EE7B7';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#0E7490';
    ctx.beginPath();
    ctx.ellipse(cx, cy, w * 0.43, h * 0.39, 0, 0, Math.PI * 2);
    ctx.fill();

    // Lily pads & blooming lotus
    const pads = [
      { x: cx - 32, y: cy - 16, r: 12 },
      { x: cx + 28, y: cy + 12, r: 14 },
      { x: cx - 10, y: cy + 24, r: 10 },
    ];
    for (const p of pads) {
      ctx.fillStyle = '#10B981';
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0.25, Math.PI * 2 - 0.25);
      ctx.lineTo(p.x, p.y);
      ctx.fill();
    }
    // Pink lotus flower
    ctx.fillStyle = '#F472B6';
    ctx.beginPath();
    ctx.arc(cx + 28, cy + 12, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FDE047';
    ctx.beginPath();
    ctx.arc(cx + 28, cy + 12, 2.5, 0, Math.PI * 2);
    ctx.fill();

    // Swimming golden koi dot
    const koiX = cx + Math.cos(time * 0.0018) * 28;
    const koiY = cy + Math.sin(time * 0.0024) * 16;
    ctx.fillStyle = '#F59E0B';
    ctx.beginPath();
    ctx.ellipse(koiX, koiY, 7, 3.5, Math.atan2(Math.cos(time * 0.0024), -Math.sin(time * 0.0018)), 0, Math.PI * 2);
    ctx.fill();
  } else if (prop.kind === 'server') {
    // Glowing Cyber Server Obelisk
    const accent = prop.accent ?? '#38BDF8';
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.fillRect(x + 6, y + h - 4, w - 12, 8);
    drawRoundedRect(ctx, x + 6, y - 10, w - 12, h + 6, 6);
    ctx.fillStyle = '#0F172A';
    ctx.fill();
    ctx.strokeStyle = accent;
    ctx.lineWidth = 1.8;
    ctx.stroke();

    // Blinking holographic server bars
    for (let i = 0; i < 4; i++) {
      const lit = Math.sin(time * 0.006 + i * 1.4) > -0.2;
      ctx.fillStyle = lit ? accent : 'rgba(148,163,184,0.22)';
      ctx.fillRect(x + 14, y + i * 11, w - 28, 4.5);
    }
  } else if (prop.kind === 'easel') {
    // Royal Art Gallery Wooden Easel with miniature golden canvas
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.ellipse(cx, y + h - 4, 18, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#92400E';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx, y - 6);
    ctx.lineTo(cx - 14, y + h - 4);
    ctx.moveTo(cx, y - 6);
    ctx.lineTo(cx + 14, y + h - 4);
    ctx.stroke();
    drawRoundedRect(ctx, cx - 16, y - 2, 32, 26, 3);
    ctx.fillStyle = '#1E1B4B';
    ctx.fill();
    ctx.strokeStyle = '#EAB949';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#F59E0B';
    ctx.beginPath();
    ctx.arc(cx, y + 9, 6, 0, Math.PI * 2);
    ctx.fill();
  } else if (prop.kind === 'speaker') {
    // Cosmic Sound Tower Speaker with pulsing woofer ring
    const beat = 1 + Math.sin(time * 0.01) * 0.14;
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.fillRect(x + 6, y + h - 4, w - 12, 8);
    drawRoundedRect(ctx, x + 8, y - 10, w - 16, h + 6, 7);
    ctx.fillStyle = '#15122B';
    ctx.fill();
    ctx.strokeStyle = '#A78BFA';
    ctx.lineWidth = 1.8;
    ctx.stroke();
    ctx.strokeStyle = '#38BDF8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, y + 8, 9 * beat, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#F472B6';
    ctx.beginPath();
    ctx.arc(cx, y + 32, 11 * beat, 0, Math.PI * 2);
    ctx.stroke();
  } else if (prop.kind === 'plant') {
    ctx.fillStyle = 'rgba(0,0,0,0.34)';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 16, 16, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#9A3412';
    ctx.fillRect(cx - 11, cy + 2, 22, 14);
    ctx.fillStyle = '#EAB949';
    ctx.fillRect(cx - 13, cy, 26, 4);
    ctx.fillStyle = '#065F46';
    ctx.beginPath();
    ctx.arc(cx, cy - 6, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#10B981';
    ctx.beginPath();
    ctx.arc(cx - 7, cy - 10, 9, 0, Math.PI * 2);
    ctx.arc(cx + 8, cy - 9, 8.5, 0, Math.PI * 2);
    ctx.arc(cx, cy - 15, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#6EE7B7';
    ctx.beginPath();
    ctx.arc(cx - 2, cy - 17, 4, 0, Math.PI * 2);
    ctx.fill();
  } else if (prop.kind === 'bookshelf') {
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.fillRect(x + 4, y + h - 4, w - 8, 8);
    drawRoundedRect(ctx, x + 2, y - 8, w - 4, h + 6, 5);
    ctx.fillStyle = '#4A2C1D';
    ctx.fill();
    ctx.strokeStyle = '#854D27';
    ctx.lineWidth = 2;
    ctx.stroke();
    const bookColors = ['#DC2626', '#2563EB', '#EAB949', '#7C3AED', '#059669', '#EA580C'];
    for (let shelf = 0; shelf < 2; shelf++) {
      const sy = y - 1 + shelf * 20;
      ctx.fillStyle = '#24140D';
      ctx.fillRect(x + 8, sy, w - 16, 15);
      for (let bx = x + 10, idx = shelf * 3; bx < x + w - 16; bx += 9, idx++) {
        ctx.fillStyle = bookColors[idx % bookColors.length];
        ctx.fillRect(bx, sy + 2, 7, 13);
      }
    }
  } else if (prop.kind === 'bench') {
    ctx.fillStyle = 'rgba(0,0,0,0.32)';
    ctx.fillRect(x + 6, y + h - 6, w - 12, 8);
    drawRoundedRect(ctx, x + 4, y + 10, w - 8, h - 18, 6);
    ctx.fillStyle = '#581C3E';
    ctx.fill();
    ctx.strokeStyle = '#EAB949';
    ctx.lineWidth = 1.8;
    ctx.stroke();
    ctx.fillStyle = '#78350F';
    ctx.fillRect(x + 10, y + h - 10, 8, 7);
    ctx.fillRect(x + w - 18, y + h - 10, 8, 7);
  } else if (prop.kind === 'signpost') {
    ctx.fillStyle = 'rgba(0,0,0,0.32)';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 16, 12, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#78350F';
    ctx.fillRect(cx - 3, cy - 2, 6, 18);
    drawRoundedRect(ctx, cx - 22, cy - 20, 44, 22, 4);
    ctx.fillStyle = '#451A03';
    ctx.fill();
    ctx.strokeStyle = '#EAB949';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = '#FDE68A';
    ctx.fillRect(cx - 14, cy - 13, 28, 2.5);
    ctx.fillRect(cx - 10, cy - 7, 20, 2.5);

    if (prop.label) {
      ctx.font = '600 10.5px "IBM Plex Sans Thai", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(248, 250, 252, 0.86)';
      ctx.fillText(prop.label, cx, cy + 30);
    }
  } else if (prop.kind === 'pillar') {
    ctx.fillStyle = 'rgba(0,0,0,0.38)';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 16, 18, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#334155';
    ctx.fillRect(cx - 13, cy - 26, 26, 40);
    ctx.fillStyle = '#475569';
    ctx.fillRect(cx - 8, cy - 24, 5, 36);
    ctx.fillStyle = '#EAB949';
    ctx.fillRect(cx - 16, cy - 29, 32, 6);
    ctx.fillRect(cx - 16, cy + 10, 32, 6);
  }
}

function drawExhibitionBooth(
  ctx: CanvasRenderingContext2D,
  booth: ExhibitionBooth,
  time: number,
  isNearby: boolean,
  isVisited: boolean
) {
  const x = booth.tileX * TILE_SIZE;
  const y = booth.tileY * TILE_SIZE;
  const w = booth.widthTiles * TILE_SIZE;
  const h = booth.heightTiles * TILE_SIZE;
  const cx = x + w / 2;
  const cy = y + h / 2;

  const pulse = 0.72 + Math.sin(time * 0.0038 + booth.tileX) * 0.28;

  // Soft glowing magical aura floor halo
  const auraRadius = isNearby ? 92 : 72;
  const auraGrad = ctx.createRadialGradient(cx, cy + 10, 10, cx, cy + 10, auraRadius);
  auraGrad.addColorStop(0, isNearby ? `${booth.auraColor}66` : `${booth.auraColor}34`);
  auraGrad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = auraGrad;
  ctx.beginPath();
  ctx.ellipse(cx, cy + 10, auraRadius, auraRadius * 0.65, 0, 0, Math.PI * 2);
  ctx.fill();

  // Pulsing outer rune ring
  ctx.save();
  ctx.strokeStyle = isNearby ? '#F7D774' : booth.auraColor;
  ctx.globalAlpha = isNearby ? 0.9 : 0.36 * pulse;
  ctx.lineWidth = isNearby ? 2.4 : 1.5;
  ctx.setLineDash([6, 6]);
  ctx.beginPath();
  ctx.ellipse(cx, cy + 12, w * 0.56, h * 0.58, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Pedestal ground shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
  drawRoundedRect(ctx, x + 6, y + 14, w - 12, h - 6, 10);
  ctx.fill();

  // Ornate Exhibition Pedestal
  drawRoundedRect(ctx, x + 4, y + 6, w - 8, h - 12, 10);
  ctx.fillStyle = '#151E35';
  ctx.fill();
  ctx.strokeStyle = isNearby ? '#F7D774' : booth.auraColor;
  ctx.lineWidth = isNearby ? 2.6 : 1.8;
  ctx.stroke();

  // Velvet tabletop surface
  drawRoundedRect(ctx, x + 12, y + 14, w - 24, h - 28, 6);
  ctx.fillStyle = '#0B1120';
  ctx.fill();

  // Floating luminous display artifact icon
  const bob = Math.sin(time * 0.0045 + booth.tileY) * 3.5;
  const ay = cy - 4 + bob;

  ctx.save();
  ctx.shadowColor = booth.auraColor;
  ctx.shadowBlur = 16;
  if (booth.artworkKind === 'solar-greenhouse') {
    ctx.fillStyle = '#10B981';
    ctx.beginPath();
    ctx.arc(cx, ay, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#38BDF8';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#F7D774';
    ctx.fillRect(cx - 5, ay - 5, 10, 10);
  } else if (booth.artworkKind === 'thai-myth-art') {
    ctx.fillStyle = '#EAB949';
    ctx.beginPath();
    ctx.moveTo(cx, ay - 16);
    ctx.lineTo(cx + 13, ay);
    ctx.lineTo(cx, ay + 14);
    ctx.lineTo(cx - 13, ay);
    ctx.closePath();
    ctx.fill();
  } else if (booth.artworkKind === 'ai-sign-language') {
    drawRoundedRect(ctx, cx - 15, ay - 12, 30, 24, 5);
    ctx.fillStyle = '#A78BFA';
    ctx.fill();
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(cx - 9, ay - 6, 18, 12);
    ctx.fillStyle = '#38BDF8';
    ctx.fillRect(cx - 5, ay - 2, 10, 4);
  } else if (booth.artworkKind === 'micro-game') {
    drawRoundedRect(ctx, cx - 16, ay - 10, 32, 20, 6);
    ctx.fillStyle = '#34D399';
    ctx.fill();
    ctx.fillStyle = '#070911';
    ctx.fillRect(cx - 10, ay - 2, 8, 3);
    ctx.fillRect(cx - 7.5, ay - 4.5, 3, 8);
    ctx.fillStyle = '#F7D774';
    ctx.beginPath();
    ctx.arc(cx + 8, ay, 3.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (booth.artworkKind === 'eco-packaging') {
    ctx.fillStyle = '#F472B6';
    ctx.fillRect(cx - 13, ay - 11, 26, 22);
    ctx.fillStyle = '#F7D774';
    ctx.fillRect(cx - 3, ay - 11, 6, 22);
    ctx.fillRect(cx - 13, ay - 3, 26, 6);
  } else {
    ctx.strokeStyle = '#60A5FA';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(cx, ay, 18, 8, -0.35, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#EAB949';
    ctx.beginPath();
    ctx.arc(cx, ay, 9, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Visited crystal checkmark badge
  if (isVisited) {
    ctx.fillStyle = '#10B981';
    ctx.beginPath();
    ctx.arc(x + w - 12, y + 12, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#070911';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + w - 16, y + 12);
    ctx.lineTo(x + w - 13, y + 15);
    ctx.lineTo(x + w - 8, y + 9);
    ctx.stroke();
  }

  // Booth Plaque Label beneath pedestal
  const shortTitle =
    booth.title.length > 22 ? `${booth.title.slice(0, 21)}…` : booth.title;
  ctx.font = '600 11.5px "IBM Plex Sans Thai", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const labelW = Math.max(126, ctx.measureText(shortTitle).width + 20);
  drawRoundedRect(ctx, cx - labelW / 2, y + h + 2, labelW, 23, 6);
  ctx.fillStyle = 'rgba(7, 9, 17, 0.9)';
  ctx.fill();
  ctx.strokeStyle = isNearby ? '#F7D774' : 'rgba(255, 255, 255, 0.16)';
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.fillStyle = isNearby ? '#F7D774' : '#E2E8F0';
  ctx.fillText(shortTitle, cx, y + h + 13.5);
}

function drawPlayerCharacter(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  avatarId: AvatarId,
  direction: Direction,
  walkPhase: number,
  isMoving: boolean,
  playerName: string,
  warpFlash: number
) {
  const stride = isMoving ? Math.sin(walkPhase) : 0;
  const bob = isMoving ? Math.abs(Math.cos(walkPhase)) * 2.5 : 0;
  const leftLegY = stride * 3.5;
  const rightLegY = -stride * 3.5;

  ctx.save();
  ctx.translate(x, y);

  // Magical warp ripple ring if just teleported to a zone
  if (warpFlash > 0) {
    ctx.save();
    ctx.strokeStyle = `rgba(234, 185, 73, ${warpFlash})`;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(0, 10, (1.2 - warpFlash) * 48, (1.2 - warpFlash) * 26, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Ground shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
  ctx.beginPath();
  ctx.ellipse(0, 14, 13, 5.5, 0, 0, Math.PI * 2);
  ctx.fill();

  const bodyY = -bob;

  const palette =
    avatarId === 'boy'
      ? { shirt: '#2563EB', pants: '#1E293B', hair: '#1E1B2E', skin: '#F3C7A0', accent: '#38BDF8' }
      : avatarId === 'girl'
      ? { shirt: '#DB2777', pants: '#312E81', hair: '#2B1B2E', skin: '#F6CFB0', accent: '#F9A8D4' }
      : avatarId === 'robot'
      ? { shirt: '#0EA5E9', pants: '#334155', hair: '#94A3B8', skin: '#CBD5E1', accent: '#FACC15' }
      : { shirt: '#6D28D9', pants: '#4C1D95', hair: '#4C1D95', skin: '#F2C6A0', accent: '#EAB949' };

  // Animated Legs
  ctx.fillStyle = palette.pants;
  if (direction === 'left' || direction === 'right') {
    const legShift = stride * 4;
    ctx.fillRect(-3 + legShift, 5, 5, 9);
    ctx.fillRect(-3 - legShift, 5, 5, 9);
  } else {
    ctx.fillRect(-7, 5 + leftLegY * 0.6, 5, 9);
    ctx.fillRect(2, 5 + rightLegY * 0.6, 5, 9);
  }

  // Torso
  drawRoundedRect(ctx, -10, -8 + bodyY, 20, 15, 4);
  ctx.fillStyle = palette.shirt;
  ctx.fill();

  if (avatarId === 'wizard') {
    ctx.fillStyle = palette.accent;
    ctx.fillRect(-2, -8 + bodyY, 4, 15);
  } else if (avatarId === 'robot') {
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(-6, -5 + bodyY, 12, 7);
    ctx.fillStyle = palette.accent;
    ctx.fillRect(-4, -3 + bodyY, 8, 3);
  } else if (avatarId === 'boy') {
    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(-3, -8 + bodyY, 6, 13);
    ctx.fillStyle = palette.accent;
    ctx.fillRect(-1, -6 + bodyY, 2, 7);
  } else {
    ctx.fillStyle = '#FCE7F3';
    ctx.beginPath();
    ctx.moveTo(-4, -8 + bodyY);
    ctx.lineTo(4, -8 + bodyY);
    ctx.lineTo(0, -2 + bodyY);
    ctx.closePath();
    ctx.fill();
  }

  // Arms
  const armSwing = stride * 3;
  ctx.fillStyle = palette.shirt;
  ctx.fillRect(-13, -7 + bodyY + armSwing * 0.5, 3.5, 10);
  ctx.fillRect(9.5, -7 + bodyY - armSwing * 0.5, 3.5, 10);

  // Head
  drawRoundedRect(ctx, -9, -22 + bodyY, 18, 15, 5);
  ctx.fillStyle = palette.skin;
  ctx.fill();

  // Hair / Hat / Antenna
  if (avatarId === 'wizard') {
    ctx.fillStyle = '#4C1D95';
    ctx.beginPath();
    ctx.ellipse(0, -20 + bodyY, 13, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5B21B6';
    ctx.beginPath();
    ctx.moveTo(0, -34 + bodyY);
    ctx.lineTo(-10, -20 + bodyY);
    ctx.lineTo(10, -20 + bodyY);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#EAB949';
    ctx.fillRect(-8, -22 + bodyY, 16, 2.5);
  } else if (avatarId === 'robot') {
    ctx.fillStyle = '#94A3B8';
    ctx.fillRect(-1, -28 + bodyY, 2, 6);
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.arc(0, -28 + bodyY, 2.5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = palette.hair;
    drawRoundedRect(ctx, -10, -24 + bodyY, 20, 8, 4);
    ctx.fill();
    if (avatarId === 'girl') {
      ctx.fillRect(-10, -19 + bodyY, 3, 12);
      ctx.fillRect(7, -19 + bodyY, 3, 12);
      ctx.fillStyle = '#F9A8D4';
      ctx.fillRect(4, -24 + bodyY, 5, 3.5);
    }
  }

  // Eyes
  if (direction !== 'up') {
    if (avatarId === 'robot') {
      const visorX = direction === 'left' ? -8 : direction === 'right' ? -4 : -7;
      ctx.fillStyle = '#0F172A';
      drawRoundedRect(ctx, visorX, -18 + bodyY, 14, 6, 2);
      ctx.fill();
      ctx.fillStyle = '#38BDF8';
      if (direction === 'left') {
        ctx.fillRect(-6, -16.5 + bodyY, 4, 3);
      } else if (direction === 'right') {
        ctx.fillRect(3, -16.5 + bodyY, 4, 3);
      } else {
        ctx.fillRect(-5, -16.5 + bodyY, 3.5, 3);
        ctx.fillRect(1.5, -16.5 + bodyY, 3.5, 3);
      }
    } else {
      ctx.fillStyle = '#0F172A';
      if (direction === 'left') {
        ctx.fillRect(-6, -16 + bodyY, 2.5, 3.2);
      } else if (direction === 'right') {
        ctx.fillRect(3.5, -16 + bodyY, 2.5, 3.2);
      } else {
        ctx.fillRect(-5, -16 + bodyY, 2.5, 3.2);
        ctx.fillRect(2.5, -16 + bodyY, 2.5, 3.2);
      }
    }
  }

  // Floating Nametag
  const tagText = playerName.trim() || 'ผู้เข้าชม';
  const tagY = avatarId === 'wizard' ? -44 + bodyY : -36 + bodyY;
  ctx.font = '600 11.5px "IBM Plex Sans Thai", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const tagW = Math.max(54, ctx.measureText(tagText).width + 16);

  drawRoundedRect(ctx, -tagW / 2, tagY - 10, tagW, 20, 6);
  ctx.fillStyle = 'rgba(7, 9, 17, 0.88)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(234, 185, 73, 0.65)';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  ctx.fillStyle = '#F8FAFC';
  ctx.fillText(tagText, 0, tagY);

  ctx.restore();
}

function drawInteractionPrompt(
  ctx: CanvasRenderingContext2D,
  booth: ExhibitionBooth,
  time: number
) {
  const center = getBoothCenter(booth);
  const floatY = booth.tileY * TILE_SIZE - 26 + Math.sin(time * 0.006) * 4;
  const text = 'กด [Spacebar] หรือ [แตะที่บูธ] เพื่อชมผลงาน';

  ctx.save();
  ctx.font = '600 12.5px "IBM Plex Sans Thai", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const textW = ctx.measureText(text).width;
  const boxW = textW + 24;
  const boxH = 30;
  const clampedX = Math.max(boxW / 2 + 16, Math.min(WORLD_WIDTH - boxW / 2 - 16, center.x));

  drawRoundedRect(ctx, clampedX - boxW / 2, floatY - boxH / 2, boxW, boxH, 8);
  ctx.fillStyle = 'rgba(12, 18, 34, 0.96)';
  ctx.fill();
  ctx.strokeStyle = '#F7D774';
  ctx.lineWidth = 1.8;
  ctx.stroke();

  ctx.fillStyle = '#F7D774';
  ctx.beginPath();
  ctx.moveTo(center.x - 6, floatY + boxH / 2);
  ctx.lineTo(center.x + 6, floatY + boxH / 2);
  ctx.lineTo(center.x, floatY + boxH / 2 + 7);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#FEF3C7';
  ctx.fillText(text, clampedX, floatY);
  ctx.restore();
}

function drawGuideNpc(
  ctx: CanvasRenderingContext2D,
  now: number,
  isNearby: boolean
) {
  const { x, y } = GUIDE_NPC_POS;
  const bob = Math.sin(now * 0.0038) * 2.2;
  const pulse = 0.5 + Math.sin(now * 0.0045) * 0.5;

  ctx.save();
  // Luminous golden curator aura circle on marble floor
  const auraGrad = ctx.createRadialGradient(x, y + 6, 4, x, y + 6, 36 + pulse * 6);
  auraGrad.addColorStop(0, 'rgba(234,185,73,0.42)');
  auraGrad.addColorStop(1, 'rgba(234,185,73,0)');
  ctx.fillStyle = auraGrad;
  ctx.beginPath();
  ctx.arc(x, y + 6, 38 + pulse * 6, 0, Math.PI * 2);
  ctx.fill();

  // Floor ring
  ctx.strokeStyle = isNearby ? 'rgba(247,215,116,0.95)' : 'rgba(234,185,73,0.5)';
  ctx.lineWidth = isNearby ? 2 : 1.2;
  ctx.beginPath();
  ctx.ellipse(x, y + 11, 20, 9, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Ground shadow
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.beginPath();
  ctx.ellipse(x, y + 11, 13, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  // Royal Curator Violet-Gold Cloak
  ctx.fillStyle = '#312E81';
  ctx.strokeStyle = '#EAB949';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(x - 11, y - 10 + bob, 22, 20, 7);
  ctx.fill();
  ctx.stroke();

  // Golden Scarf & Star Brooch
  ctx.fillStyle = '#F7D774';
  ctx.beginPath();
  ctx.arc(x, y - 4 + bob, 3, 0, Math.PI * 2);
  ctx.fill();

  // Hair Back
  ctx.fillStyle = '#1E1B4B';
  ctx.beginPath();
  ctx.arc(x, y - 19 + bob, 11.5, 0, Math.PI * 2);
  ctx.fill();

  // Face
  ctx.fillStyle = '#FDE2C8';
  ctx.beginPath();
  ctx.arc(x, y - 18 + bob, 9.5, 0, Math.PI * 2);
  ctx.fill();

  // Hair Bangs & Golden Star Hairpin
  ctx.fillStyle = '#312E81';
  ctx.beginPath();
  ctx.arc(x, y - 22 + bob, 9.8, Math.PI * 1.05, Math.PI * 1.95);
  ctx.fill();

  ctx.fillStyle = '#EAB949';
  ctx.beginPath();
  ctx.arc(x + 7, y - 24 + bob, 2.8, 0, Math.PI * 2);
  ctx.fill();

  // Eyes & smile
  ctx.fillStyle = '#1E1B4B';
  ctx.fillRect(x - 4, y - 18 + bob, 2.2, 2.8);
  ctx.fillRect(x + 2, y - 18 + bob, 2.2, 2.8);

  // Floating golden guide star lantern beside right hand
  const starY = y - 14 + Math.sin(now * 0.006) * 4;
  ctx.fillStyle = '#F7D774';
  ctx.beginPath();
  ctx.arc(x + 17, starY, 3.8 + pulse * 1.1, 0, Math.PI * 2);
  ctx.fill();

  // Floating Nameplate
  const label = 'ไกด์ลูมิน่า · นำชมหอศิลป์';
  ctx.font = '700 11px "IBM Plex Sans Thai", sans-serif';
  const tw = ctx.measureText(label).width;
  const px = x - (tw + 16) / 2;
  const py = y - 48 + bob;
  ctx.fillStyle = 'rgba(10, 15, 32, 0.92)';
  ctx.strokeStyle = isNearby ? '#F7D774' : 'rgba(234,185,73,0.65)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.roundRect(px, py, tw + 16, 20, 7);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#F7D774';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x, py + 10);

  // Interaction prompt when player is nearby
  if (isNearby) {
    const promptText = 'กด [Spacebar] หรือ [แตะที่ไกด์] เพื่อฟังแนะนำสถานที่';
    ctx.font = '600 11.5px "IBM Plex Sans Thai", sans-serif';
    const ptw = ctx.measureText(promptText).width;
    const bx = x - (ptw + 22) / 2;
    const by = py - 30 + Math.sin(now * 0.006) * 2.5;
    ctx.fillStyle = 'rgba(13, 21, 44, 0.95)';
    ctx.strokeStyle = '#38BDF8';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.roundRect(bx, by, ptw + 22, 24, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#E0F2FE';
    ctx.fillText(promptText, x, by + 12);
  }
  ctx.restore();
}

function drawTourCompassIndicator(
  ctx: CanvasRenderingContext2D,
  playerX: number,
  playerY: number,
  target: TourGuideTarget,
  now: number
) {
  const dx = target.x - playerX;
  const dy = target.y - playerY;
  const dist = Math.hypot(dx, dy);
  if (dist < 155) return;

  const angle = Math.atan2(dy, dx);
  const pulse = 0.65 + Math.sin(now * 0.006) * 0.35;

  // 1. Directional golden chevron orbiting smoothly around player feet
  const orbitR = 40;
  const tipX = playerX + Math.cos(angle) * orbitR;
  const tipY = playerY + 6 + Math.sin(angle) * (orbitR * 0.72);

  ctx.save();
  ctx.translate(tipX, tipY);
  ctx.rotate(angle);
  ctx.globalAlpha = pulse;
  ctx.fillStyle = target.color;
  ctx.strokeStyle = '#070911';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(9, 0);
  ctx.lineTo(-5, -6);
  ctx.lineTo(-2, 0);
  ctx.lineTo(-5, 6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // 2. Glowing destination beacon ring at the target tour stop
  ctx.save();
  const ringR = 16 + ((now * 0.025) % 24);
  const ringAlpha = Math.max(0, 1 - ((now * 0.025) % 24) / 24) * 0.65;
  ctx.strokeStyle = target.color;
  ctx.globalAlpha = ringAlpha;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.ellipse(target.x, target.y, ringR, ringR * 0.62, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

export function GalleryCanvas({
  booths,
  settings,
  playerName,
  avatarId,
  paused,
  visitedBoothIds,
  virtualInputRef,
  teleportCommand,
  tourGuideTarget,
  onNearbyBoothChange,
  onZoneChange,
  onOpenBooth,
  onTalkToGuide,
  onPlayerMove,
}: GalleryCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const galleryProps = useMemo(() => buildGalleryProps(settings), [settings]);
  const collisionBoxes = useMemo(
    () => buildCollisionBoxes(booths, galleryProps),
    [booths, galleryProps]
  );

  const particlesRef = useRef<AmbientParticle[]>(createAmbientParticles());

  const playerRef = useRef({
    x: PLAYER_SPAWN.x,
    y: PLAYER_SPAWN.y,
    dir: 'down' as Direction,
    walkPhase: 0,
    isMoving: false,
    stepTimer: 0,
    warpFlash: 0,
    lastReportedX: PLAYER_SPAWN.x,
    lastReportedY: PLAYER_SPAWN.y,
    lastZoneId: 'atrium',
  });

  const keysRef = useRef<Record<string, boolean>>({});
  const cameraRef = useRef({ offsetX: 0, offsetY: 0, initialized: false });
  const nearbyBoothRef = useRef<ExhibitionBooth | null>(null);
  const nearGuideRef = useRef(false);

  const propsRef = useRef({
    booths,
    settings,
    galleryProps,
    collisionBoxes,
    playerName,
    avatarId,
    paused,
    visitedBoothIds,
    tourGuideTarget,
    onNearbyBoothChange,
    onZoneChange,
    onOpenBooth,
    onTalkToGuide,
    onPlayerMove,
  });
  propsRef.current = {
    booths,
    settings,
    galleryProps,
    collisionBoxes,
    playerName,
    avatarId,
    paused,
    visitedBoothIds,
    tourGuideTarget,
    onNearbyBoothChange,
    onZoneChange,
    onOpenBooth,
    onTalkToGuide,
    onPlayerMove,
  };

  // Handle fast-travel zone warp commands from the Mini-map
  useEffect(() => {
    if (!teleportCommand) return;
    const player = playerRef.current;
    player.x = teleportCommand.x;
    player.y = teleportCommand.y;
    player.warpFlash = 1;
    player.lastReportedX = teleportCommand.x;
    player.lastReportedY = teleportCommand.y;
    propsRef.current.onPlayerMove({ x: player.x, y: player.y });
    const nextZone = detectZoneAt(player.x, player.y);
    if (nextZone.id !== player.lastZoneId) {
      player.lastZoneId = nextZone.id;
      propsRef.current.onZoneChange(nextZone);
    }
  }, [teleportCommand]);

  // Keyboard listeners
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (propsRef.current.paused) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      const key = e.key.toLowerCase();
      if (
        ['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'w', 'a', 's', 'd', ' '].includes(key)
      ) {
        e.preventDefault();
      }
      if (key === ' ' || key === 'enter') {
        if (nearbyBoothRef.current) {
          propsRef.current.onOpenBooth(nearbyBoothRef.current);
        } else if (nearGuideRef.current && propsRef.current.onTalkToGuide) {
          propsRef.current.onTalkToGuide();
        }
        return;
      }
      keysRef.current[key] = true;
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      keysRef.current[e.key.toLowerCase()] = false;
    };

    const handleBlur = () => {
      keysRef.current = {};
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', handleBlur);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', handleBlur);
    };
  }, []);

  useEffect(() => {
    if (paused) {
      keysRef.current = {};
    }
  }, [paused]);

  // Main 60fps Game Loop with smooth Lerp Camera & Ambient Zone Particles
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let viewW = container.clientWidth;
    let viewH = container.clientHeight;

    const resizeCanvas = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      viewW = container.clientWidth;
      viewH = container.clientHeight;
      canvas.width = Math.floor(viewW * dpr);
      canvas.height = Math.floor(viewH * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resizeCanvas();
    const resizeObserver = new ResizeObserver(resizeCanvas);
    resizeObserver.observe(container);

    let rafId = 0;
    let lastTime = performance.now();

    const collides = (px: number, py: number): boolean => {
      const playerBox: RectBox = {
        x: px - PLAYER_HITBOX_HALF_W,
        y: py - PLAYER_HITBOX_HALF_H + 4,
        w: PLAYER_HITBOX_HALF_W * 2,
        h: PLAYER_HITBOX_HALF_H * 2,
      };
      for (const box of propsRef.current.collisionBoxes) {
        if (rectsOverlap(playerBox, box)) return true;
      }
      return false;
    };

    const frame = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const player = playerRef.current;
      const {
        booths: currentBooths,
        settings: currentSettings,
        galleryProps: currentProps,
        paused: isPaused,
        avatarId: currentAvatar,
        playerName: currentName,
        visitedBoothIds: visitedSet,
      } = propsRef.current;

      if (player.warpFlash > 0) {
        player.warpFlash = Math.max(0, player.warpFlash - dt * 1.9);
      }

      if (!isPaused) {
        const keys = keysRef.current;
        const vInput = virtualInputRef.current;

        let dx = 0;
        let dy = 0;
        if (keys['arrowup'] || keys['w'] || vInput.up) dy -= 1;
        if (keys['arrowdown'] || keys['s'] || vInput.down) dy += 1;
        if (keys['arrowleft'] || keys['a'] || vInput.left) dx -= 1;
        if (keys['arrowright'] || keys['d'] || vInput.right) dx += 1;

        if (dx !== 0 || dy !== 0) {
          const len = Math.hypot(dx, dy);
          const nx = dx / len;
          const ny = dy / len;
          const speed = keys['shift'] ? SPRINT_SPEED : WALK_SPEED;

          if (Math.abs(dx) > Math.abs(dy)) {
            player.dir = dx < 0 ? 'left' : 'right';
          } else {
            player.dir = dy < 0 ? 'up' : 'down';
          }

          const nextX = player.x + nx * speed * dt;
          if (!collides(nextX, player.y)) {
            player.x = nextX;
          }

          const nextY = player.y + ny * speed * dt;
          if (!collides(player.x, nextY)) {
            player.y = nextY;
          }

          player.isMoving = true;
          player.walkPhase += dt * (keys['shift'] ? 16 : 13);
          player.stepTimer += dt;
          if (player.stepTimer >= (keys['shift'] ? 0.26 : 0.34)) {
            player.stepTimer = 0;
            soundFx.playStep();
          }

          if (
            Math.hypot(player.x - player.lastReportedX, player.y - player.lastReportedY) > 8
          ) {
            player.lastReportedX = player.x;
            player.lastReportedY = player.y;
            propsRef.current.onPlayerMove({ x: player.x, y: player.y });
          }

          const currentZone = detectZoneAt(player.x, player.y);
          if (currentZone.id !== player.lastZoneId) {
            player.lastZoneId = currentZone.id;
            propsRef.current.onZoneChange(currentZone);
          }
        } else {
          player.isMoving = false;
          player.walkPhase = 0;
          player.stepTimer = 0.25;
        }
      } else {
        player.isMoving = false;
      }

      // Detect nearest booth within interaction radius
      let closestBooth: ExhibitionBooth | null = null;
      let closestDist = Infinity;
      for (const booth of currentBooths) {
        const c = getBoothCenter(booth);
        const dist = Math.hypot(player.x - c.x, player.y - c.y);
        if (dist <= INTERACTION_RADIUS && dist < closestDist) {
          closestDist = dist;
          closestBooth = booth;
        }
      }

      if (closestBooth?.id !== nearbyBoothRef.current?.id) {
        nearbyBoothRef.current = closestBooth;
        propsRef.current.onNearbyBoothChange(closestBooth);
      }

      const guideDist = Math.hypot(player.x - GUIDE_NPC_POS.x, player.y - GUIDE_NPC_POS.y);
      nearGuideRef.current = !closestBooth && guideDist <= GUIDE_TALK_RADIUS;

      // Smooth Lerp Camera Tracking across the 2016x1344 world
      let targetCamX = 0;
      let targetCamY = 0;
      if (viewW >= WORLD_WIDTH) {
        targetCamX = Math.floor((viewW - WORLD_WIDTH) / 2);
      } else {
        targetCamX = Math.min(0, Math.max(viewW - WORLD_WIDTH, viewW / 2 - player.x));
      }

      if (viewH >= WORLD_HEIGHT) {
        targetCamY = Math.floor((viewH - WORLD_HEIGHT) / 2);
      } else {
        targetCamY = Math.min(0, Math.max(viewH - WORLD_HEIGHT, viewH / 2 - player.y));
      }

      if (!cameraRef.current.initialized) {
        cameraRef.current.offsetX = targetCamX;
        cameraRef.current.offsetY = targetCamY;
        cameraRef.current.initialized = true;
      } else {
        const lerp = 1 - Math.exp(-8.5 * dt);
        cameraRef.current.offsetX += (targetCamX - cameraRef.current.offsetX) * lerp;
        cameraRef.current.offsetY += (targetCamY - cameraRef.current.offsetY) * lerp;
      }

      const camX = Math.round(cameraRef.current.offsetX);
      const camY = Math.round(cameraRef.current.offsetY);

      ctx.fillStyle = '#070911';
      ctx.fillRect(0, 0, viewW, viewH);

      ctx.save();
      ctx.translate(camX, camY);

      // 1. Multi-zone floors, carpets, windows & walls
      drawMultiZoneWorldFloor(ctx, now, currentSettings.exhibitionTitle);

      // 2. Depth-sorted world entities
      type Renderable = { sortY: number; draw: () => void };
      const drawList: Renderable[] = [];

      for (const prop of currentProps) {
        drawList.push({
          sortY: (prop.tileY + prop.heightTiles) * TILE_SIZE,
          draw: () => drawProp(ctx, prop, now),
        });
      }

      for (const booth of currentBooths) {
        drawList.push({
          sortY: (booth.tileY + booth.heightTiles) * TILE_SIZE - 4,
          draw: () =>
            drawExhibitionBooth(
              ctx,
              booth,
              now,
              nearbyBoothRef.current?.id === booth.id,
              visitedSet.has(booth.id)
            ),
        });
      }

      drawList.push({
        sortY: GUIDE_NPC_POS.y + 12,
        draw: () => drawGuideNpc(ctx, now, nearGuideRef.current && !isPaused),
      });

      drawList.push({
        sortY: player.y + 12,
        draw: () =>
          drawPlayerCharacter(
            ctx,
            player.x,
            player.y,
            currentAvatar,
            player.dir,
            player.walkPhase,
            player.isMoving,
            currentName,
            player.warpFlash
          ),
      });

      drawList.sort((a, b) => a.sortY - b.sortY);
      for (const item of drawList) {
        item.draw();
      }

      // 2.5 Golden Guiding Compass Indicator toward active Tour Stop
      if (propsRef.current.tourGuideTarget && !isPaused) {
        drawTourCompassIndicator(
          ctx,
          player.x,
          player.y,
          propsRef.current.tourGuideTarget,
          now
        );
      }

      // 3. Ambient zone fireflies / code sparks / starlight motes
      for (const p of particlesRef.current) {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.y < TILE_SIZE * 2) p.y = WORLD_HEIGHT - TILE_SIZE * 2;
        if (p.x < TILE_SIZE) p.x = WORLD_WIDTH - TILE_SIZE;
        if (p.x > WORLD_WIDTH - TILE_SIZE) p.x = TILE_SIZE;

        const alpha = 0.25 + Math.sin(now * 0.003 + p.phase) * 0.25;
        ctx.fillStyle = p.color;
        ctx.globalAlpha = Math.max(0.05, alpha);
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // 4. Floating interaction prompt above active nearby booth
      if (nearbyBoothRef.current && !isPaused) {
        drawInteractionPrompt(ctx, nearbyBoothRef.current, now);
      }

      ctx.restore();

      rafId = window.requestAnimationFrame(frame);
    };

    rafId = window.requestAnimationFrame(frame);

    return () => {
      window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
    };
  }, [virtualInputRef]);

  const handleCanvasClick = (event: React.MouseEvent<HTMLCanvasElement>) => {
    if (paused || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const clickX = event.clientX - rect.left - cameraRef.current.offsetX;
    const clickY = event.clientY - rect.top - cameraRef.current.offsetY;

    // Check direct tap on Curator Guide NPC
    if (
      onTalkToGuide &&
      Math.hypot(clickX - GUIDE_NPC_POS.x, clickY - (GUIDE_NPC_POS.y - 12)) <= 36
    ) {
      onTalkToGuide();
      return;
    }

    for (const booth of booths) {
      const bx = booth.tileX * TILE_SIZE - 16;
      const by = booth.tileY * TILE_SIZE - 36;
      const bw = booth.widthTiles * TILE_SIZE + 32;
      const bh = booth.heightTiles * TILE_SIZE + 56;
      if (clickX >= bx && clickX <= bx + bw && clickY >= by && clickY <= by + bh) {
        onOpenBooth(booth);
        return;
      }
    }
  };

  return (
    <div ref={containerRef} className="relative h-full w-full select-none overflow-hidden bg-[#070911]">
      <canvas
        ref={canvasRef}
        onClick={handleCanvasClick}
        className="block h-full w-full cursor-pointer touch-none"
        aria-label="แผนที่นิทรรศการ 2D RPG 4 โซน"
      />
    </div>
  );
}
