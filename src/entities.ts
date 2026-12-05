import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { ARTIST_ROSTER, ITEMS, getStrengthInfo } from './config';
import type { ArtistRuntime, ItemId } from './types';

export interface LoadedModels {
  goblin: THREE.Group;
  desk: THREE.Group;
  artists: Record<number, THREE.Group>;
  coffeeStation: THREE.Group;
  bookshelf: THREE.Group;
  fridge: THREE.Group;
  catCorner: THREE.Group;
  plant: THREE.Group;
  cat: THREE.Group;
  mangaStack: THREE.Group;
  shopStall: THREE.Group;
  doorFrame: THREE.Group;
  streetLamp: THREE.Group;
  items: Record<ItemId, THREE.Group>;
}

const OUTLINE_COLOR = new THREE.Color(0x3e2a28);

function createOutlineMaterial(thickness: number): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    side: THREE.BackSide,
    uniforms: {
      uColor: { value: OUTLINE_COLOR },
      uThickness: { value: thickness },
    },
    vertexShader: `
      uniform float uThickness;
      void main() {
        vec3 displaced = position + normalize(normal) * uThickness;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(displaced, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      void main() {
        gl_FragColor = vec4(uColor, 1.0);
      }
    `,
  });
}

function addSoftOutlines(root: THREE.Group, thickness = 0.014): void {
  const outlineMat = createOutlineMaterial(thickness);
  const targets: THREE.Mesh[] = [];
  root.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      const m = child as THREE.Mesh;
      const n = m.name.toLowerCase();
      if (
        n.includes('aura') ||
        n.includes('shine') ||
        n.includes('eyedot') ||
        n.includes('vein') ||
        n.includes('bulb') ||
        n.includes('lantern') ||
        n.includes('exitbox') ||
        n.includes('brow') ||
        n.includes('pupil') ||
        n.includes('mouth') ||
        n.includes('tooth') ||
        n.includes('angryeye') ||
        n.includes('pec')
      ) {
        return;
      }
      targets.push(m);
    }
  });
  for (const mesh of targets) {
    const outline = new THREE.Mesh(mesh.geometry, outlineMat);
    outline.name = `${mesh.name}_Outline`;
    outline.castShadow = false;
    outline.receiveShadow = false;
    mesh.add(outline);
  }
}

function prepModel(root: THREE.Group, outlineThickness = 0): THREE.Group {
  root.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      const mesh = child as THREE.Mesh;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
    }
  });
  if (outlineThickness > 0) {
    addSoftOutlines(root, outlineThickness);
  }
  return root;
}

export async function loadAllModels(): Promise<LoadedModels> {
  const loader = new GLTFLoader();
  const load = async (url: string, outlineThickness = 0): Promise<THREE.Group> => {
    const gltf = await loader.loadAsync(url);
    return prepModel(gltf.scene, outlineThickness);
  };

  const [
    goblin,
    desk,
    a1,
    a2,
    a3,
    a4,
    coffeeStation,
    bookshelf,
    fridge,
    catCorner,
    plant,
    cat,
    mangaStack,
    shopStall,
    doorFrame,
    streetLamp,
    coffee,
    stylus,
    duck,
    tape,
    energy,
    cattoy,
    matcha,
    chips,
    goldpen,
    keycap,
    eyemask,
    crystal,
  ] = await Promise.all([
    load('assets/models/goblin.glb', 0.014),
    load('assets/models/desk.glb', 0.008),
    load('assets/models/artist_1.glb', 0.015),
    load('assets/models/artist_2.glb', 0.015),
    load('assets/models/artist_3.glb', 0.015),
    load('assets/models/artist_4.glb', 0.015),
    load('assets/models/furniture_coffee.glb', 0.008),
    load('assets/models/furniture_bookshelf.glb', 0.008),
    load('assets/models/furniture_fridge.glb', 0.008),
    load('assets/models/furniture_catcorner.glb', 0.008),
    load('assets/models/plant.glb', 0.008),
    load('assets/models/cat.glb', 0.012),
    load('assets/models/manga_stack.glb', 0.008),
    load('assets/models/shop_stall.glb', 0.014),
    load('assets/models/door_frame.glb', 0.01),
    load('assets/models/street_lamp.glb', 0.01),
    load(ITEMS.coffee.modelFile, 0.008),
    load(ITEMS.stylus.modelFile, 0.008),
    load(ITEMS.duck.modelFile, 0.008),
    load(ITEMS.tape.modelFile, 0.008),
    load(ITEMS.energy.modelFile, 0.008),
    load(ITEMS.cattoy.modelFile, 0.008),
    load(ITEMS.matcha.modelFile, 0.008),
    load(ITEMS.chips.modelFile, 0.008),
    load(ITEMS.goldpen.modelFile, 0.008),
    load(ITEMS.keycap.modelFile, 0.008),
    load(ITEMS.eyemask.modelFile, 0.008),
    load(ITEMS.crystal.modelFile, 0.008),
  ]);

  return {
    goblin,
    desk,
    artists: { 1: a1, 2: a2, 3: a3, 4: a4 },
    coffeeStation,
    bookshelf,
    fridge,
    catCorner,
    plant,
    cat,
    mangaStack,
    shopStall,
    doorFrame,
    streetLamp,
    items: {
      coffee,
      stylus,
      duck,
      tape,
      energy,
      cattoy,
      matcha,
      chips,
      goldpen,
      keycap,
      eyemask,
      crystal,
    },
  };
}

export class GoblinRig {
  public readonly root: THREE.Group;
  private bodyGroup: THREE.Object3D | null;
  private torso: THREE.Object3D | null;
  private head: THREE.Object3D | null;
  private armL: THREE.Object3D | null;
  private armR: THREE.Object3D | null;
  private legL: THREE.Object3D | null;
  private legR: THREE.Object3D | null;
  private muscleChest: THREE.Object3D | null;
  private muscleArmL: THREE.Object3D | null;
  private muscleArmR: THREE.Object3D | null;
  private powerAura: THREE.Object3D | null;
  private spikyClub: THREE.Object3D | null;
  public readonly heldAnchor: THREE.Object3D;

  // Calm vs Scary face parts
  private calmFaceParts: THREE.Object3D[] = [];
  private scaryFaceParts: THREE.Object3D[] = [];
  private scaryExpression = false;

  private fireLight: THREE.PointLight;
  private fireAuraRing: THREE.Mesh;

  private walkPhase = 0;
  private flexTimer = 0;
  private bruteTimer = 0;
  private currentScale = 1;
  private currentMuscle = 0;
  private heldMesh: THREE.Group | null = null;
  private tmpClubPos = new THREE.Vector3();

  constructor(model: THREE.Group) {
    this.root = new THREE.Group();
    this.root.add(model);

    this.bodyGroup = model.getObjectByName('BodyGroup') ?? null;
    this.torso = model.getObjectByName('TorsoPivot') ?? null;
    this.head = model.getObjectByName('HeadPivot') ?? null;
    this.armL = model.getObjectByName('ArmLPivot') ?? null;
    this.armR = model.getObjectByName('ArmRPivot') ?? null;
    this.legL = model.getObjectByName('LegLPivot') ?? null;
    this.legR = model.getObjectByName('LegRPivot') ?? null;
    this.muscleChest = model.getObjectByName('MuscleChest') ?? null;
    this.muscleArmL = model.getObjectByName('MuscleArmL') ?? null;
    this.muscleArmR = model.getObjectByName('MuscleArmR') ?? null;
    this.powerAura = model.getObjectByName('PowerAura') ?? null;
    this.spikyClub = model.getObjectByName('SpikyClub') ?? null;

    // Collect calm vs scary expression nodes
    const calmNames = [
      'CalmBrow_L',
      'CalmBrow_R',
      'CalmMouth',
      'CalmPupil_L',
      'CalmPupil_R',
      'EyeShine_L',
      'EyeShine_R',
    ];
    for (const n of calmNames) {
      const obj = model.getObjectByName(n);
      if (obj) this.calmFaceParts.push(obj);
    }

    const scaryNames = [
      'Brow_L',
      'Brow_R',
      'MouthBack',
      'Tooth_0',
      'Tooth_1',
      'Tooth_2',
      'Tooth_3',
      'Tooth_4',
      'Vein1',
      'Vein2',
      'AngryEye_L',
      'AngryEye_R',
      'Pupil_L',
      'Pupil_R',
    ];
    for (const n of scaryNames) {
      const obj = model.getObjectByName(n);
      if (obj) this.scaryFaceParts.push(obj);
    }

    // Keep male chest flat (disable protruding pecs)
    if (this.muscleChest) {
      this.muscleChest.visible = false;
    }

    const anchor = model.getObjectByName('HeldAnchor');
    if (anchor) {
      this.heldAnchor = anchor;
    } else {
      this.heldAnchor = new THREE.Group();
      this.heldAnchor.position.set(0.35, 0.55, 0.25);
      this.root.add(this.heldAnchor);
    }

    this.fireLight = new THREE.PointLight(0xff6b1a, 0, 7.5, 1.6);
    this.fireLight.position.set(0, 1.15, 0.2);
    this.root.add(this.fireLight);

    this.fireAuraRing = new THREE.Mesh(
      new THREE.RingGeometry(0.45, 0.92, 28),
      new THREE.MeshBasicMaterial({
        color: 0xff5a1f,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    this.fireAuraRing.rotation.x = -Math.PI / 2;
    this.fireAuraRing.position.y = 0.05;
    this.root.add(this.fireAuraRing);

    this.setRageExpression(false);
    this.applyStrengthImmediate(1);
  }

  public setRageExpression(scary: boolean): void {
    this.scaryExpression = scary;
    for (const obj of this.calmFaceParts) {
      obj.visible = !scary;
    }
    for (const obj of this.scaryFaceParts) {
      obj.visible = scary;
    }
  }

  public isScaryMode(): boolean {
    return this.scaryExpression;
  }

  public triggerFlex(): void {
    this.flexTimer = 0.85;
  }

  public triggerBruteSlam(): void {
    this.bruteTimer = 1.25;
    this.flexTimer = 0.7;
  }

  public isRaging(): boolean {
    return this.bruteTimer > 0 || this.scaryExpression;
  }

  public getClubTipWorldPos(): THREE.Vector3 {
    if (this.spikyClub) {
      this.tmpClubPos.set(0, 0.65, 0);
      return this.spikyClub.localToWorld(this.tmpClubPos);
    }
    return this.root.position.clone().add(new THREE.Vector3(-0.4, 1.0, 0.2));
  }

  public applyStrengthImmediate(level: number): void {
    const info = getStrengthInfo(level);
    this.currentScale = info.scale;
    this.currentMuscle = info.muscle;
    this.updateMuscleVisuals(level, 0);
  }

  public setHeldItem(itemTemplate: THREE.Group | null): void {
    if (this.heldMesh) {
      this.heldAnchor.remove(this.heldMesh);
      this.heldMesh = null;
    }
    if (itemTemplate) {
      this.heldMesh = itemTemplate.clone(true);
      this.heldMesh.scale.setScalar(0.85);
      this.heldMesh.position.set(0, -0.05, 0.08);
      this.heldAnchor.add(this.heldMesh);
    }
  }

  private updateMuscleVisuals(level: number, dt: number): void {
    const info = getStrengthInfo(level);
    const lerpSpeed = dt > 0 ? Math.min(1, dt * 6) : 1;
    this.currentScale += (info.scale - this.currentScale) * lerpSpeed;
    this.currentMuscle += (info.muscle - this.currentMuscle) * lerpSpeed;

    const flexBoost = this.flexTimer > 0 ? Math.sin((this.flexTimer / 0.85) * Math.PI) * 0.12 : 0;
    const rageBoost = this.scaryExpression ? 0.14 : this.bruteTimer > 0 ? Math.sin((this.bruteTimer / 1.25) * Math.PI) * 0.12 : 0;
    const s = this.currentScale + flexBoost + rageBoost;
    this.root.scale.set(s, s, s);

    if (this.torso) {
      // Keep male torso silhouette slim & natural (slight shoulder breadth, flat chest)
      const bulkX = 1 + this.currentMuscle * 0.14;
      const bulkZ = 1 + this.currentMuscle * 0.04;
      this.torso.scale.set(bulkX, 1, bulkZ);
    }
    // Always keep MuscleChest hidden so male goblin chest stays naturally flat!
    if (this.muscleChest) {
      this.muscleChest.visible = false;
    }
    const showArmMuscles = this.currentMuscle > 0.25;
    if (this.muscleArmL) {
      this.muscleArmL.visible = showArmMuscles;
      const am = 0.55 + this.currentMuscle * 0.35;
      this.muscleArmL.scale.set(am, am, am);
    }
    if (this.muscleArmR) {
      this.muscleArmR.visible = showArmMuscles;
      const am = 0.55 + this.currentMuscle * 0.35;
      this.muscleArmR.scale.set(am, am, am);
    }
    if (this.powerAura) {
      this.powerAura.visible = this.scaryExpression || this.bruteTimer > 0;
      const auraPulse = 1 + Math.sin(performance.now() * 0.015) * 0.12 + flexBoost;
      this.powerAura.scale.set(auraPulse, 1, auraPulse);
      this.powerAura.rotation.y += dt * (this.scaryExpression ? 8.0 : 4.0);
    }
  }

  public update(dt: number, speed: number, grounded: boolean, strengthLevel: number, elapsed: number): void {
    if (this.flexTimer > 0) {
      this.flexTimer = Math.max(0, this.flexTimer - dt);
    }
    if (this.bruteTimer > 0) {
      this.bruteTimer = Math.max(0, this.bruteTimer - dt);
    }
    this.updateMuscleVisuals(strengthLevel, dt);

    const ringMat = this.fireAuraRing.material as THREE.MeshBasicMaterial;
    if (this.bruteTimer > 0) {
      const k = Math.min(1, this.bruteTimer / 0.55);
      this.fireLight.intensity = (6.8 + Math.sin(elapsed * 32) * 2.0) * k;
      ringMat.opacity = 0.88 * k;
      const rScale = 1.0 + (1 - k) * 0.6 + Math.sin(elapsed * 22) * 0.08;
      this.fireAuraRing.scale.setScalar(rScale);
      this.fireAuraRing.rotation.z += dt * 5.0;
    } else if (this.scaryExpression) {
      this.fireLight.intensity = 3.2 + Math.sin(elapsed * 18) * 1.1;
      ringMat.opacity = 0.55 + Math.sin(elapsed * 14) * 0.16;
      this.fireAuraRing.scale.setScalar(0.95 + Math.sin(elapsed * 16) * 0.08);
      this.fireAuraRing.rotation.z += dt * 3.5;
    } else {
      this.fireLight.intensity = 0;
      ringMat.opacity = 0;
    }

    const moving = speed > 0.35;
    if (moving && grounded) {
      this.walkPhase += dt * Math.max(8, speed * 2.1);
    }

    const swing = moving ? Math.sin(this.walkPhase) * 0.72 : 0;
    const bounce = moving && grounded ? Math.abs(Math.sin(this.walkPhase)) * 0.06 : Math.sin(elapsed * 3.0) * 0.015;

    if (this.bodyGroup) {
      this.bodyGroup.position.y = 0.42 + bounce;
    }
    if (this.legL) this.legL.rotation.x = swing;
    if (this.legR) this.legR.rotation.x = -swing;

    if (this.bruteTimer > 0.35) {
      const p = 1 - (this.bruteTimer - 0.35) / 0.9;
      const slamAngle = p < 0.35 ? -2.2 * (p / 0.35) : -2.2 + 3.4 * ((p - 0.35) / 0.65);
      if (this.armL) {
        this.armL.rotation.x = slamAngle;
        this.armL.rotation.z = -0.35;
      }
      if (this.armR) {
        this.armR.rotation.x = -0.5;
        this.armR.rotation.z = 0.8;
      }
      if (this.torso) {
        this.torso.rotation.x = p < 0.35 ? -0.2 : 0.32 * Math.sin(p * Math.PI);
      }
    } else if (this.flexTimer > 0) {
      const f = Math.sin((this.flexTimer / 0.85) * Math.PI);
      if (this.armL) {
        this.armL.rotation.x = -0.35 * f;
        this.armL.rotation.z = -1.3 * f;
      }
      if (this.armR) {
        this.armR.rotation.x = -0.35 * f;
        this.armR.rotation.z = 1.6 * f;
      }
      if (this.torso) this.torso.rotation.x = 0;
    } else {
      const holdRaise = this.heldMesh ? -0.75 : 0;
      if (this.armL) {
        this.armL.rotation.x = -0.25 - swing * 0.55;
        this.armL.rotation.z = 0;
      }
      if (this.armR) {
        this.armR.rotation.x = swing * 0.85 + holdRaise;
        this.armR.rotation.z = 0;
      }
      if (this.torso) this.torso.rotation.x = 0;
    }

    if (this.head) {
      if (this.scaryExpression) {
        this.head.rotation.z = Math.sin(elapsed * 22) * 0.08;
        this.head.rotation.x = 0.08;
      } else {
        this.head.rotation.z = moving ? Math.sin(this.walkPhase * 0.5) * 0.06 : Math.sin(elapsed * 2.1) * 0.04;
        this.head.rotation.x = !grounded ? -0.15 : 0;
      }
    }
  }
}

export class ArtistRig {
  public readonly root: THREE.Group;
  public readonly deskGroup: THREE.Group;
  public readonly artistGroup: THREE.Group;
  public readonly mangaStack: THREE.Group;
  public readonly catNode: THREE.Group | null = null;
  private starRing: THREE.Mesh;
  private starGem: THREE.Mesh;
  private catRestPos = new THREE.Vector3(0.15, 0.79, 0.05);
  private catPlayPos = new THREE.Vector3(1.5, 0.0, 1.35);

  private torso: THREE.Object3D | null;
  private head: THREE.Object3D | null;
  private armL: THREE.Object3D | null;
  private armR: THREE.Object3D | null;
  private ropeWrap: THREE.Object3D | null;
  private deskObj: THREE.Object3D;

  constructor(
    artistModel: THREE.Group,
    deskModel: THREE.Group,
    mangaStackModel: THREE.Group,
    catModel: THREE.Group | null,
    pos: [number, number, number],
    rotY: number,
    isExtraRookie = false,
  ) {
    this.root = new THREE.Group();
    this.root.position.set(pos[0], pos[1], pos[2]);
    this.root.rotation.y = rotY;

    this.deskGroup = new THREE.Group();
    this.deskObj = deskModel.clone(true);
    this.deskGroup.add(this.deskObj);
    this.root.add(this.deskGroup);

    const artistCopy = artistModel.clone(true);
    artistCopy.position.set(0, 0, -0.78);
    if (isExtraRookie) {
      // Give the 5th star rookie a distinctive bright crimson/gold jacket accent
      artistCopy.traverse((ch) => {
        if ((ch as THREE.Mesh).isMesh) {
          const m = ch as THREE.Mesh;
          if (m.name.endsWith('_Outline')) return;
          if (m.name.toLowerCase().includes('torso') || m.name.toLowerCase().includes('body')) {
            const origMat = m.material as THREE.MeshStandardMaterial;
            if (origMat && 'color' in origMat && origMat.color) {
              const mat = origMat.clone();
              mat.color.setHex(0xff7675);
              m.material = mat;
            }
          }
        }
      });
    }
    this.artistGroup = artistCopy;
    this.root.add(artistCopy);

    this.torso = artistCopy.getObjectByName('TorsoPivot') ?? null;
    this.head = artistCopy.getObjectByName('HeadPivot') ?? null;
    this.armL = artistCopy.getObjectByName('ArmLPivot') ?? null;
    this.armR = artistCopy.getObjectByName('ArmRPivot') ?? null;
    this.ropeWrap = artistCopy.getObjectByName('RopeWrap') ?? null;
    if (this.ropeWrap) {
      this.ropeWrap.visible = false;
    }

    // Golden Star Artist halo & ground spotlight ring
    this.starRing = new THREE.Mesh(
      new THREE.RingGeometry(0.68, 0.85, 28),
      new THREE.MeshBasicMaterial({
        color: 0xffc83b,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.85,
      }),
    );
    this.starRing.rotation.x = -Math.PI / 2;
    this.starRing.position.set(0, 0.03, -0.5);
    this.starRing.visible = false;
    this.root.add(this.starRing);

    this.starGem = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.16, 0),
      new THREE.MeshStandardMaterial({
        color: 0xffd43b,
        emissive: 0xffaa00,
        emissiveIntensity: 0.65,
        roughness: 0.25,
      }),
    );
    this.starGem.position.set(0, 1.92, -0.78);
    this.starGem.visible = false;
    this.root.add(this.starGem);

    this.mangaStack = mangaStackModel.clone(true);
    this.mangaStack.position.set(-0.55, 0.78, 0.12);
    this.mangaStack.visible = false;
    this.root.add(this.mangaStack);

    if (catModel) {
      this.catNode = catModel.clone(true);
      this.catNode.position.copy(this.catRestPos);
      this.catNode.rotation.y = Math.PI;
      this.root.add(this.catNode);
    }
  }

  public getWorldAnchor(localY = 1.65): THREE.Vector3 {
    const v = new THREE.Vector3(0, localY, -0.55);
    return this.root.localToWorld(v);
  }

  public getInteractWorldPos(): THREE.Vector3 {
    const v = new THREE.Vector3(0, 0, 0.95);
    return this.root.localToWorld(v);
  }

  public getPaperSpawnWorldPos(): THREE.Vector3 {
    const v = new THREE.Vector3(0, 1.05, -0.15);
    return this.root.localToWorld(v);
  }

  public update(dt: number, state: ArtistRuntime, nearPlayer: boolean, elapsed: number): void {
    const isLeft = state.status === 'left';
    this.artistGroup.visible = !isLeft;
    this.starRing.visible = !isLeft && state.isStar;
    this.starGem.visible = !isLeft && state.isStar;
    if (this.starGem.visible) {
      this.starGem.rotation.y += dt * 2.4;
      this.starGem.position.y = 1.9 + Math.sin(elapsed * 3.5) * 0.08;
      this.starRing.scale.setScalar(1 + Math.sin(elapsed * 4.0) * 0.06);
    }

    if (this.ropeWrap) {
      this.ropeWrap.visible = state.status === 'tied';
    }
    this.mangaStack.visible = state.status === 'done';

    if (this.catNode) {
      this.catNode.visible = !isLeft;
      const target = state.status === 'excuse' ? this.catRestPos : this.catPlayPos;
      this.catNode.position.lerp(target, Math.min(1, dt * 4.5));
      if (state.status !== 'excuse') {
        this.catNode.position.y = Math.abs(Math.sin(elapsed * 6.5)) * 0.18;
        this.catNode.rotation.y += dt * 3.5;
      } else {
        this.catNode.rotation.y = Math.PI + Math.sin(elapsed * 1.5) * 0.1;
      }
    }

    if (isLeft) {
      this.deskObj.position.y = 0;
      this.deskObj.rotation.z = 0;
      return;
    }

    if (state.status === 'tied') {
      const fast = elapsed * 26;
      if (this.torso) {
        this.torso.rotation.z = Math.sin(fast) * 0.14;
        this.torso.rotation.x = 0.18 + Math.sin(fast * 1.3) * 0.08;
      }
      if (this.head) {
        this.head.rotation.y = Math.sin(fast * 0.8) * 0.25;
        this.head.rotation.x = 0.15 + Math.cos(fast * 1.5) * 0.1;
      }
      if (this.armR) {
        this.armR.rotation.x = -0.65 + Math.sin(fast * 1.6) * 0.55;
        this.armR.rotation.z = Math.cos(fast * 1.9) * 0.35;
      }
      if (this.armL) {
        this.armL.rotation.x = -0.45 + Math.cos(fast * 1.4) * 0.35;
      }
      this.deskObj.position.y = Math.abs(Math.sin(fast * 0.9)) * 0.03;
      this.deskObj.rotation.z = Math.sin(fast) * 0.02;
    } else if (state.status === 'done') {
      this.deskObj.position.y = 0;
      this.deskObj.rotation.z = 0;
      if (this.torso) {
        this.torso.rotation.z = 0;
        this.torso.rotation.x = -0.08;
      }
      if (this.head) {
        this.head.rotation.y = Math.sin(elapsed * 2.0) * 0.15;
        this.head.rotation.x = Math.sin(elapsed * 3.0) * 0.05;
      }
      if (this.armR) this.armR.rotation.set(0, 0, 0);
      if (this.armL) this.armL.rotation.set(0, 0, 0);
    } else {
      this.deskObj.position.y = 0;
      this.deskObj.rotation.z = 0;
      const pace = nearPlayer ? 5.5 : 1.8;
      const amp = nearPlayer ? 0.14 : 0.04;
      if (this.torso) {
        this.torso.rotation.z = Math.sin(elapsed * pace) * amp * 0.5;
        this.torso.rotation.x = state.def.variant === 1 ? 0.22 : 0.02;
      }
      if (this.head) {
        this.head.rotation.y = Math.sin(elapsed * pace * 0.9) * (nearPlayer ? 0.35 : 0.12);
        this.head.rotation.x = state.def.variant === 1 ? 0.18 : 0;
      }
      if (this.armL) this.armL.rotation.x = nearPlayer ? Math.sin(elapsed * 7) * 0.25 : 0;
      if (this.armR) this.armR.rotation.x = nearPlayer ? -Math.sin(elapsed * 7) * 0.25 : 0;
    }
  }
}

interface Particle {
  mesh: THREE.Mesh;
  vel: THREE.Vector3;
  spin: THREE.Vector3;
  life: number;
  maxLife: number;
}

export class PaperParticleSystem {
  public readonly group = new THREE.Group();
  private particles: Particle[] = [];
  private geom: THREE.PlaneGeometry;
  private mat: THREE.MeshStandardMaterial;

  constructor() {
    this.geom = new THREE.PlaneGeometry(0.24, 0.32);
    const tex = this.createMangaPageTexture();
    this.mat = new THREE.MeshStandardMaterial({
      map: tex,
      side: THREE.DoubleSide,
      roughness: 0.7,
    });
  }

  private createMangaPageTexture(): THREE.CanvasTexture {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 160;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#fffdf8';
    ctx.fillRect(0, 0, 128, 160);
    ctx.strokeStyle = '#3e2a28';
    ctx.lineWidth = 4;
    ctx.strokeRect(8, 8, 112, 66);
    ctx.strokeRect(8, 84, 52, 68);
    ctx.strokeRect(68, 84, 52, 68);
    ctx.fillStyle = '#f2d9e6';
    ctx.fillRect(14, 14, 42, 24);
    ctx.fillStyle = '#d9d4f2';
    ctx.fillRect(74, 92, 38, 22);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  public spawnBurst(origin: THREE.Vector3, count = 2): void {
    for (let i = 0; i < count; i++) {
      const mesh = new THREE.Mesh(this.geom, this.mat);
      mesh.position.copy(origin);
      mesh.position.x += (Math.random() - 0.5) * 0.4;
      mesh.position.z += (Math.random() - 0.5) * 0.4;
      this.group.add(mesh);
      this.particles.push({
        mesh,
        vel: new THREE.Vector3(
          (Math.random() - 0.5) * 2.6,
          2.6 + Math.random() * 1.8,
          (Math.random() - 0.5) * 2.6,
        ),
        spin: new THREE.Vector3(
          (Math.random() - 0.5) * 8,
          (Math.random() - 0.5) * 8,
          (Math.random() - 0.5) * 8,
        ),
        life: 0,
        maxLife: 1.0 + Math.random() * 0.4,
      });
    }
  }

  public update(dt: number): void {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        this.group.remove(p.mesh);
        this.particles.splice(i, 1);
        continue;
      }
      p.vel.y -= 5.5 * dt;
      p.mesh.position.addScaledVector(p.vel, dt);
      p.mesh.rotation.x += p.spin.x * dt;
      p.mesh.rotation.y += p.spin.y * dt;
      p.mesh.rotation.z += p.spin.z * dt;
      const scale = 1 - Math.max(0, (p.life - p.maxLife * 0.65) / (p.maxLife * 0.35));
      p.mesh.scale.setScalar(Math.max(0.01, scale));
    }
  }
}

interface FlameParticle {
  sprite: THREE.Sprite;
  vel: THREE.Vector3;
  life: number;
  maxLife: number;
  baseScale: number;
  kind: 'flame' | 'spark';
}

interface ShockRing {
  mesh: THREE.Mesh;
  life: number;
  maxLife: number;
}

export class FlameParticleSystem {
  public readonly group = new THREE.Group();
  private particles: FlameParticle[] = [];
  private rings: ShockRing[] = [];
  private flameTex: THREE.CanvasTexture;
  private sparkTex: THREE.CanvasTexture;
  private ringGeo = new THREE.RingGeometry(0.25, 0.52, 32);

  constructor() {
    this.flameTex = this.createFlameTexture();
    this.sparkTex = this.createSparkTexture();
  }

  private createFlameTexture(): THREE.CanvasTexture {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 160;
    const ctx = c.getContext('2d')!;
    ctx.clearRect(0, 0, 128, 160);

    ctx.beginPath();
    ctx.moveTo(64, 10);
    ctx.bezierCurveTo(106, 52, 118, 96, 100, 134);
    ctx.quadraticCurveTo(64, 158, 28, 134);
    ctx.bezierCurveTo(10, 96, 22, 52, 64, 10);
    ctx.closePath();
    const outerGrad = ctx.createLinearGradient(64, 10, 64, 150);
    outerGrad.addColorStop(0.0, '#ff3b14');
    outerGrad.addColorStop(0.55, '#ff6a00');
    outerGrad.addColorStop(1.0, '#d91e18');
    ctx.fillStyle = outerGrad;
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = 'rgba(90, 20, 10, 0.55)';
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(64, 48);
    ctx.bezierCurveTo(88, 76, 92, 108, 82, 132);
    ctx.quadraticCurveTo(64, 146, 46, 132);
    ctx.bezierCurveTo(36, 108, 40, 76, 64, 48);
    ctx.closePath();
    const innerGrad = ctx.createLinearGradient(64, 48, 64, 142);
    innerGrad.addColorStop(0.0, '#fff799');
    innerGrad.addColorStop(0.6, '#ffcc29');
    innerGrad.addColorStop(1.0, '#ff8811');
    ctx.fillStyle = innerGrad;
    ctx.fill();

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  private createSparkTexture(): THREE.CanvasTexture {
    const c = document.createElement('canvas');
    c.width = 64;
    c.height = 64;
    const ctx = c.getContext('2d')!;
    const grad = ctx.createRadialGradient(32, 32, 3, 32, 32, 28);
    grad.addColorStop(0.0, 'rgba(255, 255, 210, 1.0)');
    grad.addColorStop(0.45, 'rgba(255, 165, 20, 0.95)');
    grad.addColorStop(1.0, 'rgba(220, 45, 10, 0.0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  public spawnBruteBurst(artistPos: THREE.Vector3, playerPos: THREE.Vector3): void {
    for (const center of [artistPos, playerPos]) {
      const mat = new THREE.MeshBasicMaterial({
        color: 0xff4d12,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.92,
        depthWrite: false,
      });
      const ring = new THREE.Mesh(this.ringGeo, mat);
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(center.x, 0.08, center.z);
      this.group.add(ring);
      this.rings.push({ mesh: ring, life: 0, maxLife: 0.75 });
    }

    for (let i = 0; i < 18; i++) {
      const ang = (i / 18) * Math.PI * 2 + Math.random() * 0.25;
      const rad = 0.78 + Math.random() * 0.65;
      const pos = new THREE.Vector3(
        artistPos.x + Math.cos(ang) * rad,
        0.12 + Math.random() * 0.16,
        artistPos.z + Math.sin(ang) * rad,
      );
      this.spawnOne(pos, 'flame', 0.3 + Math.random() * 0.2, true);
    }

    for (let i = 0; i < 14; i++) {
      const ang = Math.random() * Math.PI * 2;
      const rad = 0.82 + Math.random() * 0.48;
      const pos = new THREE.Vector3(
        playerPos.x + Math.cos(ang) * rad,
        0.1 + Math.random() * 0.14,
        playerPos.z + Math.sin(ang) * rad,
      );
      this.spawnOne(pos, 'flame', 0.28 + Math.random() * 0.18, true);
    }

    for (let i = 0; i < 28; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 2.6 + Math.random() * 3.8;
      const pos = new THREE.Vector3(artistPos.x, 0.95, artistPos.z);
      const mat = new THREE.SpriteMaterial({
        map: this.sparkTex,
        color: 0xffd43b,
        transparent: true,
        depthWrite: false,
      });
      const sprite = new THREE.Sprite(mat);
      sprite.position.copy(pos);
      const sz = 0.26 + Math.random() * 0.20;
      sprite.scale.set(sz, sz, 1);
      this.group.add(sprite);
      this.particles.push({
        sprite,
        vel: new THREE.Vector3(Math.cos(ang) * spd, 2.4 + Math.random() * 3.2, Math.sin(ang) * spd),
        life: 0,
        maxLife: 0.55 + Math.random() * 0.38,
        baseScale: sz,
        kind: 'spark',
      });
    }
  }

  public spawnFlameEmber(origin: THREE.Vector3, scale = 0.65): void {
    const pos = origin.clone();
    pos.x += (Math.random() - 0.5) * 0.35;
    pos.z += (Math.random() - 0.5) * 0.35;
    this.spawnOne(pos, 'flame', scale);
  }

  public spawnSparkleBurst(origin: THREE.Vector3, colorHex = 0xffd43b, count = 18): void {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 1.6 + Math.random() * 2.6;
      const mat = new THREE.SpriteMaterial({
        map: this.sparkTex,
        color: colorHex,
        transparent: true,
        depthWrite: false,
      });
      const sprite = new THREE.Sprite(mat);
      sprite.position.copy(origin);
      const sz = 0.24 + Math.random() * 0.18;
      sprite.scale.set(sz, sz, 1);
      this.group.add(sprite);
      this.particles.push({
        sprite,
        vel: new THREE.Vector3(Math.cos(ang) * spd, 2.0 + Math.random() * 2.4, Math.sin(ang) * spd),
        life: 0,
        maxLife: 0.6 + Math.random() * 0.35,
        baseScale: sz,
        kind: 'spark',
      });
    }
  }

  private spawnOne(pos: THREE.Vector3, kind: 'flame' | 'spark', scale: number, lowRise = false): void {
    const mat = new THREE.SpriteMaterial({
      map: kind === 'flame' ? this.flameTex : this.sparkTex,
      color: 0xffffff,
      transparent: true,
      opacity: lowRise ? 0.85 : 0.96,
      depthWrite: false,
    });
    const sprite = new THREE.Sprite(mat);
    sprite.position.copy(pos);
    sprite.scale.set(scale, scale * 1.25, 1);
    this.group.add(sprite);
    this.particles.push({
      sprite,
      vel: new THREE.Vector3(
        (Math.random() - 0.5) * 0.85,
        lowRise ? 0.45 + Math.random() * 0.45 : 1.7 + Math.random() * 1.6,
        (Math.random() - 0.5) * 0.85,
      ),
      life: 0,
      maxLife: lowRise ? 0.5 + Math.random() * 0.28 : 0.68 + Math.random() * 0.42,
      baseScale: scale,
      kind,
    });
  }

  public update(dt: number): void {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        this.group.remove(p.sprite);
        p.sprite.material.dispose();
        this.particles.splice(i, 1);
        continue;
      }
      const t = p.life / p.maxLife;
      if (p.kind === 'spark') {
        p.vel.y -= 8.5 * dt;
      } else {
        p.vel.x *= 1 - dt * 1.5;
        p.vel.z *= 1 - dt * 1.5;
      }
      p.sprite.position.addScaledVector(p.vel, dt);
      const s = p.kind === 'flame' ? p.baseScale * (1 + t * 0.65) * (1 - t * 0.7) : p.baseScale * (1 - t);
      p.sprite.scale.set(Math.max(0.02, s), Math.max(0.02, s * (p.kind === 'flame' ? 1.3 : 1.0)), 1);
      p.sprite.material.opacity = Math.max(0, 1 - t * t);
    }

    for (let i = this.rings.length - 1; i >= 0; i--) {
      const r = this.rings[i];
      r.life += dt;
      if (r.life >= r.maxLife) {
        this.group.remove(r.mesh);
        (r.mesh.material as THREE.Material).dispose();
        this.rings.splice(i, 1);
        continue;
      }
      const t = r.life / r.maxLife;
      r.mesh.scale.setScalar(1 + t * 4.2);
      (r.mesh.material as THREE.MeshBasicMaterial).opacity = (1 - t) * 0.85;
    }
  }
}

export function getArtistNamesCheck(): string[] {
  return ARTIST_ROSTER.map((a) => a.name);
}
