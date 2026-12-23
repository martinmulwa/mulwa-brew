/**
 * Mulwa Brews — Photographic Real-Time 3D Cocktail Pouring & Mixing Stage
 * Custom studio PMREM lighting, optical TIR glassware, GLSL crystal ice, Beer-Lambert
 * backlit liquid, live refractive caustics, and zero external MP4/VideoDecoder dependencies.
 */

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import type { RGB, TeaDefinition } from '../lib/teas';
import {
  computeMixPhases,
  DRINK_3D_SPECS,
  iceBounceEase,
  type MixStageId,
} from './cocktailSpecs';
import {
  buildBarSpoon,
  buildCocktailGlass,
  buildGarnishGroup,
  buildIceCubes,
  buildJiggerPourer,
  buildStudioPedestal,
  type CocktailGlassRig,
} from './geometry';
import {
  createBackdropHaloMaterial,
  createBokehTexture,
  createCausticShaderMaterial,
  createCrystalGlassMaterial,
  createCrystalIceShaderMaterial,
  createGlassFresnelRimMaterial,
  createLiquidShaderMaterial,
  createStreamShaderMaterial,
  createStudioEnvironment,
} from './materials';

export interface DrinkMixerStageProps {
  drink: TeaDefinition;
  drinkIndex: number;
  progressRef: React.MutableRefObject<number>;
  reducedMotion: boolean;
  onStageChange: (stage: MixStageId, stageIndex: number, progress: number) => void;
}

// Pre-allocated scratch helpers (zero GC inside animation loop)
const _dummy = new THREE.Object3D();
const _currentBg = new THREE.Color();
const _colorA = new THREE.Color();
const _colorB = new THREE.Color();
const _colorC = new THREE.Color();
const _iceSplashColor = new THREE.Color('#eef7ff');
const _jiggerLipLocal = new THREE.Vector3(-0.255, 0.535, 0);
const _p0 = new THREE.Vector3();
const _p1 = new THREE.Vector3();
const _p2 = new THREE.Vector3();
const _tangent = new THREE.Vector3();
const _side = new THREE.Vector3();
const _binormal = new THREE.Vector3();
const _worldForward = new THREE.Vector3(0, 0, 1);

interface IceSlotSeed {
  readonly offsetAngle: number;
  readonly radiusFrac: number;
  readonly rotX: number;
  readonly rotY: number;
  readonly rotZ: number;
  readonly sizeJitter: number;
  readonly delayFrac: number;
  readonly layerIndex: number;
}

const ICE_SEEDS: readonly IceSlotSeed[] = [
  { offsetAngle: 0.4, radiusFrac: 0.34, rotX: 0.16, rotY: 0.55, rotZ: -0.12, sizeJitter: 1.0, delayFrac: 0.0, layerIndex: 0 },
  { offsetAngle: 2.5, radiusFrac: 0.35, rotX: -0.18, rotY: 1.45, rotZ: 0.18, sizeJitter: 0.92, delayFrac: 0.14, layerIndex: 0 },
  { offsetAngle: 4.5, radiusFrac: 0.30, rotX: 0.12, rotY: 2.75, rotZ: -0.15, sizeJitter: 0.88, delayFrac: 0.28, layerIndex: 1 },
  { offsetAngle: 1.2, radiusFrac: 0.22, rotX: -0.22, rotY: 0.92, rotZ: 0.24, sizeJitter: 0.94, delayFrac: 0.40, layerIndex: 1 },
  { offsetAngle: 3.6, radiusFrac: 0.28, rotX: 0.25, rotY: 2.15, rotZ: -0.12, sizeJitter: 0.86, delayFrac: 0.52, layerIndex: 2 },
  { offsetAngle: 5.5, radiusFrac: 0.20, rotX: -0.15, rotY: 3.45, rotZ: 0.20, sizeJitter: 0.82, delayFrac: 0.62, layerIndex: 2 },
];

interface BubbleSeed {
  readonly angle: number;
  readonly radiusFrac: number;
  readonly speed: number;
  readonly phase: number;
  readonly scale: number;
  readonly wobble: number;
}

function makeBubbleSeeds(count: number): BubbleSeed[] {
  let s = 9187;
  const rand = () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
  return Array.from({ length: count }, (_, i) => {
    // Cluster 40% into delicate fizzy nucleation columns near center/ice and rest gently near wall
    const nearWall = i % 3 === 0;
    const radiusFrac = nearWall ? 0.66 + rand() * 0.26 : 0.14 + Math.sqrt(rand()) * 0.58;
    return {
      angle: rand() * Math.PI * 2,
      radiusFrac,
      speed: 0.32 + rand() * 0.62,
      phase: rand(),
      scale: 0.50 + rand() * 0.92,
      wobble: rand() * Math.PI * 2,
    };
  });
}

interface SplashSeed {
  readonly angle: number;
  readonly speedH: number;
  readonly speedV: number;
  readonly phaseOffset: number;
  readonly scale: number;
}

function makeSplashSeeds(count: number): SplashSeed[] {
  let s = 4421;
  const rand = () => {
    s = (s * 48271) % 2147483647;
    return (s - 1) / 2147483646;
  };
  return Array.from({ length: count }, () => ({
    angle: rand() * Math.PI * 2,
    speedH: 0.28 + rand() * 0.78,
    speedV: 0.72 + rand() * 1.25,
    phaseOffset: rand(),
    scale: 0.48 + rand() * 1.05,
  }));
}

interface BokehSeed {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly drift: number;
  readonly speed: number;
  readonly size: number;
  readonly alphaPhase: number;
}

function makeBokehSeeds(count: number): BokehSeed[] {
  let s = 7213;
  const rand = () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
  return Array.from({ length: count }, () => ({
    x: (rand() - 0.5) * 11.5,
    y: 0.3 + rand() * 4.8,
    z: -4.2 - rand() * 4.2,
    drift: rand() * Math.PI * 2,
    speed: 0.14 + rand() * 0.24,
    size: 0.38 + rand() * 0.92,
    alphaPhase: rand() * Math.PI * 2,
  }));
}

const BUBBLE_SEEDS = makeBubbleSeeds(220);
const SPLASH_SEEDS = makeSplashSeeds(60);
const BOKEH_SEEDS = makeBokehSeeds(16);

function detectSoftwareGl(): boolean {
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2') || probe.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function rgbToHexNumber(rgb: RGB): number {
  return (rgb[0] << 16) | (rgb[1] << 8) | rgb[2];
}

export const DrinkMixerStage: React.FC<DrinkMixerStageProps> = ({
  drink,
  progressRef,
  reducedMotion,
  onStageChange,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);
  const [stageAttr, setStageAttr] = useState<MixStageId>('glass');

  const drinkRef = useRef(drink);
  drinkRef.current = drink;
  const reducedMotionRef = useRef(reducedMotion);
  reducedMotionRef.current = reducedMotion;
  const onStageChangeRef = useRef(onStageChange);
  onStageChangeRef.current = onStageChange;

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const isSoftwareGl = detectSoftwareGl();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setSize(mount.clientWidth || window.innerWidth, mount.clientHeight || window.innerHeight);

    const canvas = renderer.domElement;
    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.touchAction = 'pan-y';
    mount.appendChild(canvas);

    const maxAnisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy() || 1);

    const scene = new THREE.Scene();
    _currentBg.setHex(rgbToHexNumber(drinkRef.current.backdrop));
    scene.background = null;

    const camera = new THREE.PerspectiveCamera(
      34,
      (mount.clientWidth || window.innerWidth) / Math.max(1, mount.clientHeight || window.innerHeight),
      0.1,
      45
    );
    camera.position.set(0, 2.66, 9.0);
    camera.lookAt(0, 1.4, 0);

    // Bespoke high-contrast beverage photography studio PMREM lighting environment
    const envTarget = createStudioEnvironment(renderer);
    scene.environment = envTarget.texture;

    // Dramatic warm/cool studio key/fill/rim light rig
    const hemi = new THREE.HemisphereLight(0xfff6ec, 0x6b4532, 0.92);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff0d8, 2.65);
    keyLight.position.set(-4.6, 7.2, 5.4);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(2048, 2048);
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 20;
      keyLight.shadow.camera.left = -3.4;
      keyLight.shadow.camera.right = 3.4;
      keyLight.shadow.camera.top = 5.0;
      keyLight.shadow.camera.bottom = -1.4;
      keyLight.shadow.bias = -0.0004;
      keyLight.shadow.normalBias = 0.018;
      keyLight.shadow.radius = 3.5;
    }
    scene.add(keyLight);

    // Crisp cool rim backlight separating glass silhouettes from background
    const rimLight = new THREE.DirectionalLight(0xe6f1ff, 1.75);
    rimLight.position.set(4.8, 4.4, -4.8);
    scene.add(rimLight);

    const fillLight = new THREE.DirectionalLight(0xffe4ca, 0.64);
    fillLight.position.set(3.8, 1.8, 4.4);
    scene.add(fillLight);

    // Dynamic internal drink bounce light illuminates stem, brass rim, & dark travertine coaster
    const drinkBounceLight = new THREE.PointLight(0xa8122b, 0.0, 5.2, 2);
    drinkBounceLight.position.set(0.18, 1.15, 0.35);
    scene.add(drinkBounceLight);

    const rectLights: THREE.RectAreaLight[] = [];
    if (!isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      const leftSoft = new THREE.RectAreaLight(0xfff5e8, 4.8, 1.25, 5.4);
      leftSoft.position.set(-3.4, 2.5, 2.6);
      leftSoft.lookAt(0, 1.5, 0);
      scene.add(leftSoft);
      rectLights.push(leftSoft);

      const rightSoft = new THREE.RectAreaLight(0xe4eeff, 2.8, 0.95, 4.6);
      rightSoft.position.set(3.6, 2.2, 1.4);
      rightSoft.lookAt(0, 1.5, 0);
      scene.add(rightSoft);
      rectLights.push(rightSoft);
    }

    // Subtle photographic cyclorama backlight halo behind the hero glass
    const haloMat = createBackdropHaloMaterial();
    const haloGeo = new THREE.PlaneGeometry(11.5, 9.0);
    const haloMesh = new THREE.Mesh(haloGeo, haloMat);
    haloMesh.position.set(0, 2.1, -4.8);
    haloMesh.renderOrder = 0;
    scene.add(haloMesh);

    // Master stage pivot group (supports pointer-drag yaw & gentle breathing parallax)
    const stageGroup = new THREE.Group();
    scene.add(stageGroup);

    // Shared optical shaders & materials
    const glassMat = createCrystalGlassMaterial(isSoftwareGl);
    const rimMat = createGlassFresnelRimMaterial();
    const iceMat = createCrystalIceShaderMaterial();
    const liquidMat = createLiquidShaderMaterial();
    const streamMat = createStreamShaderMaterial();
    const causticMat = createCausticShaderMaterial();

    // Grounded honed travertine pedestal + brass inlay + animated caustic receiver
    const pedestal = buildStudioPedestal(maxAnisotropy, causticMat);
    stageGroup.add(pedestal.group);

    // Build all 4 spline-smoothed glass rigs once for instant cocktail switching
    const glassRigs: Record<string, CocktailGlassRig> = {
      hibiscus: buildCocktailGlass('coupe', glassMat, rimMat, liquidMat, maxAnisotropy),
      'blue-pea': buildCocktailGlass('balloon', glassMat, rimMat, liquidMat, maxAnisotropy),
      ginger: buildCocktailGlass('rocks', glassMat, rimMat, liquidMat, maxAnisotropy),
      'green-tea': buildCocktailGlass('collins', glassMat, rimMat, liquidMat, maxAnisotropy),
    };
    Object.values(glassRigs).forEach((rig) => {
      rig.group.visible = false;
      stageGroup.add(rig.group);
    });

    // Build all 4 detailed botanical garnishes once
    const garnishes: Record<string, THREE.Group> = {
      hibiscus: buildGarnishGroup('hibiscus', maxAnisotropy),
      'blue-pea': buildGarnishGroup('blue-pea', maxAnisotropy),
      ginger: buildGarnishGroup('dawa', maxAnisotropy),
      'green-tea': buildGarnishGroup('mint', maxAnisotropy),
    };
    Object.values(garnishes).forEach((g) => {
      g.visible = false;
      stageGroup.add(g);
    });

    // Organic optical crystal ice cubes (zero wireframe lines!)
    const icePool = buildIceCubes(ICE_SEEDS.length, iceMat);
    icePool.cubes.forEach((c) => stageGroup.add(c));

    // Brushed brass jigger pourer
    const jiggerBundle = buildJiggerPourer(maxAnisotropy);
    const jigger = jiggerBundle.group;
    jigger.visible = false;
    stageGroup.add(jigger);

    // Dynamic curved parabolic liquid pour stream (updated in-place, zero GC churn)
    const STREAM_RINGS = 24;
    const STREAM_RADIAL = 16;
    const streamVertexCount = (STREAM_RINGS + 1) * (STREAM_RADIAL + 1);
    const streamPositions = new Float32Array(streamVertexCount * 3);
    const streamUvs = new Float32Array(streamVertexCount * 2);
    const streamIndices: number[] = [];
    for (let i = 0; i <= STREAM_RINGS; i++) {
      const t = i / STREAM_RINGS;
      for (let j = 0; j <= STREAM_RADIAL; j++) {
        const idx = i * (STREAM_RADIAL + 1) + j;
        streamUvs[idx * 2] = t;
        streamUvs[idx * 2 + 1] = j / STREAM_RADIAL;
      }
    }
    for (let i = 0; i < STREAM_RINGS; i++) {
      for (let j = 0; j < STREAM_RADIAL; j++) {
        const a = i * (STREAM_RADIAL + 1) + j;
        const b = a + 1;
        const c = (i + 1) * (STREAM_RADIAL + 1) + j;
        const d = c + 1;
        streamIndices.push(a, c, b, b, c, d);
      }
    }
    const streamGeo = new THREE.BufferGeometry();
    streamGeo.setAttribute('position', new THREE.BufferAttribute(streamPositions, 3));
    streamGeo.setAttribute('uv', new THREE.BufferAttribute(streamUvs, 2));
    streamGeo.setIndex(streamIndices);

    const updateCurvedStream = (
      start: THREE.Vector3,
      end: THREE.Vector3,
      pourStrength: number,
      timeSec: number
    ) => {
      _p1.set(
        THREE.MathUtils.lerp(start.x, end.x, 0.56),
        start.y - (start.y - end.y) * 0.14,
        THREE.MathUtils.lerp(start.z, end.z, 0.45)
      );
      const posAttr = streamGeo.getAttribute('position') as THREE.BufferAttribute;
      for (let i = 0; i <= STREAM_RINGS; i++) {
        const t = i / STREAM_RINGS;
        const omt = 1 - t;
        const cx = omt * omt * start.x + 2 * omt * t * _p1.x + t * t * end.x;
        const cy = omt * omt * start.y + 2 * omt * t * _p1.y + t * t * end.y;
        const cz = omt * omt * start.z + 2 * omt * t * _p1.z + t * t * end.z;

        _tangent
          .set(
            2 * omt * (_p1.x - start.x) + 2 * t * (end.x - _p1.x),
            2 * omt * (_p1.y - start.y) + 2 * t * (end.y - _p1.y),
            2 * omt * (_p1.z - start.z) + 2 * t * (end.z - _p1.z)
          )
          .normalize();
        _side.crossVectors(_tangent, _worldForward);
        if (_side.lengthSq() < 0.0001) _side.set(1, 0, 0);
        else _side.normalize();
        _binormal.crossVectors(_side, _tangent).normalize();

        const baseR =
          (0.044 * (1 - t * 0.46) + Math.sin(t * 14 - timeSec * 19) * 0.0032) *
          (0.64 + 0.44 * pourStrength);
        const ovalX = 1.0 + Math.sin(timeSec * 12 + t * 9) * 0.08;
        const ovalZ = 1.0 - Math.sin(timeSec * 12 + t * 9) * 0.08;

        for (let j = 0; j <= STREAM_RADIAL; j++) {
          const theta = (j / STREAM_RADIAL) * Math.PI * 2;
          const cosT = Math.cos(theta) * baseR * ovalX;
          const sinT = Math.sin(theta) * baseR * ovalZ;
          const vIdx = i * (STREAM_RADIAL + 1) + j;
          posAttr.setXYZ(
            vIdx,
            cx + _side.x * cosT + _binormal.x * sinT,
            cy + _side.y * cosT + _binormal.y * sinT,
            cz + _side.z * cosT + _binormal.z * sinT
          );
        }
      }
      posAttr.needsUpdate = true;
      streamGeo.computeVertexNormals();
    };

    const streamMesh = new THREE.Mesh(streamGeo, streamMat);
    streamMesh.frustumCulled = false;
    streamMesh.visible = false;
    streamMesh.renderOrder = 3;
    stageGroup.add(streamMesh);

    // Subtle expanding splash ripple ring on liquid meniscus where stream enters
    const rippleGeo = new THREE.RingGeometry(0.045, 0.14, 36);
    const rippleMat = new THREE.MeshBasicMaterial({
      color: '#fff9f2',
      transparent: true,
      opacity: 0.0,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const rippleMesh = new THREE.Mesh(rippleGeo, rippleMat);
    rippleMesh.rotation.x = -Math.PI / 2;
    rippleMesh.visible = false;
    rippleMesh.renderOrder = 4;
    stageGroup.add(rippleMesh);

    // Twisted brushed copper/gold bar spoon
    const spoonBundle = buildBarSpoon(maxAnisotropy);
    const barSpoon = spoonBundle.group;
    barSpoon.visible = false;
    stageGroup.add(barSpoon);

    // 220 delicate crystalline carbonation micro-bubbles (no oversized white pearls!)
    const bubbleGeo = new THREE.SphereGeometry(0.0085, 6, 6);
    const bubbleMat = new THREE.MeshPhysicalMaterial({
      color: '#fffdfb',
      roughness: 0.04,
      metalness: 0.0,
      transparent: true,
      opacity: 0.56,
      clearcoat: 1.0,
      depthWrite: false,
    });
    const bubblesMesh = new THREE.InstancedMesh(bubbleGeo, bubbleMat, BUBBLE_SEEDS.length);
    bubblesMesh.frustumCulled = false;
    bubblesMesh.renderOrder = 3;
    stageGroup.add(bubblesMesh);

    // Fine pour & ice impact splash droplets
    const splashGeo = new THREE.SphereGeometry(0.020, 7, 7);
    const splashMat = new THREE.MeshPhysicalMaterial({
      color: '#eef7ff',
      roughness: 0.04,
      metalness: 0.0,
      transparent: true,
      opacity: 0.72,
      clearcoat: 1.0,
      depthWrite: false,
    });
    const splashMesh = new THREE.InstancedMesh(splashGeo, splashMat, SPLASH_SEEDS.length);
    splashMesh.frustumCulled = false;
    splashMesh.renderOrder = 4;
    stageGroup.add(splashMesh);

    // Delicate chilled exterior condensation mist beads
    const condGeo = new THREE.SphereGeometry(0.0085, 6, 6);
    const condMat = new THREE.MeshPhysicalMaterial({
      color: '#fffcf8',
      roughness: 0.03,
      metalness: 0.0,
      transparent: true,
      opacity: 0.0,
      clearcoat: 1.0,
      depthWrite: false,
    });
    const condCount = 128;
    const condMesh = new THREE.InstancedMesh(condGeo, condMat, condCount);
    condMesh.frustumCulled = false;
    condMesh.renderOrder = 6;
    stageGroup.add(condMesh);

    const condSeeds = Array.from({ length: condCount }, (_, i) => {
      const s1 = Math.sin(i * 12.9898) * 43758.5453;
      const r1 = s1 - Math.floor(s1);
      const s2 = Math.sin(i * 78.233 + 1.7) * 43758.5453;
      const r2 = s2 - Math.floor(s2);
      const s3 = Math.sin(i * 39.425 + 4.2) * 43758.5453;
      const r3 = s3 - Math.floor(s3);
      return {
        angle: r1 * Math.PI * 2,
        heightFrac: 0.08 + r2 * 0.76,
        scaleY: 1.05 + r3 * 0.85,
        size: 0.55 + r3 * 0.85,
      };
    });

    // Soft out-of-focus optical bokeh background depth planes (no stuck-pixel dots!)
    const bokehTex = createBokehTexture(maxAnisotropy);
    const bokehGeo = new THREE.PlaneGeometry(1, 1);
    const bokehMat = new THREE.MeshBasicMaterial({
      map: bokehTex,
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const bokehMesh = new THREE.InstancedMesh(bokehGeo, bokehMat, BOKEH_SEEDS.length);
    bokehMesh.frustumCulled = false;
    bokehMesh.renderOrder = 0;
    scene.add(bokehMesh);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Smooth pointer-drag yaw + subtle hover parallax
    let dragging = false;
    let dragStartX = 0;
    let dragStartYaw = 0;
    let targetYaw = 0.22;
    let currentYaw = 0.22;
    let pointerNormX = 0;
    let pointerNormY = 0;

    const onPointerDown = (e: PointerEvent) => {
      dragging = true;
      dragStartX = e.clientX;
      dragStartYaw = targetYaw;
    };
    const onPointerMove = (e: PointerEvent) => {
      const rect = mount.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        pointerNormX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointerNormY = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      }
      if (dragging) {
        const dx = e.clientX - dragStartX;
        targetYaw = Math.max(-0.75, Math.min(0.75, dragStartYaw + dx * 0.0055));
      }
    };
    const onPointerUp = () => {
      dragging = false;
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglFailed(true);
    };
    const onContextRestored = () => {
      setWebglFailed(false);
    };
    canvas.addEventListener('webglcontextlost', onContextLost);
    canvas.addEventListener('webglcontextrestored', onContextRestored);

    const onResize = () => {
      const w = mount.clientWidth || window.innerWidth;
      const h = Math.max(1, mount.clientHeight || window.innerHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    let disposed = false;
    let frameId = 0;
    let lastTime = performance.now();
    let elapsed = 0;
    let smoothedProgress = Math.max(0, Math.min(1, progressRef.current));
    let lastReportedStage: MixStageId | null = null;
    let lastReportedPct = -1;
    let activeDrinkKey = '';

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!('fenceSync' in gl) || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      if (!reducedMotionRef.current) {
        elapsed += dt;
      }

      const curDrink = drinkRef.current;
      const spec =
        DRINK_3D_SPECS[curDrink.id as keyof typeof DRINK_3D_SPECS] ?? DRINK_3D_SPECS.hibiscus;
      const rig = glassRigs[curDrink.id] ?? glassRigs.hibiscus;
      const garnish = garnishes[curDrink.id] ?? garnishes.hibiscus;
      const cavity = rig.cavity;

      if (activeDrinkKey !== curDrink.id) {
        activeDrinkKey = curDrink.id;
        for (const [key, r] of Object.entries(glassRigs)) {
          r.group.visible = key === curDrink.id;
        }
        for (const [key, g] of Object.entries(garnishes)) {
          g.visible = key === curDrink.id;
        }
        _colorA.set(spec.bottomColor);
        _colorB.set(spec.topColor);
        _colorC.set(spec.mixedColor);
        liquidMat.uniforms.uBottomColor.value.copy(_colorA);
        liquidMat.uniforms.uTopColor.value.copy(_colorB);
        liquidMat.uniforms.uMixedColor.value.copy(_colorC);
        rimMat.uniforms.uLiquidColor.value.copy(_colorC);
        iceMat.uniforms.uLiquidColor.value.copy(_colorC);
        causticMat.uniforms.uColor.value.copy(_colorC);
        haloMat.uniforms.uTint.value.copy(_colorC);
        drinkBounceLight.color.copy(_colorC);
        streamMat.uniforms.uColor.value.set(spec.streamColor);
      }

      const targetP = Math.max(0, Math.min(1, progressRef.current));
      if (reducedMotionRef.current) {
        smoothedProgress = targetP;
      } else {
        const lerpAlpha = 1 - Math.exp(-9.0 * dt);
        smoothedProgress += (targetP - smoothedProgress) * lerpAlpha;
        if (Math.abs(targetP - smoothedProgress) < 0.0004) smoothedProgress = targetP;
      }

      const phases = computeMixPhases(smoothedProgress);
      const pct = Math.round(phases.progress * 100);
      if (phases.stage !== lastReportedStage || Math.abs(pct - lastReportedPct) >= 1) {
        lastReportedStage = phases.stage;
        lastReportedPct = pct;
        setStageAttr(phases.stage);
        onStageChangeRef.current(phases.stage, phases.stageIndex, phases.progress);
      }

      // 1. Update liquid mesh & volumetric shader uniforms
      rig.updateLiquidGeometry(phases.liquidLevel);
      const liquidTopY =
        cavity.cavityBottomY +
        (cavity.cavityTopY - cavity.cavityBottomY) * (phases.liquidLevel * cavity.liquidMaxFill);
      liquidMat.uniforms.uTime.value = elapsed;
      liquidMat.uniforms.uMixBlend.value = phases.mixBlend;
      liquidMat.uniforms.uVortex.value = phases.stirIntensity;
      liquidMat.uniforms.uPourImpact.value = phases.pourAmount;
      liquidMat.uniforms.uFillRatio.value = phases.liquidLevel;
      liquidMat.uniforms.uBottomY.value = cavity.cavityBottomY;
      liquidMat.uniforms.uTopY.value = Math.max(cavity.cavityBottomY + 0.05, liquidTopY);

      // Glass rim stem bounce + caustic projection + studio halo + colored point light
      rimMat.uniforms.uFillRatio.value = phases.liquidLevel;
      rimMat.uniforms.uBottomY.value = cavity.cavityBottomY;
      causticMat.uniforms.uStrength.value = 0.25 + phases.liquidLevel * 0.95;
      causticMat.uniforms.uTime.value = elapsed;
      haloMat.uniforms.uFillRatio.value = phases.liquidLevel;
      drinkBounceLight.intensity = 0.12 + phases.liquidLevel * 1.95;
      drinkBounceLight.position.y = Math.max(0.55, (cavity.cavityBottomY + liquidTopY) * 0.45);

      // Update optical crystal ice shader
      iceMat.uniforms.uSubmerged.value = Math.min(1, phases.liquidLevel * 1.55);
      iceMat.uniforms.uTime.value = elapsed;

      // 2. Silky micro-bubble foam cap with bitters art (Hibiscus Sour)
      if (spec.hasFoam && phases.foamAmount > 0.01) {
        rig.foamGroup.visible = true;
        rig.foamGroup.position.y = Math.max(cavity.cavityBottomY + 0.08, liquidTopY - 0.02);
        const s = 0.65 + 0.35 * phases.foamAmount;
        rig.foamGroup.scale.set(s, 0.28 + 0.82 * phases.foamAmount, s);
      } else {
        rig.foamGroup.visible = false;
      }

      // 3. Organic optical crystal ice cubes with bounce & buoyancy float
      const iceCount = Math.min(spec.iceCount, icePool.cubes.length);
      for (let i = 0; i < icePool.cubes.length; i++) {
        const cube = icePool.cubes[i];
        if (i >= iceCount || phases.iceDrop <= 0.005) {
          cube.visible = false;
          continue;
        }
        const seed = ICE_SEEDS[i];
        const localT = Math.max(0, Math.min(1, (phases.iceDrop - seed.delayFrac) / (1 - seed.delayFrac)));
        if (localT <= 0.001) {
          cube.visible = false;
          continue;
        }
        cube.visible = true;

        const eased = iceBounceEase(localT);
        const cavitySpan = cavity.cavityTopY - cavity.cavityBottomY;
        const baseRestY = cavity.cavityBottomY + 0.18 + seed.layerIndex * (0.28 * spec.iceScale);
        const buoyancyTarget =
          phases.liquidLevel > 0.22
            ? Math.min(
                liquidTopY - 0.16 * spec.iceScale - seed.layerIndex * 0.12,
                baseRestY + cavitySpan * 0.36 * (phases.liquidLevel - 0.22)
              )
            : baseRestY;
        const restY = Math.max(baseRestY, buoyancyTarget);
        const startY = cavity.rimY + 1.42 + seed.layerIndex * 0.26;
        const y = startY + (restY - startY) * eased;

        const tNorm = Math.max(0, Math.min(1, (y - cavity.cavityBottomY) / Math.max(0.1, cavitySpan)));
        const maxR = Math.max(0.06, cavity.cavityRadiusAt(tNorm) - 0.22 * spec.iceScale);
        const orbitAngle =
          seed.offsetAngle +
          phases.stirAngle * 0.42 * (0.65 + seed.layerIndex * 0.18) +
          (reducedMotionRef.current ? 0 : Math.sin(elapsed * 1.1 + i) * 0.03 * phases.liquidLevel);

        cube.position.set(
          Math.cos(orbitAngle) * maxR * seed.radiusFrac,
          y + (reducedMotionRef.current ? 0 : Math.sin(elapsed * 1.8 + i * 1.3) * 0.012 * phases.liquidLevel),
          Math.sin(orbitAngle) * maxR * seed.radiusFrac
        );
        const spinFall = (1 - localT) * 2.2;
        cube.rotation.set(
          seed.rotX + spinFall,
          seed.rotY + orbitAngle * 0.45,
          seed.rotZ + spinFall * 0.65
        );
        const cubeS = spec.iceScale * seed.sizeJitter * Math.min(1, localT * 3.5);
        cube.scale.setScalar(cubeS);
      }

      // 4. Brushed brass jigger + parabolic curved stream + surface impact ripple ring
      if (phases.jiggerPresence > 0.01) {
        jigger.visible = true;
        const enterX = 0.56 + (1 - phases.jiggerPresence) * 1.45;
        const enterY = cavity.rimY + 0.34 + (1 - phases.jiggerPresence) * 0.42;
        jigger.position.set(enterX, enterY, 0.06);
        jigger.rotation.set(0.06, -0.18, phases.jiggerTilt);
        jigger.scale.setScalar(0.68 + 0.08 * phases.jiggerPresence);
        jigger.updateMatrix();
      } else {
        jigger.visible = false;
      }

      if (phases.pourAmount > 0.02 && jigger.visible) {
        streamMesh.visible = true;
        _p0.copy(_jiggerLipLocal).applyMatrix4(jigger.matrix);
        _p2.set(-0.02, Math.max(cavity.cavityBottomY + 0.05, liquidTopY - 0.04), 0.03);
        updateCurvedStream(_p0, _p2, phases.pourAmount, elapsed);
        streamMat.uniforms.uTime.value = elapsed;
        streamMat.uniforms.uOpacity.value = Math.min(1, phases.pourAmount * 1.25);

        rippleMesh.visible = phases.liquidLevel > 0.06;
        const rPulse = (elapsed * 1.8) % 1;
        rippleMesh.position.set(-0.02, liquidTopY + 0.014, 0.03);
        rippleMesh.scale.setScalar(0.7 + rPulse * 2.1);
        rippleMat.opacity = phases.pourAmount * (1 - rPulse) * 0.46;
      } else {
        streamMesh.visible = false;
        rippleMesh.visible = false;
      }

      // 5. Twisted copper bar spoon stirring in smooth spiral
      if (phases.spoonPresence > 0.01) {
        barSpoon.visible = true;
        const liftY = (1 - phases.spoonPresence) * 2.2;
        const orbitR = Math.max(0.05, cavity.cavityRadiusAt(0.55) * 0.46) * phases.stirIntensity;
        const sx = Math.cos(phases.stirAngle) * orbitR;
        const sz = Math.sin(phases.stirAngle) * orbitR;
        barSpoon.position.set(sx, cavity.cavityBottomY + 0.24 + liftY, sz);
        barSpoon.rotation.set(
          Math.sin(phases.stirAngle) * 0.12 * phases.stirIntensity,
          phases.stirAngle,
          Math.cos(phases.stirAngle) * 0.14 * phases.stirIntensity - 0.08
        );
      } else {
        barSpoon.visible = false;
      }

      // 6. Detailed botanical garnish settling gently onto foam / rim
      if (phases.garnishDrop > 0.005) {
        garnish.visible = true;
        const gEase = iceBounceEase(phases.garnishDrop);
        const targetY =
          spec.hasFoam && phases.foamAmount > 0.2
            ? liquidTopY + 0.08
            : Math.min(cavity.rimY - 0.02, liquidTopY + 0.04);
        const startY = cavity.rimY + 1.85;
        garnish.position.set(
          0,
          startY +
            (targetY - startY) * gEase +
            (reducedMotionRef.current ? 0 : Math.sin(elapsed * 1.5) * 0.007 * gEase),
          0
        );
        garnish.rotation.y =
          (1 - gEase) * 1.15 + (reducedMotionRef.current ? 0 : Math.sin(elapsed * 0.8) * 0.025 * gEase);
        garnish.scale.setScalar(0.88 + 0.12 * Math.min(1, phases.garnishDrop * 1.8));
      } else {
        garnish.visible = false;
      }

      // 7. Delicate crystalline rising carbonation micro-bubbles
      const activeBubbleCount = Math.floor(
        BUBBLE_SEEDS.length * Math.min(1, spec.carbonation * phases.bubblesIntensity)
      );
      for (let i = 0; i < BUBBLE_SEEDS.length; i++) {
        if (i >= activeBubbleCount || phases.liquidLevel < 0.08) {
          _dummy.scale.setScalar(0);
          _dummy.updateMatrix();
          bubblesMesh.setMatrixAt(i, _dummy.matrix);
          continue;
        }
        const b = BUBBLE_SEEDS[i];
        const cycle = (b.phase + elapsed * b.speed * 0.52) % 1;
        const y = cavity.cavityBottomY + 0.08 + cycle * Math.max(0.1, liquidTopY - cavity.cavityBottomY - 0.12);
        const tH = Math.max(0, Math.min(1, (y - cavity.cavityBottomY) / Math.max(0.1, cavity.cavityTopY - cavity.cavityBottomY)));
        const rMax = Math.max(0.04, cavity.cavityRadiusAt(tH) - 0.045);
        const wobbleX = Math.sin(elapsed * 3.4 + b.wobble) * 0.024;
        _dummy.position.set(
          Math.cos(b.angle + phases.stirAngle * 0.35) * rMax * b.radiusFrac + wobbleX,
          y,
          Math.sin(b.angle + phases.stirAngle * 0.35) * rMax * b.radiusFrac
        );
        const fade = Math.sin(cycle * Math.PI);
        _dummy.scale.setScalar(b.scale * fade);
        _dummy.updateMatrix();
        bubblesMesh.setMatrixAt(i, _dummy.matrix);
      }
      bubblesMesh.instanceMatrix.needsUpdate = true;

      // 8. Pour & dry-ice impact splash droplets
      if (phases.liquidLevel < 0.08) {
        splashMat.color.copy(_iceSplashColor);
        splashMat.opacity = 0.54;
      } else {
        splashMat.color.copy(_colorC);
        splashMat.opacity = 0.80;
      }
      for (let i = 0; i < SPLASH_SEEDS.length; i++) {
        if (phases.splashStrength <= 0.04) {
          _dummy.scale.setScalar(0);
          _dummy.updateMatrix();
          splashMesh.setMatrixAt(i, _dummy.matrix);
          continue;
        }
        const sp = SPLASH_SEEDS[i];
        const life = (elapsed * 1.9 + sp.phaseOffset) % 1;
        const tSec = life * 0.70;
        const startY = Math.max(cavity.cavityBottomY + 0.18, liquidTopY);
        const r = tSec * sp.speedH;
        const y = startY + sp.speedV * tSec - 4.2 * tSec * tSec;
        const visibleScale =
          y >= cavity.cavityBottomY && life < 0.92 ? sp.scale * phases.splashStrength * (1 - life) : 0;
        _dummy.position.set(Math.cos(sp.angle) * r, y, Math.sin(sp.angle) * r);
        _dummy.scale.setScalar(visibleScale);
        _dummy.updateMatrix();
        splashMesh.setMatrixAt(i, _dummy.matrix);
      }
      splashMesh.instanceMatrix.needsUpdate = true;

      // 9. Fine chilled exterior condensation mist beads
      condMat.opacity = phases.condensation * 0.36;
      for (let i = 0; i < condCount; i++) {
        if (phases.condensation <= 0.05) {
          _dummy.scale.setScalar(0);
          _dummy.updateMatrix();
          condMesh.setMatrixAt(i, _dummy.matrix);
          continue;
        }
        const c = condSeeds[i];
        const y = cavity.cavityBottomY + (cavity.cavityTopY - cavity.cavityBottomY) * c.heightFrac;
        const outerR = cavity.cavityRadiusAt(c.heightFrac) + 0.042;
        _dummy.position.set(Math.cos(c.angle) * outerR, y, Math.sin(c.angle) * outerR);
        _dummy.scale.set(c.size, c.size * c.scaleY, c.size);
        _dummy.updateMatrix();
        condMesh.setMatrixAt(i, _dummy.matrix);
      }
      condMesh.instanceMatrix.needsUpdate = true;

      // 10. Soft optical background bokeh discs drifting lazily in depth
      for (let i = 0; i < BOKEH_SEEDS.length; i++) {
        const b = BOKEH_SEEDS[i];
        _dummy.position.set(
          b.x + Math.sin(elapsed * b.speed + b.drift) * 0.35,
          b.y + Math.cos(elapsed * b.speed * 0.7 + b.drift) * 0.24,
          b.z
        );
        _dummy.rotation.set(0, 0, 0);
        const pulse = 0.88 + 0.12 * Math.sin(elapsed * 0.6 + b.alphaPhase);
        _dummy.scale.setScalar(b.size * pulse);
        _dummy.updateMatrix();
        bokehMesh.setMatrixAt(i, _dummy.matrix);
      }
      bokehMesh.instanceMatrix.needsUpdate = true;

      // 11. Smooth camera choreography & pointer-drag yaw damping
      if (!dragging && !reducedMotionRef.current) {
        targetYaw += (0.22 - targetYaw) * 0.002;
      }
      currentYaw += (targetYaw - currentYaw) * (1 - Math.exp(-7.0 * dt));

      const isPortrait = camera.aspect < 0.85;
      const dossierShiftX = isPortrait ? 0 : phases.detailsReveal * 0.70;
      const dossierShiftY = isPortrait ? phases.detailsReveal * 1.18 : 0;
      stageGroup.position.x += (-dossierShiftX - stageGroup.position.x) * (1 - Math.exp(-6.0 * dt));
      stageGroup.position.y += (dossierShiftY - stageGroup.position.y) * (1 - Math.exp(-6.0 * dt));
      stageGroup.rotation.y = currentYaw + (reducedMotionRef.current ? 0 : pointerNormX * 0.08);
      stageGroup.rotation.x = reducedMotionRef.current
        ? 0
        : Math.max(-0.08, Math.min(0.08, pointerNormY * 0.045));

      const distBase = isPortrait ? 10.8 + phases.detailsReveal * 3.0 : 9.0;
      const dist = isPortrait ? distBase : distBase - phases.cameraFocus * 0.65;
      const camY = isPortrait ? 2.86 - phases.detailsReveal * 0.14 : 2.66 - phases.cameraFocus * 0.16;
      const lookY = isPortrait ? cavity.rimY * 0.56 - phases.detailsReveal * 0.35 : cavity.rimY * 0.58;
      camera.position.set(0, camY, dist);
      camera.lookAt(0, lookY, 0);

      // Keep studio halo softly behind the glass shifted with desktop dossier
      haloMesh.position.x = stageGroup.position.x * 0.9;
      haloMesh.position.y = 2.0 + stageGroup.position.y * 0.65;

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = window.requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      canvas.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);
      window.removeEventListener('resize', onResize);

      pedestal.dispose();
      Object.values(glassRigs).forEach((r) => r.dispose());
      icePool.dispose();
      jiggerBundle.dispose();
      spoonBundle.dispose();
      envTarget.dispose();
      glassMat.dispose();
      rimMat.dispose();
      iceMat.dispose();
      liquidMat.dispose();
      streamMat.dispose();
      streamGeo.dispose();
      rippleGeo.dispose();
      rippleMat.dispose();
      causticMat.dispose();
      haloGeo.dispose();
      haloMat.dispose();
      bubbleGeo.dispose();
      bubbleMat.dispose();
      splashGeo.dispose();
      splashMat.dispose();
      condGeo.dispose();
      condMat.dispose();
      bokehTex.dispose();
      bokehGeo.dispose();
      bokehMat.dispose();
      rectLights.forEach((l) => l.dispose());
      renderer.dispose();
      if (canvas.parentElement === mount) {
        mount.removeChild(canvas);
      }
    };
  }, [progressRef]);

  const ariaLabel = `Interactive 3D view of ${drink.name} being crafted in a ${drink.glassType.toLowerCase()} at Mulwa Brews. Scroll down to add ice, pour, stir, and garnish.`;

  return (
    <div
      className="fixed inset-0 z-10 overflow-hidden"
      data-testid="drink-mixer-stage"
      data-active-drink={drink.id}
      data-stage={stageAttr}
      aria-label={ariaLabel}
    >
      {!webglFailed ? (
        <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
      ) : (
        <div className="w-full h-full flex items-center justify-center p-10">
          <img
            src={drink.glass.src}
            alt={drink.name}
            className="max-h-[68dvh] w-auto object-contain drop-shadow-[0_20px_38px_rgba(43,13,7,0.22)]"
          />
        </div>
      )}
    </div>
  );
};
