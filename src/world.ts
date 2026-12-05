import * as THREE from 'three';
import RAPIER from '@dimforge/rapier3d-compat';
import {
  ARTIST_ROSTER,
  DOOR_HALF_WIDTH,
  DOOR_WORLD_POS,
  ITEMS,
  OFFICE_HALF_D,
  OFFICE_HALF_W,
  OFFICE_RANDOM_SPAWN_SPOTS,
  OUTDOOR_MAX_X,
  PLAYER_SPAWN,
  SHOPS,
} from './config';
import { ArtistRig, LoadedModels } from './entities';
import { getLang, getPosterData, getShopText, getSpotLabel, t } from './i18n';
import type { ItemId, LangCode, ShopDef } from './types';

export interface ItemPickupNode {
  id: ItemId;
  root: THREE.Group;
  model: THREE.Group;
  ring: THREE.Mesh;
  spawnPos: THREE.Vector3;
  spotIndex: number;
  available: boolean;
  respawnTimer: number;
}

export interface ShopNode {
  def: ShopDef;
  group: THREE.Group;
  lockedGroup: THREE.Group;
  zoneRing: THREE.Mesh;
  displayModels: THREE.Group[];
  collider: RAPIER.Collider;
  unlocked: boolean;
}

export interface OfficeWorld {
  physicsWorld: RAPIER.World;
  playerBody: RAPIER.RigidBody;
  playerCollider: RAPIER.Collider;
  charController: RAPIER.KinematicCharacterController;
  artistRigs: ArtistRig[];
  itemNodes: ItemPickupNode[];
  shopNodes: ShopNode[];
  walkableMeshes: THREE.Object3D[];
  moveTargetRing: THREE.Mesh;
  teleportPlayer: (x: number, y: number, z: number) => void;
  resetItems: () => void;
  randomizeItemSpot: (node: ItemPickupNode) => { pos: THREE.Vector3; label: string };
  randomizeAllOfficeItems: () => void;
  setPublisherLevel: (level: number) => void;
  setAwardsWon: (count: number) => void;
  setLanguage: (lang: LangCode) => void;
}

const CAPSULE_HALF_H = 0.28;
const CAPSULE_RADIUS = 0.30;
export const PLAYER_CENTER_OFFSET = CAPSULE_HALF_H + CAPSULE_RADIUS; // 0.58

function addStaticBoxCollider(
  world: RAPIER.World,
  cx: number,
  cy: number,
  cz: number,
  hx: number,
  hy: number,
  hz: number,
  rotY = 0,
): RAPIER.Collider {
  const rbDesc = RAPIER.RigidBodyDesc.fixed().setTranslation(cx, cy, cz);
  if (rotY !== 0) {
    const q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), rotY);
    rbDesc.setRotation({ x: q.x, y: q.y, z: q.z, w: q.w });
  }
  const rb = world.createRigidBody(rbDesc);
  const col = RAPIER.ColliderDesc.cuboid(hx, hy, hz);
  return world.createCollider(col, rb);
}

function wrapTextLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number, maxLines = 2): string[] {
  // Handle both CJK (char-by-char) and Latin (word-by-word) wrapping cleanly
  const hasSpaces = text.includes(' ');
  const tokens = hasSpaces ? text.split(' ') : Array.from(text);
  const sep = hasSpaces ? ' ' : '';
  const lines: string[] = [];
  let current = '';

  for (const tok of tokens) {
    const test = current ? `${current}${sep}${tok}` : tok;
    if (ctx.measureText(test).width <= maxWidth) {
      current = test;
    } else {
      if (current) lines.push(current);
      current = tok;
      if (lines.length === maxLines - 1) {
        // Put remaining into last line and shrink font later if needed
      }
    }
  }
  if (current) lines.push(current);
  if (lines.length > maxLines) {
    const merged = lines.slice(maxLines - 1).join(sep);
    return [...lines.slice(0, maxLines - 1), merged];
  }
  return lines;
}

type PosterMotif = 'clock' | 'editor' | 'goblin' | 'hiatus' | 'cat' | 'coffee' | 'ctrlz' | 'crown';

function drawPosterArtwork(ctx: CanvasRenderingContext2D, motif: PosterMotif, accent: string, accent2: string): void {
  const cx = 192;
  const cy = 248;

  // Comic starburst / speedlines behind artwork
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = accent;
  ctx.beginPath();
  for (let i = 0; i < 24; i++) {
    const angle = (i / 24) * Math.PI * 2;
    const r = i % 2 === 0 ? 116 : 86;
    const x = Math.cos(angle) * r;
    const y = Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = '#2c1d1b';
  ctx.stroke();

  // Inner pale stage circle
  ctx.fillStyle = '#fffdf8';
  ctx.beginPath();
  ctx.arc(0, 0, 74, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 4.5;
  ctx.stroke();

  if (motif === 'clock') {
    // Panicking Deadline Alarm Clock Mascot
    ctx.fillStyle = accent2;
    ctx.beginPath();
    ctx.arc(-44, -46, 18, 0, Math.PI * 2);
    ctx.arc(44, -46, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fff3bf';
    ctx.beginPath();
    ctx.arc(0, 4, 48, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Clock hands pointing to 11:59
    ctx.strokeStyle = '#c92a2a';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(0, 4);
    ctx.lineTo(-14, -22);
    ctx.moveTo(0, 4);
    ctx.lineTo(24, -10);
    ctx.stroke();
    // Sweat drop & shock eyes
    ctx.fillStyle = '#2c1d1b';
    ctx.beginPath();
    ctx.arc(-16, 18, 5, 0, Math.PI * 2);
    ctx.arc(16, 18, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#2c1d1b';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 32, 9, Math.PI, 0);
    ctx.stroke();
  } else if (motif === 'editor') {
    // Bossy Editor with glasses & giant paper stack
    ctx.fillStyle = '#ffe3ec';
    ctx.beginPath();
    ctx.arc(0, -4, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Hair swoop
    ctx.fillStyle = '#495057';
    ctx.beginPath();
    ctx.arc(0, -18, 42, Math.PI * 1.05, Math.PI * 1.95);
    ctx.fill();
    ctx.stroke();
    // Sparkling glasses
    ctx.fillStyle = '#e7f5ff';
    ctx.fillRect(-30, -12, 24, 16);
    ctx.fillRect(6, -12, 24, 16);
    ctx.strokeRect(-30, -12, 24, 16);
    ctx.strokeRect(6, -12, 24, 16);
    ctx.beginPath();
    ctx.moveTo(-6, -4);
    ctx.lineTo(6, -4);
    ctx.stroke();
    // Heart + paper stack
    ctx.fillStyle = '#ff5777';
    ctx.font = 'bold 28px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('♥', 44, -28);
    ctx.fillStyle = '#fff';
    ctx.fillRect(-36, 28, 72, 24);
    ctx.strokeRect(-36, 28, 72, 24);
  } else if (motif === 'goblin') {
    // Cute Green-Skinned Goblin Editor with red tie & flying manga pages
    ctx.fillStyle = '#8ce99a';
    ctx.beginPath();
    ctx.moveTo(-36, -6);
    ctx.lineTo(-64, -22);
    ctx.lineTo(-34, 14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(36, -6);
    ctx.lineTo(64, -22);
    ctx.lineTo(34, 14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, 40, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Fired-up eyes
    ctx.fillStyle = '#2c1d1b';
    ctx.beginPath();
    ctx.arc(-14, -4, 6, 0, Math.PI * 2);
    ctx.arc(14, -4, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffe066';
    ctx.beginPath();
    ctx.arc(-16, -6, 2.5, 0, Math.PI * 2);
    ctx.arc(12, -6, 2.5, 0, Math.PI * 2);
    ctx.fill();
    // Grin & tie
    ctx.beginPath();
    ctx.arc(0, 10, 14, 0.1 * Math.PI, 0.9 * Math.PI);
    ctx.stroke();
    ctx.fillStyle = '#ff5777';
    ctx.beginPath();
    ctx.moveTo(0, 36);
    ctx.lineTo(-10, 50);
    ctx.lineTo(0, 64);
    ctx.lineTo(10, 50);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (motif === 'hiatus') {
    // Warning sign + dramatic "HIATUS?!" tape
    ctx.fillStyle = '#ffe066';
    ctx.beginPath();
    ctx.moveTo(0, -50);
    ctx.lineTo(52, 40);
    ctx.lineTo(-52, 40);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#c92a2a';
    ctx.font = '900 54px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('!', 0, 8);
  } else if (motif === 'cat') {
    // Chubby Cat sitting proudly on a manga page
    ctx.fillStyle = '#fff';
    ctx.save();
    ctx.rotate(-0.12);
    ctx.fillRect(-48, 12, 96, 42);
    ctx.strokeRect(-48, 12, 96, 42);
    ctx.restore();
    // Cat ears & head
    ctx.fillStyle = '#ffd8a8';
    ctx.beginPath();
    ctx.moveTo(-34, -14);
    ctx.lineTo(-42, -52);
    ctx.lineTo(-10, -34);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(34, -14);
    ctx.lineTo(42, -52);
    ctx.lineTo(10, -34);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(0, -2, 42, 34, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Cute cat face
    ctx.fillStyle = '#2c1d1b';
    ctx.beginPath();
    ctx.arc(-15, -6, 5, 0, Math.PI * 2);
    ctx.arc(15, -6, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-8, 8);
    ctx.quadraticCurveTo(-4, 14, 0, 8);
    ctx.quadraticCurveTo(4, 14, 8, 8);
    ctx.stroke();
  } else if (motif === 'coffee') {
    // Heroic Steaming Iced Coffee Cup with lightning aura
    ctx.fillStyle = '#74c0fc';
    ctx.beginPath();
    ctx.moveTo(-30, -24);
    ctx.lineTo(30, -24);
    ctx.lineTo(22, 44);
    ctx.lineTo(-22, 44);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#6f4e37';
    ctx.fillRect(-25, -4, 50, 38);
    // Straw
    ctx.strokeStyle = '#ff5777';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(8, -24);
    ctx.lineTo(20, -54);
    ctx.stroke();
    // Lightning bolt
    ctx.fillStyle = '#ffe066';
    ctx.strokeStyle = '#2c1d1b';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(2, -16);
    ctx.lineTo(-10, 6);
    ctx.lineTo(0, 6);
    ctx.lineTo(-6, 26);
    ctx.lineTo(14, 0);
    ctx.lineTo(2, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (motif === 'ctrlz') {
    // Giant Flying Mechanical Keycap "Ctrl+Z"
    ctx.fillStyle = '#e7f5ff';
    ctx.beginPath();
    ctx.roundRect(-50, -34, 100, 68, 12);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.roundRect(-40, -26, 80, 48, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#1c7ed6';
    ctx.font = '900 26px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Ctrl+Z', 0, -2);
  } else {
    // Golden Crown & Fountain Pen Nib
    ctx.fillStyle = '#ffd43b';
    ctx.beginPath();
    ctx.moveTo(-42, 26);
    ctx.lineTo(-48, -24);
    ctx.lineTo(-18, 0);
    ctx.lineTo(0, -38);
    ctx.lineTo(18, 0);
    ctx.lineTo(48, -24);
    ctx.lineTo(42, 26);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ff5777';
    ctx.beginPath();
    ctx.arc(0, 8, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
}

function createMangaPosterTexture(
  posterIndex: number,
  bg: string,
  accent: string,
  accent2: string,
  motif: PosterMotif,
  lang: LangCode,
): THREE.CanvasTexture {
  const data = getPosterData(posterIndex, lang);
  const c = document.createElement('canvas');
  c.width = 384;
  c.height = 512;
  const ctx = c.getContext('2d')!;

  // Background fill + comic halftone dots
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 384, 512);
  ctx.fillStyle = 'rgba(44, 29, 27, 0.065)';
  for (let y = 16; y < 500; y += 16) {
    for (let x = 16; x < 370; x += 16) {
      ctx.beginPath();
      ctx.arc(x + ((y / 16) % 2) * 8, y, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Outer comic ink border
  ctx.strokeStyle = '#2c1d1b';
  ctx.lineWidth = 12;
  ctx.strokeRect(10, 10, 364, 492);

  // Artwork centerpiece
  drawPosterArtwork(ctx, motif, accent, accent2);

  // Top title banner
  ctx.fillStyle = '#fffdf8';
  ctx.fillRect(24, 24, 336, 98);
  ctx.lineWidth = 5;
  ctx.strokeStyle = '#2c1d1b';
  ctx.strokeRect(24, 24, 336, 98);

  const fontStack = '"Noto Sans TC", "Noto Sans JP", "WenQuanYi Zen Hei", sans-serif';
  ctx.fillStyle = '#2c1d1b';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  let fontSize = lang === 'en' ? 24 : 26;
  ctx.font = `900 ${fontSize}px ${fontStack}`;
  const lines = wrapTextLines(ctx, data.title, 312, 2);
  // Auto-fit if any line is wider than banner
  const widest = Math.max(...lines.map((l) => ctx.measureText(l).width));
  if (widest > 312) {
    fontSize = Math.max(16, Math.floor((fontSize * 308) / widest));
    ctx.font = `900 ${fontSize}px ${fontStack}`;
  }
  if (lines.length === 1) {
    ctx.fillText(lines[0], 192, 74);
  } else {
    ctx.fillText(lines[0], 192, 54);
    ctx.fillText(lines[1], 192, 92);
  }

  // Tilted Comic Tag Stamp (top-right corner)
  ctx.save();
  ctx.translate(318, 146);
  ctx.rotate(0.18);
  ctx.fillStyle = '#ff5777';
  ctx.beginPath();
  ctx.roundRect(-52, -20, 104, 40, 10);
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#2c1d1b';
  ctx.stroke();
  ctx.fillStyle = '#fffdf8';
  ctx.font = `900 18px ${fontStack}`;
  ctx.fillText(data.tag, 0, 1);
  ctx.restore();

  // Bottom Obi Strip (Manga volume belly-band!)
  ctx.fillStyle = accent2;
  ctx.fillRect(22, 396, 340, 92);
  ctx.lineWidth = 5;
  ctx.strokeStyle = '#2c1d1b';
  ctx.strokeRect(22, 396, 340, 92);

  ctx.fillStyle = '#fffdf8';
  ctx.font = `900 22px ${fontStack}`;
  ctx.fillText(data.subtitle, 192, 428);

  // Author credit pill
  ctx.fillStyle = '#2c1d1b';
  ctx.beginPath();
  ctx.roundRect(96, 450, 192, 28, 14);
  ctx.fill();
  ctx.fillStyle = '#ffe066';
  ctx.font = `800 16px ${fontStack}`;
  ctx.fillText(`★ ${data.author}`, 192, 465);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createCorkboardTexture(lang: LangCode): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 320;
  const ctx = c.getContext('2d')!;
  const fontStack = '"Noto Sans TC", "Noto Sans JP", "WenQuanYi Zen Hei", sans-serif';

  // Cork texture background
  ctx.fillStyle = '#d4a373';
  ctx.fillRect(0, 0, 512, 320);
  ctx.fillStyle = 'rgba(120, 74, 38, 0.14)';
  for (let i = 0; i < 240; i++) {
    const rx = (i * 73) % 512;
    const ry = (i * 41) % 320;
    ctx.fillRect(rx, ry, 4, 3);
  }

  // Wooden border
  ctx.strokeStyle = '#6f4e37';
  ctx.lineWidth = 18;
  ctx.strokeRect(9, 9, 494, 302);

  // Header strip
  ctx.fillStyle = '#fff3bf';
  ctx.fillRect(46, 22, 420, 38);
  ctx.strokeStyle = '#2c1d1b';
  ctx.lineWidth = 4;
  ctx.strokeRect(46, 22, 420, 38);
  ctx.fillStyle = '#2c1d1b';
  ctx.font = `900 20px ${fontStack}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(t('corkboardHeader', undefined, lang), 256, 42);

  // 4 pinned black-and-white manga manuscript pages!
  const pages = [
    { x: 40, y: 76, rot: -0.05, pinColor: '#ff5777', mark: 'OK!' },
    { x: 152, y: 80, rot: 0.04, pinColor: '#38c996', mark: '★' },
    { x: 266, y: 74, rot: -0.03, pinColor: '#5cc0ff', mark: 'FIX!' },
    { x: 378, y: 82, rot: 0.05, pinColor: '#ffbe3b', mark: '神回!' },
  ];

  for (const pg of pages) {
    ctx.save();
    ctx.translate(pg.x + 48, pg.y + 92);
    ctx.rotate(pg.rot);

    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.fillRect(-44, -84, 96, 178);

    // White manga paper
    ctx.fillStyle = '#fffdf8';
    ctx.fillRect(-48, -88, 96, 178);
    ctx.strokeStyle = '#2c1d1b';
    ctx.lineWidth = 3;
    ctx.strokeRect(-48, -88, 96, 178);

    // Comic panels inside manuscript
    ctx.lineWidth = 2;
    ctx.strokeRect(-40, -76, 80, 44);
    ctx.strokeRect(-40, -26, 37, 50);
    ctx.strokeRect(3, -26, 37, 50);
    ctx.strokeRect(-40, 32, 80, 48);

    // Sketch lines & speedlines
    ctx.strokeStyle = '#495057';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-36, -70);
    ctx.lineTo(34, -40);
    ctx.moveTo(-34, -40);
    ctx.lineTo(32, -68);
    ctx.arc(-21, -2, 11, 0, Math.PI * 2);
    ctx.stroke();

    // Red editor correction circle/stamp
    ctx.strokeStyle = '#e03131';
    ctx.fillStyle = '#e03131';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(16, 56, 18, 0, Math.PI * 2);
    ctx.stroke();
    ctx.font = `900 13px ${fontStack}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(pg.mark, 16, 57);

    // Pushpin at top
    ctx.fillStyle = pg.pinColor;
    ctx.strokeStyle = '#2c1d1b';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, -82, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createAwardPlaqueTexture(seasonNum: number, lang: LangCode): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 192;
  const ctx = c.getContext('2d')!;
  const fontStack = '"Noto Sans TC", "Noto Sans JP", "WenQuanYi Zen Hei", sans-serif';

  ctx.fillStyle = '#fff9db';
  ctx.fillRect(0, 0, 256, 192);
  ctx.strokeStyle = '#e67700';
  ctx.lineWidth = 12;
  ctx.strokeRect(8, 8, 240, 176);
  ctx.strokeStyle = '#2c1d1b';
  ctx.lineWidth = 4;
  ctx.strokeRect(18, 18, 220, 156);

  ctx.font = '56px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('🏆', 128, 76);

  ctx.fillStyle = '#2c1d1b';
  ctx.font = `900 22px ${fontStack}`;
  ctx.fillText(t('awardPlaqueTitle', { n: seasonNum }, lang), 128, 138);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSignboardTexture(line1: string, line2: string, bg: string, accent: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 160;
  const ctx = c.getContext('2d')!;
  const fontStack = '"Noto Sans TC", "Noto Sans JP", "WenQuanYi Zen Hei", sans-serif';
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 160);
  ctx.strokeStyle = '#3e2a28';
  ctx.lineWidth = 10;
  ctx.strokeRect(8, 8, 496, 144);

  ctx.fillStyle = accent;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  let f1 = 44;
  ctx.font = `900 ${f1}px ${fontStack}`;
  const w1 = ctx.measureText(line1).width;
  if (w1 > 460) {
    f1 = Math.max(26, Math.floor((f1 * 455) / w1));
    ctx.font = `900 ${f1}px ${fontStack}`;
  }
  ctx.fillText(line1, 256, 62);

  ctx.fillStyle = '#5c4b66';
  let f2 = 24;
  ctx.font = `800 ${f2}px ${fontStack}`;
  const w2 = ctx.measureText(line2).width;
  if (w2 > 460) {
    f2 = Math.max(16, Math.floor((f2 * 455) / w2));
    ctx.font = `800 ${f2}px ${fontStack}`;
  }
  ctx.fillText(line2, 256, 118);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function replaceMeshTexture(mesh: THREE.Mesh, newTex: THREE.CanvasTexture): void {
  const mat = mesh.material as THREE.MeshStandardMaterial;
  if (mat.map) {
    mat.map.dispose();
  }
  mat.map = newTex;
  mat.needsUpdate = true;
}

export async function buildOfficeWorld(scene: THREE.Scene, models: LoadedModels): Promise<OfficeWorld> {
  let currentLang: LangCode = getLang();

  const texLoader = new THREE.TextureLoader();
  const loadTex = (path: string, srgb: boolean, rx = 1, ry = 1): THREE.Texture => {
    const tLoaded = texLoader.load(path);
    if (srgb) tLoaded.colorSpace = THREE.SRGBColorSpace;
    tLoaded.wrapS = THREE.RepeatWrapping;
    tLoaded.wrapT = THREE.RepeatWrapping;
    tLoaded.repeat.set(rx, ry);
    return tLoaded;
  };

  const floorColor = loadTex('assets/textures/floor_wood.png', true, 6, 5);
  const floorNormal = loadTex('assets/textures/floor_wood_normal.png', false, 6, 5);
  const floorRough = loadTex('assets/textures/floor_wood_roughness.png', false, 6, 5);
  const wallTex = loadTex('assets/textures/wall_pastel.png', true, 6, 2);
  const sidewalkTex = loadTex('assets/textures/sidewalk_pastel.png', true, 4, 4);
  const rugTex = loadTex('assets/textures/rug_cozy.png', true, 1, 1);
  rugTex.wrapS = THREE.ClampToEdgeWrapping;
  rugTex.wrapT = THREE.ClampToEdgeWrapping;

  const hemi = new THREE.HemisphereLight(0xfff7f2, 0xe8d9ec, 1.95);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight(0xffeed8, 2.25);
  sun.position.set(11.0, 15.0, 10.5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.near = 1;
  sun.shadow.camera.far = 48;
  sun.shadow.camera.left = -16;
  sun.shadow.camera.right = 22;
  sun.shadow.camera.top = 13;
  sun.shadow.camera.bottom = -13;
  sun.shadow.bias = -0.0005;
  scene.add(sun);

  const fillLight = new THREE.DirectionalLight(0xd9d8ff, 0.95);
  fillLight.position.set(-9, 8, -7);
  scene.add(fillLight);

  const physicsWorld = new RAPIER.World({ x: 0, y: -22.0, z: 0 });
  const walkableMeshes: THREE.Object3D[] = [];

  // 1. Office Wooden Floor
  const floorGeo = new THREE.PlaneGeometry(OFFICE_HALF_W * 2, OFFICE_HALF_D * 2);
  const floorMat = new THREE.MeshStandardMaterial({
    map: floorColor,
    normalMap: floorNormal,
    roughnessMap: floorRough,
    roughness: 0.78,
    metalness: 0.02,
    color: 0xb69577,
  });
  const floorMesh = new THREE.Mesh(floorGeo, floorMat);
  floorMesh.rotation.x = -Math.PI / 2;
  floorMesh.receiveShadow = true;
  scene.add(floorMesh);
  walkableMeshes.push(floorMesh);

  // 2. Outdoor Pastel Cobblestone Plaza (East of Office)
  const outdoorW = OUTDOOR_MAX_X - OFFICE_HALF_W;
  const outdoorCenterX = OFFICE_HALF_W + outdoorW / 2;
  const outdoorFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(outdoorW + 0.4, OFFICE_HALF_D * 2 + 0.4),
    new THREE.MeshStandardMaterial({ map: sidewalkTex, roughness: 0.86 }),
  );
  outdoorFloor.rotation.x = -Math.PI / 2;
  outdoorFloor.position.set(outdoorCenterX, -0.005, 0);
  outdoorFloor.receiveShadow = true;
  scene.add(outdoorFloor);
  walkableMeshes.push(outdoorFloor);

  // Continuous physics ground
  const totalCenterX = (-OFFICE_HALF_W + OUTDOOR_MAX_X) / 2;
  const totalHalfW = (OUTDOOR_MAX_X + OFFICE_HALF_W) / 2 + 1;
  addStaticBoxCollider(physicsWorld, totalCenterX, -0.5, 0, totalHalfW, 0.5, OFFICE_HALF_D + 1);

  // Cozy central office rug
  const rugMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(4.6, 3.4),
    new THREE.MeshStandardMaterial({ map: rugTex, roughness: 0.92 }),
  );
  rugMesh.rotation.x = -Math.PI / 2;
  rugMesh.position.set(0, 0.012, 0.25);
  rugMesh.receiveShadow = true;
  scene.add(rugMesh);

  // Golden luxury carpet trim (Lv.4-5)
  const goldCarpetBorder = new THREE.Mesh(
    new THREE.PlaneGeometry(5.5, 4.1),
    new THREE.MeshStandardMaterial({ color: 0xffd166, roughness: 0.55, metalness: 0.15 }),
  );
  goldCarpetBorder.rotation.x = -Math.PI / 2;
  goldCarpetBorder.position.set(0, 0.008, 0.25);
  goldCarpetBorder.receiveShadow = true;
  scene.add(goldCarpetBorder);

  const matMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(1.5, 2.4),
    new THREE.MeshStandardMaterial({ color: 0xf7b2c4, roughness: 0.95 }),
  );
  matMesh.rotation.x = -Math.PI / 2;
  matMesh.position.set(DOOR_WORLD_POS[0], 0.015, DOOR_WORLD_POS[2]);
  matMesh.receiveShadow = true;
  scene.add(matMesh);

  // Office Walls
  const wallMat = new THREE.MeshStandardMaterial({ map: wallTex, roughness: 0.85, color: 0xd8cfc8 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xffe4c4, roughness: 0.55 });
  const outdoorCurbMat = new THREE.MeshStandardMaterial({ color: 0xd8d0f2, roughness: 0.72 });
  const wallH = 3.6;

  const northWall = new THREE.Mesh(new THREE.BoxGeometry(OFFICE_HALF_W * 2 + 0.4, wallH, 0.3), wallMat);
  northWall.position.set(0, wallH / 2, -OFFICE_HALF_D - 0.15);
  northWall.receiveShadow = true;
  scene.add(northWall);
  addStaticBoxCollider(physicsWorld, 0, 2, -OFFICE_HALF_D - 0.25, OFFICE_HALF_W + 0.5, 2.5, 0.25);

  const westWall = new THREE.Mesh(new THREE.BoxGeometry(0.3, wallH, OFFICE_HALF_D * 2 + 0.4), wallMat);
  westWall.position.set(-OFFICE_HALF_W - 0.15, wallH / 2, 0);
  westWall.receiveShadow = true;
  scene.add(westWall);
  addStaticBoxCollider(physicsWorld, -OFFICE_HALF_W - 0.25, 2, 0, 0.25, 2.5, OFFICE_HALF_D + 0.5);

  const eastSegLen = OFFICE_HALF_D - DOOR_HALF_WIDTH;
  const eastNorthZ = -(DOOR_HALF_WIDTH + eastSegLen / 2);
  const eastSouthZ = DOOR_HALF_WIDTH + eastSegLen / 2;

  const eastWallN = new THREE.Mesh(new THREE.BoxGeometry(0.3, wallH, eastSegLen), wallMat);
  eastWallN.position.set(OFFICE_HALF_W + 0.15, wallH / 2, eastNorthZ);
  eastWallN.receiveShadow = true;
  scene.add(eastWallN);
  addStaticBoxCollider(physicsWorld, OFFICE_HALF_W + 0.15, 2, eastNorthZ, 0.22, 2.5, eastSegLen / 2);

  const eastWallS = new THREE.Mesh(new THREE.BoxGeometry(0.3, wallH, eastSegLen), wallMat);
  eastWallS.position.set(OFFICE_HALF_W + 0.15, wallH / 2, eastSouthZ);
  eastWallS.receiveShadow = true;
  scene.add(eastWallS);
  addStaticBoxCollider(physicsWorld, OFFICE_HALF_W + 0.15, 2, eastSouthZ, 0.22, 2.5, eastSegLen / 2);

  const doorObj = models.doorFrame.clone(true);
  doorObj.position.set(DOOR_WORLD_POS[0] + 0.15, 0, DOOR_WORLD_POS[2]);
  doorObj.rotation.y = Math.PI / 2;
  scene.add(doorObj);

  const southRail = new THREE.Mesh(new THREE.BoxGeometry(OFFICE_HALF_W * 2 + 0.4, 0.45, 0.24), trimMat);
  southRail.position.set(0, 0.225, OFFICE_HALF_D + 0.12);
  southRail.receiveShadow = true;
  scene.add(southRail);
  addStaticBoxCollider(physicsWorld, 0, 2, OFFICE_HALF_D + 0.25, OFFICE_HALF_W + 0.5, 2.5, 0.25);

  const outNorthRail = new THREE.Mesh(new THREE.BoxGeometry(outdoorW + 0.4, 0.55, 0.28), outdoorCurbMat);
  outNorthRail.position.set(outdoorCenterX, 0.275, -OFFICE_HALF_D - 0.14);
  outNorthRail.receiveShadow = true;
  scene.add(outNorthRail);
  addStaticBoxCollider(physicsWorld, outdoorCenterX, 2, -OFFICE_HALF_D - 0.25, outdoorW / 2 + 0.5, 2.5, 0.25);

  const outSouthRail = new THREE.Mesh(new THREE.BoxGeometry(outdoorW + 0.4, 0.42, 0.28), outdoorCurbMat);
  outSouthRail.position.set(outdoorCenterX, 0.21, OFFICE_HALF_D + 0.14);
  outSouthRail.receiveShadow = true;
  scene.add(outSouthRail);
  addStaticBoxCollider(physicsWorld, outdoorCenterX, 2, OFFICE_HALF_D + 0.25, outdoorW / 2 + 0.5, 2.5, 0.25);

  const outEastRail = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.55, OFFICE_HALF_D * 2 + 0.4), outdoorCurbMat);
  outEastRail.position.set(OUTDOOR_MAX_X + 0.14, 0.275, 0);
  outEastRail.receiveShadow = true;
  scene.add(outEastRail);
  addStaticBoxCollider(physicsWorld, OUTDOOR_MAX_X + 0.25, 2, 0, 0.25, 2.5, OFFICE_HALF_D + 0.5);

  // Level-gated upgrade groups
  const lv1CabinGroup = new THREE.Group();
  const lv2Group = new THREE.Group();
  const lv3Group = new THREE.Group();
  const lv4Group = new THREE.Group();
  const lv5Group = new THREE.Group();
  scene.add(lv1CabinGroup, lv2Group, lv3Group, lv4Group, lv5Group);

  // Lv.1 Humble Cabin wooden framing
  const cabinWoodMat = new THREE.MeshStandardMaterial({ color: 0x8d6346, roughness: 0.9 });
  const cabinSign = new THREE.Mesh(
    new THREE.PlaneGeometry(2.5, 0.68),
    new THREE.MeshStandardMaterial({
      map: createSignboardTexture(t('cabinSign1', undefined, currentLang), t('cabinSign2', undefined, currentLang), '#f4e6d2', '#7a4b2a'),
      roughness: 0.6,
    }),
  );
  cabinSign.position.set(0, 2.85, -OFFICE_HALF_D + 0.04);
  lv1CabinGroup.add(cabinSign);

  for (const [px, pz] of [
    [-6.1, -5.8],
    [6.1, -5.8],
    [-6.1, 5.8],
    [6.1, 5.8],
  ] as Array<[number, number]>) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.26, 3.5, 0.26), cabinWoodMat);
    post.position.set(px, 1.75, pz);
    post.castShadow = true;
    lv1CabinGroup.add(post);
  }
  const cabinBeam = new THREE.Mesh(new THREE.BoxGeometry(12.4, 0.22, 0.22), cabinWoodMat);
  cabinBeam.position.set(0, 3.4, -5.8);
  lv1CabinGroup.add(cabinBeam);

  // =========================================================================
  // VISUAL IMPROVEMENT: Framed Quirky Manga Posters & Manuscript Corkboard!
  // =========================================================================
  const woodFrameMat = new THREE.MeshStandardMaterial({ color: 0x5c3d2e, roughness: 0.65 });
  const pastelFrameMat = new THREE.MeshStandardMaterial({ color: 0xff85a1, roughness: 0.45 });
  const goldFrameMat = new THREE.MeshStandardMaterial({ color: 0xffd43b, roughness: 0.25, metalness: 0.65 });

  interface PosterRecord {
    index: number;
    bg: string;
    accent: string;
    accent2: string;
    motif: PosterMotif;
    mesh: THREE.Mesh;
    frameMesh: THREE.Mesh;
    tier: number;
  }

  const posterSpecs: Array<{
    index: number;
    bg: string;
    accent: string;
    accent2: string;
    motif: PosterMotif;
    pos: [number, number, number];
    rotY: number;
    tier: number;
    scale?: number;
  }> = [
    // Always visible (Lv.1+) on North Back Wall so the office immediately feels like a manga studio!
    { index: 0, bg: '#ffe3ec', accent: '#ff85a1', accent2: '#e64980', motif: 'clock', pos: [-3.4, 2.25, -OFFICE_HALF_D + 0.05], rotY: 0, tier: 1 },
    { index: 1, bg: '#fff3bf', accent: '#ffd43b', accent2: '#f08c00', motif: 'editor', pos: [3.4, 2.25, -OFFICE_HALF_D + 0.05], rotY: 0, tier: 1 },
    // Lv.2+ Expansion Posters (North Center & West Wall)
    { index: 2, bg: '#d3f9d8', accent: '#51cf66', accent2: '#2b8a3e', motif: 'goblin', pos: [0.0, 2.15, -OFFICE_HALF_D + 0.05], rotY: 0, tier: 2, scale: 1.08 },
    { index: 3, bg: '#e7f5ff', accent: '#74c0fc', accent2: '#1c7ed6', motif: 'hiatus', pos: [-OFFICE_HALF_W + 0.05, 2.25, -3.5], rotY: Math.PI / 2, tier: 2 },
    // Lv.3+ Expansion Posters (North Far-Right & East Wall flanking door)
    { index: 4, bg: '#f3d9fa', accent: '#da77f2', accent2: '#7950f2', motif: 'cat', pos: [5.55, 2.25, -OFFICE_HALF_D + 0.05], rotY: 0, tier: 3 },
    { index: 5, bg: '#e3fafc', accent: '#3bc9db', accent2: '#0b7285', motif: 'coffee', pos: [OFFICE_HALF_W - 0.05, 2.25, -4.1], rotY: -Math.PI / 2, tier: 3 },
    // Lv.4+ Bestseller Hall Posters (West Wall South & East Wall South)
    { index: 6, bg: '#fff0f6', accent: '#f783ac', accent2: '#c2255c', motif: 'ctrlz', pos: [-OFFICE_HALF_W + 0.05, 2.25, 3.6], rotY: Math.PI / 2, tier: 4 },
    { index: 7, bg: '#fff9db', accent: '#fcc419', accent2: '#d9480f', motif: 'crown', pos: [OFFICE_HALF_W - 0.05, 2.25, 4.1], rotY: -Math.PI / 2, tier: 4 },
  ];

  const posterRecords: PosterRecord[] = [];
  for (const ps of posterSpecs) {
    const s = ps.scale ?? 1.0;
    const holder = new THREE.Group();
    holder.position.set(ps.pos[0], ps.pos[1], ps.pos[2]);
    holder.rotation.y = ps.rotY;

    // 3D Picture Frame backing
    const frameMesh = new THREE.Mesh(
      new THREE.BoxGeometry(1.32 * s, 1.72 * s, 0.05),
      ps.tier === 1 ? woodFrameMat : ps.tier >= 4 ? goldFrameMat : pastelFrameMat,
    );
    frameMesh.castShadow = true;
    holder.add(frameMesh);

    const pTex = createMangaPosterTexture(ps.index, ps.bg, ps.accent, ps.accent2, ps.motif, currentLang);
    const pMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(1.18 * s, 1.56 * s),
      new THREE.MeshStandardMaterial({ map: pTex, roughness: 0.42 }),
    );
    pMesh.position.z = 0.032;
    holder.add(pMesh);

    const parentGroup =
      ps.tier === 1 ? scene : ps.tier === 2 ? lv2Group : ps.tier === 3 ? lv3Group : lv4Group;
    parentGroup.add(holder);

    posterRecords.push({
      index: ps.index,
      bg: ps.bg,
      accent: ps.accent,
      accent2: ps.accent2,
      motif: ps.motif,
      mesh: pMesh,
      frameMesh,
      tier: ps.tier,
    });
  }

  // Pinned Manuscript & Storyboard Corkboard on West Wall (always visible from Lv.1!)
  const corkboardMesh = new THREE.Mesh(
    new THREE.BoxGeometry(2.55, 1.58, 0.06),
    new THREE.MeshStandardMaterial({
      map: createCorkboardTexture(currentLang),
      roughness: 0.72,
    }),
  );
  corkboardMesh.position.set(-OFFICE_HALF_W + 0.05, 2.25, 0.1);
  corkboardMesh.rotation.y = Math.PI / 2;
  corkboardMesh.castShadow = true;
  scene.add(corkboardMesh);

  // Seasonal Manga Award Wall Plaques (up to 4 plaques unlocked as player wins seasons!)
  const awardPlaques: Array<{ mesh: THREE.Mesh; holder: THREE.Group; seasonIndex: number }> = [];
  const plaquePositions: Array<[number, number, number, number]> = [
    [-5.45, 2.35, -OFFICE_HALF_D + 0.05, 0],
    [-1.75, 2.35, -OFFICE_HALF_D + 0.05, 0],
    [1.75, 2.35, -OFFICE_HALF_D + 0.05, 0],
    [7.25, 2.35, -OFFICE_HALF_D + 0.05, 0],
  ];
  plaquePositions.forEach(([px, py, pz, ry], idx) => {
    const holder = new THREE.Group();
    holder.position.set(px, py, pz);
    holder.rotation.y = ry;
    holder.visible = false;

    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.76, 0.05), goldFrameMat);
    holder.add(frame);

    const plaqueMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(0.88, 0.66),
      new THREE.MeshStandardMaterial({
        map: createAwardPlaqueTexture(idx + 1, currentLang),
        roughness: 0.3,
      }),
    );
    plaqueMesh.position.z = 0.032;
    holder.add(plaqueMesh);
    scene.add(holder);
    awardPlaques.push({ mesh: plaqueMesh, holder, seasonIndex: idx + 1 });
  });

  // Furniture helper with toggleable colliders
  const tierColliders: Record<number, RAPIER.Collider[]> = { 1: [], 2: [], 3: [], 4: [], 5: [] };
  const placeProp = (
    template: THREE.Group,
    x: number,
    z: number,
    rotY: number,
    colliderHalf?: [number, number, number],
    parent: THREE.Group | THREE.Scene = scene,
    tier = 1,
  ) => {
    const obj = template.clone(true);
    obj.position.set(x, 0, z);
    obj.rotation.y = rotY;
    parent.add(obj);
    if (colliderHalf) {
      const col = addStaticBoxCollider(
        physicsWorld,
        x,
        colliderHalf[1],
        z,
        colliderHalf[0],
        colliderHalf[1],
        colliderHalf[2],
        rotY,
      );
      if (tier >= 2) {
        tierColliders[tier].push(col);
      }
    }
    return obj;
  };

  // Tier 1 Starter Furniture
  placeProp(models.coffeeStation, 0.0, -5.65, 0, [0.78, 0.65, 0.45], scene, 1);
  placeProp(models.bookshelf, -6.2, -5.65, 0, [0.82, 1.1, 0.28], scene, 1);

  // Tier 2 Expansion Furniture
  placeProp(models.bookshelf, -7.95, 0.0, Math.PI / 2, [0.82, 1.1, 0.28], lv2Group, 2);
  placeProp(models.plant, -1.4, -5.75, 0, [0.28, 0.45, 0.28], lv2Group, 2);
  placeProp(models.plant, 1.4, -5.75, 0, [0.28, 0.45, 0.28], lv2Group, 2);

  // Tier 3 Expansion Furniture
  placeProp(models.fridge, 7.0, -5.65, 0, [0.92, 0.72, 0.40], lv3Group, 3);
  placeProp(models.catCorner, 7.25, 5.15, -Math.PI * 0.75, [0.65, 0.4, 0.65], lv3Group, 3);
  placeProp(models.plant, -7.8, 5.5, 0, [0.28, 0.45, 0.28], lv3Group, 3);

  // Tier 4 Golden Studio Upgrades
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xffd43b, roughness: 0.25, metalness: 0.65 });
  const pedMat = new THREE.MeshStandardMaterial({ color: 0xfff5e4, roughness: 0.5 });
  for (const [tx, tz] of [
    [-2.4, -5.85],
    [2.4, -5.85],
  ] as Array<[number, number]>) {
    const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 0.9, 16), pedMat);
    ped.position.set(tx, 0.45, tz);
    ped.castShadow = true;
    lv4Group.add(ped);

    const cup = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.38, 12), goldMat);
    cup.rotation.x = Math.PI;
    cup.position.set(tx, 1.12, tz);
    lv4Group.add(cup);

    const starTop = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), goldMat);
    starTop.position.set(tx, 1.42, tz);
    lv4Group.add(starTop);
  }
  const flagColors = [0xff6b86, 0xffbe3b, 0x4ccfa1, 0x5cc0ff, 0x9b84e8];
  for (let i = 0; i < 9; i++) {
    const flag = new THREE.Mesh(
      new THREE.ConeGeometry(0.22, 0.42, 3),
      new THREE.MeshStandardMaterial({ color: flagColors[i % flagColors.length], roughness: 0.5 }),
    );
    flag.rotation.x = Math.PI;
    flag.position.set(-5.6 + i * 1.4, 3.25, -OFFICE_HALF_D + 0.16);
    lv4Group.add(flag);
  }

  // Tier 5 Top-Tier Publishing House
  const topSign = new THREE.Mesh(
    new THREE.PlaneGeometry(3.8, 0.96),
    new THREE.MeshStandardMaterial({
      map: createSignboardTexture(t('topSign1', undefined, currentLang), t('topSign2', undefined, currentLang), '#fff9db', '#e67700'),
      roughness: 0.3,
    }),
  );
  topSign.position.set(0, 3.12, -OFFICE_HALF_D + 0.08);
  lv5Group.add(topSign);

  for (const px of [-7.8, 7.8]) {
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 3.6, 16), goldMat);
    pillar.position.set(px, 1.8, -OFFICE_HALF_D + 0.35);
    pillar.castShadow = true;
    lv5Group.add(pillar);
  }

  // Outdoor plants + expanding themed shops
  placeProp(models.plant, 9.5, -5.2, 0, [0.28, 0.45, 0.28], scene, 1);
  placeProp(models.plant, 9.5, 4.8, 0, [0.28, 0.45, 0.28], scene, 1);
  placeProp(models.plant, 23.0, 4.8, 0, [0.28, 0.45, 0.28], scene, 1);
  placeProp(models.streetLamp, 9.6, -4.4, 0, [0.24, 1.5, 0.24], scene, 1);
  placeProp(models.streetLamp, 23.1, -4.4, 0, [0.24, 1.5, 0.24], scene, 1);

  const shopNodes: ShopNode[] = [];
  const shopSignMeshes: Array<{ def: ShopDef; signMesh: THREE.Mesh; lockBoard: THREE.Mesh }> = [];

  for (const sDef of SHOPS) {
    const sText = getShopText(sDef.id, currentLang);
    const group = new THREE.Group();
    group.position.set(sDef.stallPos[0], sDef.stallPos[1], sDef.stallPos[2]);
    group.rotation.y = sDef.stallRotY;

    const stallMesh = models.shopStall.clone(true);
    if (sDef.tintColor !== 0xffffff) {
      const tint = new THREE.Color(sDef.tintColor);
      stallMesh.traverse((ch) => {
        if ((ch as THREE.Mesh).isMesh) {
          const m = ch as THREE.Mesh;
          if (m.name.endsWith('_Outline')) return;
          const orig = m.material as THREE.MeshStandardMaterial;
          if (orig && 'color' in orig && orig.color) {
            const mat = orig.clone();
            mat.color.lerp(tint, 0.42);
            m.material = mat;
          }
        }
      });
    }
    group.add(stallMesh);

    const signTex = createSignboardTexture(sText.signLine1, sText.signLine2, sDef.signBg, sDef.signAccent);
    const signMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(2.45, 0.54),
      new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.35 }),
    );
    signMesh.position.set(0, 3.16, 0.72);
    group.add(signMesh);

    const displayModels: THREE.Group[] = [];
    const count = sDef.itemIds.length;
    sDef.itemIds.forEach((itemId, idx) => {
      const m = models.items[itemId].clone(true);
      m.scale.setScalar(1.22);
      const offsetX = count === 1 ? 0 : (idx - (count - 1) / 2) * 0.85;
      m.position.set(offsetX, 1.28, 0.55);
      group.add(m);
      displayModels.push(m);
    });

    scene.add(group);

    // Locked "Coming Soon" placeholder sign
    const lockedGroup = new THREE.Group();
    lockedGroup.position.set(sDef.stallPos[0], 0, sDef.stallPos[2]);
    lockedGroup.rotation.y = sDef.stallRotY;
    const postMat = new THREE.MeshStandardMaterial({ color: 0x8d6e63, roughness: 0.85 });
    for (const px of [-0.9, 0.9]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.4, 10), postMat);
      post.position.set(px, 0.7, 0);
      post.castShadow = true;
      lockedGroup.add(post);
    }
    const lockSignTex = createSignboardTexture(
      `🚧 ${sText.shortName}`,
      t('shopLockedSub', { lv: sDef.unlockLevel }, currentLang),
      '#f1edeb',
      '#6f5653',
    );
    const lockBoard = new THREE.Mesh(
      new THREE.BoxGeometry(2.3, 0.78, 0.12),
      new THREE.MeshStandardMaterial({ map: lockSignTex, roughness: 0.6 }),
    );
    lockBoard.position.set(0, 1.25, 0);
    lockBoard.castShadow = true;
    lockedGroup.add(lockBoard);
    scene.add(lockedGroup);

    shopSignMeshes.push({ def: sDef, signMesh, lockBoard });

    const zoneRing = new THREE.Mesh(
      new THREE.RingGeometry(0.75, 0.98, 32),
      new THREE.MeshBasicMaterial({
        color: sDef.ringColor,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.85,
      }),
    );
    zoneRing.rotation.x = -Math.PI / 2;
    zoneRing.position.set(sDef.interactPos[0], 0.03, sDef.interactPos[2]);
    scene.add(zoneRing);

    const collider = addStaticBoxCollider(
      physicsWorld,
      sDef.stallPos[0],
      1.4,
      sDef.stallPos[2],
      1.85,
      1.4,
      1.05,
      sDef.stallRotY,
    );

    shopNodes.push({
      def: sDef,
      group,
      lockedGroup,
      zoneRing,
      displayModels,
      collider,
      unlocked: sDef.unlockLevel <= 1,
    });
  }

  // All 5 Artist Workstations + Tier-controlled Colliders
  const artistRigs: ArtistRig[] = [];
  const artistDeskColliders: Array<{ unlockLevel: number; colliders: RAPIER.Collider[] }> = [];

  for (let i = 0; i < ARTIST_ROSTER.length; i++) {
    const def = ARTIST_ROSTER[i];
    const artistTemplate = models.artists[def.variant];
    const catTemplate = def.variant === 4 ? models.cat : null;
    const isExtraRookie = i === 4;
    const rig = new ArtistRig(
      artistTemplate,
      models.desk,
      models.mangaStack,
      catTemplate,
      def.deskPos,
      def.deskRotY,
      isExtraRookie,
    );
    scene.add(rig.root);
    artistRigs.push(rig);

    const dx = def.deskPos[0];
    const dz = def.deskPos[2];
    const deskCol = addStaticBoxCollider(physicsWorld, dx, 0.65, dz, 0.90, 0.65, 0.55, def.deskRotY);
    const chairLocal = new THREE.Vector3(0, 0, -0.78).applyAxisAngle(new THREE.Vector3(0, 1, 0), def.deskRotY);
    const chairCol = addStaticBoxCollider(
      physicsWorld,
      dx + chairLocal.x,
      0.55,
      dz + chairLocal.z,
      0.34,
      0.55,
      0.34,
      def.deskRotY,
    );
    artistDeskColliders.push({ unlockLevel: def.unlockLevel, colliders: [deskCol, chairCol] });
  }

  // Free Office Collectible Item Pedestals
  const itemNodes: ItemPickupNode[] = [];
  let initSpotIdx = 0;
  for (const id of Object.keys(ITEMS) as ItemId[]) {
    const def = ITEMS[id];
    if (def.source !== 'office') continue;

    const spot = OFFICE_RANDOM_SPAWN_SPOTS[initSpotIdx % OFFICE_RANDOM_SPAWN_SPOTS.length];
    const root = new THREE.Group();
    root.position.set(spot.pos[0], spot.pos[1], spot.pos[2]);

    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.32, 0.46, 28),
      new THREE.MeshBasicMaterial({
        color: def.glowColor,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.78,
      }),
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.025;
    root.add(ring);

    const model = models.items[id].clone(true);
    model.scale.setScalar(1.35);
    model.position.y = 0.48;
    root.add(model);

    scene.add(root);
    itemNodes.push({
      id,
      root,
      model,
      ring,
      spawnPos: new THREE.Vector3(...spot.pos),
      spotIndex: initSpotIdx,
      available: true,
      respawnTimer: 0,
    });
    initSpotIdx += 1;
  }

  const moveTargetRing = new THREE.Mesh(
    new THREE.RingGeometry(0.22, 0.36, 24),
    new THREE.MeshBasicMaterial({
      color: 0x38c996,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.85,
    }),
  );
  moveTargetRing.rotation.x = -Math.PI / 2;
  moveTargetRing.position.y = 0.04;
  moveTargetRing.visible = false;
  scene.add(moveTargetRing);

  const playerBody = physicsWorld.createRigidBody(
    RAPIER.RigidBodyDesc.kinematicPositionBased().setTranslation(
      PLAYER_SPAWN[0],
      PLAYER_SPAWN[1] + PLAYER_CENTER_OFFSET,
      PLAYER_SPAWN[2],
    ),
  );
  const playerCollider = physicsWorld.createCollider(
    RAPIER.ColliderDesc.capsule(CAPSULE_HALF_H, CAPSULE_RADIUS),
    playerBody,
  );
  const charController = physicsWorld.createCharacterController(0.03);
  charController.enableAutostep(0.30, 0.20, true);
  charController.enableSnapToGround(0.22);

  const teleportPlayer = (x: number, y: number, z: number) => {
    const ty = y + PLAYER_CENTER_OFFSET;
    playerBody.setTranslation({ x, y: ty, z }, true);
    playerBody.setNextKinematicTranslation({ x, y: ty, z });
  };

  const randomizeItemSpot = (node: ItemPickupNode): { pos: THREE.Vector3; label: string } => {
    const occupied = new Set<number>();
    for (const other of itemNodes) {
      if (other !== node) occupied.add(other.spotIndex);
    }
    const candidates: number[] = [];
    for (let i = 0; i < OFFICE_RANDOM_SPAWN_SPOTS.length; i++) {
      if (!occupied.has(i) && i !== node.spotIndex) {
        candidates.push(i);
      }
    }
    const chosenIdx =
      candidates.length > 0
        ? candidates[Math.floor(Math.random() * candidates.length)]
        : Math.floor(Math.random() * OFFICE_RANDOM_SPAWN_SPOTS.length);
    const spot = OFFICE_RANDOM_SPAWN_SPOTS[chosenIdx];
    node.spotIndex = chosenIdx;
    node.spawnPos.set(spot.pos[0], spot.pos[1], spot.pos[2]);
    node.root.position.set(spot.pos[0], spot.pos[1], spot.pos[2]);
    return { pos: node.spawnPos.clone(), label: getSpotLabel(chosenIdx, currentLang) };
  };

  const randomizeAllOfficeItems = () => {
    const indices = OFFICE_RANDOM_SPAWN_SPOTS.map((_, i) => i);
    for (let i = indices.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [indices[i], indices[j]] = [indices[j], indices[i]];
    }
    itemNodes.forEach((node, idx) => {
      const chosenIdx = indices[idx % indices.length];
      const spot = OFFICE_RANDOM_SPAWN_SPOTS[chosenIdx];
      node.spotIndex = chosenIdx;
      node.spawnPos.set(spot.pos[0], spot.pos[1], spot.pos[2]);
      node.root.position.set(spot.pos[0], spot.pos[1], spot.pos[2]);
    });
  };

  const resetItems = () => {
    randomizeAllOfficeItems();
    for (const node of itemNodes) {
      node.available = true;
      node.respawnTimer = 0;
      node.model.visible = true;
      node.ring.visible = true;
    }
  };

  const setPublisherLevel = (level: number) => {
    lv1CabinGroup.visible = level === 1;
    lv2Group.visible = level >= 2;
    lv3Group.visible = level >= 3;
    lv4Group.visible = level >= 4;
    lv5Group.visible = level >= 5;

    // Upgrade poster frames as publisher grows!
    for (const pr of posterRecords) {
      if (level >= 4) {
        pr.frameMesh.material = goldFrameMat;
      } else if (level >= 2) {
        pr.frameMesh.material = pastelFrameMat;
      } else {
        pr.frameMesh.material = woodFrameMat;
      }
    }

    if (level === 1) {
      floorMat.color.setHex(0xb49274);
      wallMat.color.setHex(0xd6cbc3);
      rugMesh.scale.set(0.55, 0.55, 1);
      goldCarpetBorder.visible = false;
    } else if (level === 2) {
      floorMat.color.setHex(0xdac1a4);
      wallMat.color.setHex(0xede2da);
      rugMesh.scale.set(0.85, 0.85, 1);
      goldCarpetBorder.visible = false;
    } else if (level === 3) {
      floorMat.color.setHex(0xf2dfcb);
      wallMat.color.setHex(0xfaf2ec);
      rugMesh.scale.set(1.0, 1.0, 1);
      goldCarpetBorder.visible = false;
    } else if (level === 4) {
      floorMat.color.setHex(0xfff4e6);
      wallMat.color.setHex(0xffffff);
      rugMesh.scale.set(1.12, 1.12, 1);
      goldCarpetBorder.visible = true;
    } else {
      floorMat.color.setHex(0xffffff);
      wallMat.color.setHex(0xffffff);
      rugMesh.scale.set(1.18, 1.18, 1);
      goldCarpetBorder.visible = true;
    }

    for (const tTier of [2, 3, 4, 5]) {
      for (const col of tierColliders[tTier]) {
        col.setEnabled(level >= tTier);
      }
    }

    for (let i = 0; i < ARTIST_ROSTER.length; i++) {
      const unlocked = level >= artistDeskColliders[i].unlockLevel;
      artistRigs[i].root.visible = unlocked;
      for (const col of artistDeskColliders[i].colliders) {
        col.setEnabled(unlocked);
      }
    }

    for (const s of shopNodes) {
      const unlocked = level >= s.def.unlockLevel;
      s.unlocked = unlocked;
      s.group.visible = unlocked;
      s.zoneRing.visible = unlocked;
      s.lockedGroup.visible = !unlocked;
      s.collider.setEnabled(unlocked);
    }
  };

  const setAwardsWon = (count: number) => {
    for (let i = 0; i < awardPlaques.length; i++) {
      awardPlaques[i].holder.visible = i < count;
    }
  };

  const setLanguage = (lang: LangCode) => {
    currentLang = lang;
    for (const pr of posterRecords) {
      replaceMeshTexture(
        pr.mesh,
        createMangaPosterTexture(pr.index, pr.bg, pr.accent, pr.accent2, pr.motif, lang),
      );
    }
    replaceMeshTexture(corkboardMesh, createCorkboardTexture(lang));
    replaceMeshTexture(
      cabinSign,
      createSignboardTexture(t('cabinSign1', undefined, lang), t('cabinSign2', undefined, lang), '#f4e6d2', '#7a4b2a'),
    );
    replaceMeshTexture(
      topSign,
      createSignboardTexture(t('topSign1', undefined, lang), t('topSign2', undefined, lang), '#fff9db', '#e67700'),
    );
    for (const ap of awardPlaques) {
      replaceMeshTexture(ap.mesh, createAwardPlaqueTexture(ap.seasonIndex, lang));
    }
    for (const sm of shopSignMeshes) {
      const sText = getShopText(sm.def.id, lang);
      replaceMeshTexture(
        sm.signMesh,
        createSignboardTexture(sText.signLine1, sText.signLine2, sm.def.signBg, sm.def.signAccent),
      );
      replaceMeshTexture(
        sm.lockBoard,
        createSignboardTexture(
          `🚧 ${sText.shortName}`,
          t('shopLockedSub', { lv: sm.def.unlockLevel }, lang),
          '#f1edeb',
          '#6f5653',
        ),
      );
    }
  };

  setPublisherLevel(1);
  setAwardsWon(0);

  return {
    physicsWorld,
    playerBody,
    playerCollider,
    charController,
    artistRigs,
    itemNodes,
    shopNodes,
    walkableMeshes,
    moveTargetRing,
    teleportPlayer,
    resetItems,
    randomizeItemSpot,
    randomizeAllOfficeItems,
    setPublisherLevel,
    setAwardsWon,
    setLanguage,
  };
}
