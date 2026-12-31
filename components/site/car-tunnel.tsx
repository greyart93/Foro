"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { motion, useScroll, useSpring, useTransform } from "motion/react";
import * as THREE from "three";

const CAR_IMAGES = ["/products/vanta-gt.png", "/products/orin-x7.png", "/products/kestrel-r.png"] as const;

const HERO_COPY = {
  leftLines: ["Every car", "has a pulse"],
  rightTop: "Come find",
  rightPrefix: "yours (",
  marqueeWord: "here",
  rightSuffix: ")",
  captions: [
    "Aurelia Motorworks brings cars, motorcycles and parts together on one floor.",
    "Scroll to move through the collection. Open any machine to drag, tilt and zoom it.",
    "Reserve a car or book a viewing with Google. No payment is needed online.",
  ],
};

const END_COPY = {
  headlineLines: ["Pick your", "next machine"],
  leftSub: "Cars, motorcycles and parts. Every listing has real photos, full specs and one clear price.",
  rightSub: "Scroll back up to replay the room.",
  cta: "Explore inventory",
};

// Paper physics vertex shader: aerodynamic cupping + trailing-edge wave flutter.
const CARD_VERTEX_SHADER = `
  uniform float uTime;
  uniform float uSeed;
  uniform float uBend;
  uniform float uFlutter;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec3 pos = position;

    // Normalize relative to inner artwork region [0.15, 0.85]
    vec2 artUv = clamp((uv - 0.15) / 0.70, 0.0, 1.0);
    float nx = (artUv.x - 0.5) * 2.0;
    float ny = (artUv.y - 0.5) * 2.0;

    float cup = (nx * nx * 0.52 + ny * ny * 0.48) * uBend;
    float edgeWeight = smoothstep(0.0, 1.0, 1.0 - artUv.y * 0.65);
    float wave = sin(artUv.y * 3.4 + artUv.x * 1.8 + uTime * 2.2 + uSeed) * uFlutter * edgeWeight;
    float cornerCurl = (nx * ny) * uFlutter * 0.42;

    pos.z += cup + wave + cornerCurl;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

// Padded [0.15, 0.85] artwork mapping with inside-loop masking so RGB spectral smears bleed out-of-bounds.
const CARD_FRAGMENT_SHADER = `
  uniform sampler2D uMap;
  uniform float uOpacity;
  uniform float uBlurStrength;
  uniform float uBottomBlurMask;
  uniform vec2 uBlurDir;
  uniform float uChromatic;
  uniform float uCornerRadius;
  varying vec2 vUv;

  float roundedBoxSDF(vec2 centerPos, vec2 size, float radius) {
    return length(max(abs(centerPos) - size + radius, 0.0)) - radius;
  }

  vec4 sampleArtwork(vec2 pUv, float cornerR) {
    vec2 artUv = (pUv - 0.15) / 0.70;
    if (artUv.x < 0.0 || artUv.x > 1.0 || artUv.y < 0.0 || artUv.y > 1.0) {
      return vec4(0.0);
    }
    vec2 centered = artUv - 0.5;
    float dist = roundedBoxSDF(centered, vec2(0.5), cornerR);
    float mask = 1.0 - smoothstep(-0.005, 0.005, dist);
    if (mask <= 0.001) {
      return vec4(0.0);
    }
    vec3 rgb = texture2D(uMap, clamp(artUv, 0.002, 0.998)).rgb;
    return vec4(rgb * mask, mask);
  }

  void main() {
    vec2 uv = vUv;
    if (!gl_FrontFacing) uv.x = 1.0 - uv.x;

    vec2 artUv = (uv - 0.15) / 0.70;
    // Asymmetric trailing-edge weight: strongest at inner/trailing edge, crisp at leading edge
    float trailGrad = smoothstep(0.92, 0.06, clamp(artUv.y, 0.0, 1.0));
    float gradFactor = mix(1.0, trailGrad, uBottomBlurMask);

    vec2 dir = normalize(uBlurDir + vec2(0.0001, 0.0));
    float blurSpan = uBlurStrength * gradFactor * 0.155;
    vec2 chromaVec = dir * (uChromatic * mix(0.22, 1.0, gradFactor) * 0.048);

    vec3 accumRGB = vec3(0.0);
    vec3 accumA = vec3(0.0);
    float totalWeight = 0.0;

    // 17-tap directional spectral smear with amber <-> white <-> cyan wavelength dispersion
    for (int i = -8; i <= 8; i++) {
      float fi = float(i) / 8.0;
      float w = 1.0 - abs(fi) * 0.45;
      vec2 baseOffset = dir * fi * blurSpan;

      vec4 sR = sampleArtwork(uv + baseOffset - chromaVec, uCornerRadius);
      vec4 sG = sampleArtwork(uv + baseOffset, uCornerRadius);
      vec4 sB = sampleArtwork(uv + baseOffset + chromaVec, uCornerRadius);

      float warmTint = smoothstep(0.0, -1.0, fi) * uChromatic * 0.42;
      float coolTint = smoothstep(0.0, 1.0, fi) * uChromatic * 0.42;

      accumRGB.r += sR.r * w * (1.0 + warmTint);
      accumRGB.g += sG.g * w * (1.0 + (warmTint + coolTint) * 0.22);
      accumRGB.b += sB.b * w * (1.0 + coolTint);

      accumA.r += sR.a * w;
      accumA.g += sG.a * w;
      accumA.b += sB.a * w;
      totalWeight += w;
    }

    vec3 chanA = accumA / totalWeight;
    float maxA = max(chanA.g, max(chanA.r, chanA.b));
    float finalAlpha = maxA * uOpacity;
    if (finalAlpha < 0.002) discard;

    vec3 straightRGB = vec3(
      chanA.r > 0.0005 ? (accumRGB.r / totalWeight) / chanA.r : 0.0,
      chanA.g > 0.0005 ? (accumRGB.g / totalWeight) / chanA.g : 0.0,
      chanA.b > 0.0005 ? (accumRGB.b / totalWeight) / chanA.b : 0.0
    );

    // Weight each channel by its independent out-of-bounds coverage so prism streaks dissolve cleanly
    vec3 outCol = straightRGB * (chanA / max(maxA, 0.0001));

    gl_FragColor = vec4(outCol, finalAlpha);
  }
`;

const CARD_W = 2.2;
const CARD_H = 1.47;
const TEX_W = 640;
const TEX_H = Math.round((TEX_W * CARD_H) / CARD_W);

// Tuning per device class. Phones get fewer cards, a lower texture resolution and
// a capped pixel ratio so the tunnel stays at a smooth frame rate.
// The scroll track is shorter on phones too, so a thumb flick moves through the
// same phases without endless swiping.
const TUNING = {
  desktop: {
    totalCards: 32,
    texW: 640,
    maxDpr: 2,
    trackVh: 520,
    minRadius: 2.15,
    maxRadius: 5.8,
    depthRange: 19.5,
    ringRadius: 1.95,
    ringCount: 32,
    gridCols: 4,
    gridRows: 8,
    follow: 0.085,
    springStiffness: 110,
    springDamping: 26,
    springMass: 0.45,
    scrollSpeed: 13.0,
    speedMul: 1,
  },
  mobile: {
    totalCards: 18,
    texW: 416,
    maxDpr: 1.5,
    trackVh: 320,
    minRadius: 3.1,
    maxRadius: 7.4,
    depthRange: 19.5,
    ringRadius: 2.35,
    ringCount: 18,
    gridCols: 3,
    gridRows: 6,
    follow: 0.075,
    springStiffness: 90,
    springDamping: 27,
    springMass: 0.5,
    scrollSpeed: 15.5,
    speedMul: 1.25,
  },
} as const;

function isPhone() {
  if (typeof window === "undefined") return false;
  const coarse = window.matchMedia?.("(pointer: coarse)").matches ?? false;
  return window.innerWidth < 768 || coarse;
}

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

function smoothstep(edge0: number, edge1: number, x: number) {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function easeOutCubic(t: number) {
  return 1 - Math.pow(1 - t, 3);
}

function drawCoverImage(ctx: CanvasRenderingContext2D, img: HTMLImageElement, w: number, h: number) {
  const imgRatio = img.width / img.height;
  const boxRatio = w / h;
  let sx = 0;
  let sy = 0;
  let sw = img.width;
  let sh = img.height;
  if (imgRatio > boxRatio) {
    sw = img.height * boxRatio;
    sx = (img.width - sw) * 0.5;
  } else {
    sh = img.width / boxRatio;
    sy = (img.height - sh) * 0.5;
  }
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, w, h);
}

function renderCarCanvas(canvas: HTMLCanvasElement, img: HTMLImageElement | null, bright = "brightness(1.45) saturate(1.12)") {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const W = canvas.width;
  const H = canvas.height;
  ctx.clearRect(0, 0, W, H);

  if (img && img.complete && img.naturalWidth > 0) {
    // Lift the dark studio renders so the cars read clearly on the near-black stage.
    ctx.save();
    ctx.filter = bright;
    drawCoverImage(ctx, img, W, H);
    ctx.restore();
    return;
  }

  const grad = ctx.createLinearGradient(0, 0, W, H);
  grad.addColorStop(0, "#241a33");
  grad.addColorStop(1, "#0f0a17");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);
}

function CharacterSweep({
  text,
  delay = 0,
  stagger = 0.025,
  duration = 0.26,
  active = true,
  className = "",
}: {
  text: string;
  delay?: number;
  stagger?: number;
  duration?: number;
  active?: boolean;
  className?: string;
}) {
  const words = useMemo(() => text.split(" "), [text]);
  let runningCharIdx = 0;

  return (
    <span className={`inline-block ${className}`}>
      {words.map((word, wIdx) => {
        const chars = Array.from(word);
        const startCharIdx = runningCharIdx;
        runningCharIdx += chars.length + 1;

        return (
          <span
            key={`${wIdx}-${word}`}
            className={`inline-block whitespace-nowrap ${wIdx < words.length - 1 ? "mr-[0.26em]" : ""}`}
          >
            {chars.map((char, cIdx) => {
              const globalIdx = startCharIdx + cIdx;
              return (
                <motion.span
                  key={`${cIdx}-${char}`}
                  className="inline-block"
                  initial={{ opacity: 0, y: 4 }}
                  animate={active ? { opacity: 1, y: 0 } : { opacity: 0, y: 4 }}
                  transition={{
                    duration,
                    delay: active ? delay + globalIdx * stagger : 0,
                    ease: "easeOut",
                  }}
                >
                  {char}
                </motion.span>
              );
            })}
          </span>
        );
      })}
    </span>
  );
}

export function CarTunnel() {
  const trackRef = useRef<HTMLDivElement>(null);
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const tickRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const [endRevealed, setEndRevealed] = useState(false);

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start start", "end end"],
  });

  // Read once on mount: phones get a softer spring so the camera does not jump
  // on quick swipes.
  const [phone, setPhone] = useState(false);
  useEffect(() => {
    setPhone(isPhone());
    const mq = window.matchMedia("(pointer: coarse)");
    const onChange = () => setPhone(isPhone());
    window.addEventListener("resize", onChange);
    mq.addEventListener?.("change", onChange);
    return () => {
      window.removeEventListener("resize", onChange);
      mq.removeEventListener?.("change", onChange);
    };
  }, []);
  const spring = phone ? TUNING.mobile : TUNING.desktop;

  const smoothScroll = useSpring(scrollYProgress, {
    stiffness: spring.springStiffness,
    damping: spring.springDamping,
    mass: spring.springMass,
  });

  const heroOpacity = useTransform(smoothScroll, [0.02, 0.16], [1, 0]);
  const heroScale = useTransform(smoothScroll, [0.02, 0.16], [1, 0.97]);
  const voidOpacity = useTransform(smoothScroll, [0.1, 0.25, 0.72, 0.85], [0, 1, 1, 0]);
  const endPanelOpacity = useTransform(smoothScroll, [0.76, 0.84], [0, 1]);

  useEffect(() => {
    const unsubscribe = scrollYProgress.on("change", (val) => {
      setEndRevealed((prev) => {
        if (!prev && val >= 0.82) return true;
        if (prev && val < 0.8) return false;
        return prev;
      });
    });
    return () => unsubscribe();
  }, [scrollYProgress]);

  useEffect(() => {
    const host = canvasHostRef.current;
    const track = trackRef.current;
    if (!host || !track) return;

    // Device class is fixed for the life of the scene. Phones are decided by the
    // same rule as the CSS track height, so the scene and track always agree.
    const mobileNow = isPhone();
    const cfg = mobileNow ? TUNING.mobile : TUNING.desktop;
    const TOTAL_CARDS = cfg.totalCards;
    const TEX_W = cfg.texW;
    const TEX_H = Math.round((TEX_W * CARD_H) / CARD_W);

    const width = host.clientWidth || window.innerWidth;
    const height = host.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 80);

    let viewportIsMobile = width < 768;
    const updateCameraForAspect = (w: number, h: number) => {
      const aspect = w / Math.max(h, 1);
      viewportIsMobile = w < 768;
      const baseZ = 8.2;
      camera.aspect = aspect;
      camera.fov = 42;
      camera.position.set(0, 0, aspect < 1 ? baseZ / Math.max(aspect, 0.56) : baseZ);
      camera.updateProjectionMatrix();
    };
    updateCameraForAspect(width, height);

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, cfg.maxDpr));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    host.appendChild(renderer.domElement);

    // Padded plane so the car photo sits in the inner [0.15, 0.85] UV range and smears bleed outward.
    const geometry = new THREE.PlaneGeometry(CARD_W, CARD_H, 14, 10);
    const cards: {
      mesh: THREE.Mesh;
      material: THREE.ShaderMaterial;
      index: number;
      tunnelAngle: number;
      radialJitter: number;
      zSeed: number;
      speedMul: number;
      ringAngle: number;
      gridCol: number;
      gridRow: number;
      morphStagger: number;
      unfurlRank: number;
    }[] = [];
    const textures: THREE.CanvasTexture[] = [];
    const materials: THREE.ShaderMaterial[] = [];
    const canvasRecords: { offscreen: HTMLCanvasElement; texture: THREE.CanvasTexture; imageIndex: number }[] = [];

    for (let i = 0; i < TOTAL_CARDS; i++) {
      const imageIndex = i % CAR_IMAGES.length;
      const offscreen = document.createElement("canvas");
      offscreen.width = TEX_W;
      offscreen.height = TEX_H;
      renderCarCanvas(offscreen, null, mobileNow ? "brightness(1.6) saturate(1.18)" : "brightness(1.45) saturate(1.12)");

      const texture = new THREE.CanvasTexture(offscreen);
      texture.minFilter = THREE.LinearFilter;
      texture.magFilter = THREE.LinearFilter;
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.needsUpdate = true;

      const material = new THREE.ShaderMaterial({
        vertexShader: CARD_VERTEX_SHADER,
        fragmentShader: CARD_FRAGMENT_SHADER,
        transparent: true,
        side: THREE.DoubleSide,
        depthWrite: false,
        uniforms: {
          uMap: { value: texture },
          uTime: { value: 0.0 },
          uSeed: { value: i * 1.37 },
          uBend: { value: 0.0 },
          uFlutter: { value: 0.0 },
          uOpacity: { value: 1.0 },
          uBlurStrength: { value: 0.0 },
          uBottomBlurMask: { value: 0.0 },
          uBlurDir: { value: new THREE.Vector2(0, 1) },
          uChromatic: { value: 0.0 },
          uCornerRadius: { value: 0.009 },
        },
      });

      const mesh = new THREE.Mesh(geometry, material);
      scene.add(mesh);

      const col = i % cfg.gridCols;
      const row = Math.floor(i / cfg.gridCols);
      // Even spacing around the tunnel circle; a coprime slot keeps neighbours apart.
      const radialSlot = (i * 5) % TOTAL_CARDS;
      const tunnelAngle = (radialSlot / TOTAL_CARDS) * Math.PI * 2 + (i % 4) * 0.08;

      cards.push({
        mesh,
        material,
        index: i,
        tunnelAngle,
        radialJitter: ((i % 5) - 2) * 0.14,
        zSeed: -14.0 + (i / TOTAL_CARDS) * cfg.depthRange,
        speedMul: 0.92 + (i % 4) * 0.05,
        ringAngle: (i / cfg.ringCount) * Math.PI * 2,
        gridCol: col,
        gridRow: row,
        morphStagger: ((i % 7) - 3) * 0.009,
        unfurlRank: (i + Math.floor(TOTAL_CARDS / 2)) % TOTAL_CARDS,
      });

      textures.push(texture);
      materials.push(material);
      canvasRecords.push({ offscreen, texture, imageIndex });
    }

    let cancelled = false;
    CAR_IMAGES.forEach((src, imgIdx) => {
      const img = new Image();
      img.onload = () => {
        if (cancelled) return;
        canvasRecords.forEach((rec) => {
          if (rec.imageIndex === imgIdx) {
            renderCarCanvas(rec.offscreen, img, mobileNow ? "brightness(1.6) saturate(1.18)" : "brightness(1.45) saturate(1.12)");
            rec.texture.needsUpdate = true;
          }
        });
      };
      img.src = src;
    });

    const handleResize = () => {
      const w = host.clientWidth || window.innerWidth;
      const h = host.clientHeight || window.innerHeight;
      updateCameraForAspect(w, h);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, cfg.maxDpr));
      renderer.setSize(w, h);
    };
    // Coalesce resize events so a phone rotation or address-bar show/hide does
    // not rebuild the canvas many times in a row.
    let resizeTimer = 0;
    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(handleResize, 120);
    };
    window.addEventListener("resize", onResize);

    const tunnelPos = new THREE.Vector3();
    const tunnelQuat = new THREE.Quaternion();
    const tunnelScale = new THREE.Vector3();
    const tunnelEuler = new THREE.Euler();

    const ringPos = new THREE.Vector3();
    const ringQuat = new THREE.Quaternion();
    const ringScale = new THREE.Vector3();
    const ringEuler = new THREE.Euler();
    const ringGroupQuat = new THREE.Quaternion();
    const ringGroupEuler = new THREE.Euler();

    const gridPos = new THREE.Vector3();
    const gridQuat = new THREE.Quaternion();
    const gridScale = new THREE.Vector3();
    const gridGroupQuat = new THREE.Quaternion();
    const gridGroupEuler = new THREE.Euler(-0.36, 0.24, 0.3, "XYZ");
    gridGroupQuat.setFromEuler(gridGroupEuler);

    let smoothP = 0;
    let prevRingSpin = 0;
    let rafId = 0;
    const startTime = performance.now();

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      const elapsed = (now - startTime) * 0.001;

      const trackRange = Math.max(track.offsetHeight - window.innerHeight, 1);
      const rawP = clamp(-track.getBoundingClientRect().top / trackRange, 0, 1);
      smoothP += (rawP - smoothP) * cfg.follow;
      const scrollVel = Math.abs(rawP - smoothP);

      const ticks = tickRefs.current;
      const tickCount = ticks.length;
      for (let t = 0; t < tickCount; t++) {
        const el = ticks[t];
        if (!el) continue;
        const normPos = t / (tickCount - 1);
        const d = normPos - smoothP;
        const gauss = Math.exp(-(d * d) / 0.0018);
        el.style.width = `${(4 + gauss * 8).toFixed(2)}px`;
        el.style.opacity = `${(0.18 + gauss * 0.67).toFixed(3)}`;
      }

      const introT = easeOutCubic(clamp((elapsed - 0.25) / 0.85, 0, 1));

      const ringPhaseProgress = smoothstep(0.32, 0.64, smoothP);
      const ringSpin = ringPhaseProgress * 3.05 + elapsed * 0.08;
      const ringAngVel = Math.abs(ringSpin - prevRingSpin) * 60;
      prevRingSpin = ringSpin;

      const ringTiltX = 0.22 + smoothstep(0.36, 0.62, smoothP) * 0.14;
      const ringTiltZ = Math.sin(ringPhaseProgress * Math.PI) * -0.09;
      ringGroupEuler.set(ringTiltX, ringSpin, ringTiltZ, "XYZ");
      ringGroupQuat.setFromEuler(ringGroupEuler);

      const ringRadius = cfg.ringRadius;

      // Grid placement: 4 columns across on desktop, 3 on phones. The grid is
      // centred vertically on phones and shifted left on desktop to leave room
      // for the end panel.
      const gridCenterX = viewportIsMobile ? 0 : -2.3;
      const gridCenterY = viewportIsMobile ? 0.2 : 0;
      const gridCardScale = viewportIsMobile ? 0.86 : 0.9;
      const gridMidCol = (cfg.gridCols - 1) / 2;

      for (let i = 0; i < TOTAL_CARDS; i++) {
        const c = cards[i];

        // --- PHASE 1: Calm 360° circular radial tunnel ---
        const depthRange = cfg.depthRange;
        const zRaw = c.zSeed + elapsed * 0.55 * c.speedMul * cfg.speedMul + smoothP * cfg.scrollSpeed;
        const z = ((((zRaw + 14.0) % depthRange) + depthRange) % depthRange) - 14.0;
        const depthT = clamp((z + 14.0) / depthRange, 0, 1);

        const orbitAngle = c.tunnelAngle + elapsed * 0.015;
        const minRadius = cfg.minRadius;
        const maxRadius = cfg.maxRadius;
        // On portrait phones the first cards sit further from the centre so
        // they enter from the sides, not behind the headline.
        const portraitPull = viewportIsMobile ? 1 + (1 - clamp(height / width, 1, 2.2)) * 0.12 : 1;
        const coneRadius =
          (minRadius + depthT * (maxRadius - minRadius) + c.radialJitter) * portraitPull * (0.78 + 0.22 * introT);

        tunnelPos.set(Math.cos(orbitAngle) * coneRadius, Math.sin(orbitAngle) * coneRadius, z);

        tunnelEuler.set(
          0.14 * (1.0 - depthT * 0.5),
          Math.sin(elapsed * 0.45 + i) * 0.025,
          orbitAngle - Math.PI * 0.5,
          "ZXY",
        );
        tunnelQuat.setFromEuler(tunnelEuler);
        const tScaleVal = (0.68 + depthT * 0.42) * (0.78 + 0.22 * introT);
        tunnelScale.set(tScaleVal, tScaleVal, 1);

        const tunnelFadeIn = smoothstep(-14.0, -10.5, z);
        const tunnelFadeOut = 1.0 - smoothstep(3.8, 5.5, z);
        const tunnelAlpha = tunnelFadeIn * tunnelFadeOut * introT;

        // Heavy smear emerging from the center void + accelerating past outer edges; sharp in the mid ring.
        const innerEmerge = 1.0 - smoothstep(0.14, 0.52, depthT);
        const outerAccel = smoothstep(0.76, 0.96, depthT);
        const tunnelBlur = clamp(0.06 + innerEmerge * 0.86 + outerAccel * 0.58 + scrollVel * 2.5, 0, 1);
        const tunnelChroma = clamp(0.08 + innerEmerge * 0.88 + outerAccel * 0.68 + scrollVel * 2.2, 0, 1);
        const tunnelBend = -0.2 - innerEmerge * 0.14;
        const tunnelFlutter = 0.04 + innerEmerge * 0.025 + scrollVel * 0.65;

        // --- PHASE 2: Compact tilted 3D finned carousel ---
        const rx = Math.cos(c.ringAngle) * ringRadius;
        const rz = Math.sin(c.ringAngle) * ringRadius;
        ringPos.set(rx, 0, rz).applyQuaternion(ringGroupQuat);

        ringEuler.set(0, -c.ringAngle, 0, "XYZ");
        ringQuat.setFromEuler(ringEuler).premultiply(ringGroupQuat);
        ringScale.set(1.0, 1.0, 1.0);

        const ringBlur = clamp(ringAngVel * 0.12 + scrollVel * 3.8, 0, 0.75);
        const ringChroma = clamp(ringAngVel * 0.1 + scrollVel * 3.2, 0, 0.72);
        const ringBend = 0.12 + Math.sin(elapsed * 1.3 + i * 0.5) * 0.04;
        const ringFlutter = 0.035 + ringAngVel * 0.05;

        // --- PHASE 3: Angled isometric car grid ---
        const colGap = viewportIsMobile ? 2.02 : 2.12;
        const rowGap = viewportIsMobile ? 1.82 : 1.7;
        const localX = (c.gridCol - gridMidCol) * colGap;
        const rowDir = c.gridCol % 2 === 0 ? 1 : -1;
        const spanY = cfg.gridRows * rowGap;
        const conveyorOffset = (elapsed * 0.14 * rowDir) % spanY;
        const rawLocalY =
          (gridMidCol - c.gridRow) * rowGap + (c.gridCol % 2) * (rowGap * 0.32) + conveyorOffset;
        const wrappedLocalY = ((((rawLocalY + spanY * 0.5) % spanY) + spanY) % spanY) - spanY * 0.5;

        gridPos.set(localX, wrappedLocalY, 0);
        gridPos.multiplyScalar(gridCardScale);
        gridPos.applyQuaternion(gridGroupQuat);
        gridPos.x += gridCenterX;
        gridPos.y += gridCenterY;
        gridPos.z += 0.4;

        gridQuat.copy(gridGroupQuat);
        gridScale.set(gridCardScale, gridCardScale, 1);

        // --- Morph interpolation ---
        const m1 = easeInOutCubic(clamp((smoothP - (0.14 + c.morphStagger)) / 0.22, 0, 1));
        const cardStart = 0.62 + (c.unfurlRank / TOTAL_CARDS) * 0.11;
        const cardEnd = cardStart + 0.09;
        const m2 = easeInOutCubic(clamp((smoothP - cardStart) / (cardEnd - cardStart), 0, 1));

        c.mesh.position.copy(tunnelPos).lerp(ringPos, m1).lerp(gridPos, m2);
        c.mesh.quaternion.copy(tunnelQuat).slerp(ringQuat, m1).slerp(gridQuat, m2);
        c.mesh.scale.copy(tunnelScale).lerp(ringScale, m1).lerp(gridScale, m2);

        const activeOpacity = THREE.MathUtils.lerp(THREE.MathUtils.lerp(tunnelAlpha, 1.0, m1), 1.0, m2);
        const activeBlur = THREE.MathUtils.lerp(THREE.MathUtils.lerp(tunnelBlur, ringBlur, m1), 0.0, m2);
        const activeChroma = THREE.MathUtils.lerp(THREE.MathUtils.lerp(tunnelChroma, ringChroma, m1), 0.0, m2);
        const activeBend = THREE.MathUtils.lerp(THREE.MathUtils.lerp(tunnelBend, ringBend, m1), 0.0, m2);
        const activeFlutter = THREE.MathUtils.lerp(THREE.MathUtils.lerp(tunnelFlutter, ringFlutter, m1), 0.0, m2);
        const activeBottomMask = THREE.MathUtils.lerp(1.0, 0.0, m1);

        c.material.uniforms.uTime.value = elapsed;
        c.material.uniforms.uBend.value = activeBend;
        c.material.uniforms.uFlutter.value = activeFlutter;
        c.material.uniforms.uOpacity.value = activeOpacity;
        c.material.uniforms.uBlurStrength.value = activeBlur;
        c.material.uniforms.uBottomBlurMask.value = activeBottomMask;
        c.material.uniforms.uChromatic.value = activeChroma;
        c.material.uniforms.uBlurDir.value.set(m1, 1.0 - m1);
      }

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      window.clearTimeout(resizeTimer);
      window.removeEventListener("resize", onResize);
      geometry.dispose();
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, []);

  const ticks = useMemo(() => Array.from({ length: 110 }), []);

  return (
    <div
      ref={trackRef}
      data-phone={phone ? "true" : "false"}
      style={{ height: `calc(var(--tunnel-vh, 520) * 1vh)` }}
      className={cn(
        "relative w-full bg-[var(--hero-bg)] text-[var(--hero-fg)] select-none",
        phone && "[--tunnel-vh:320]",
      )}
    >
      <div className="sticky top-0 h-svh w-full overflow-hidden">
        {/* z-0: hero background + mid-scroll 3D void */}
        <div className="absolute inset-0 z-0 bg-[var(--hero-bg)]">
          <motion.div className="absolute inset-0 bg-[var(--hero-void)]" style={{ opacity: voidOpacity }} />
        </div>

        {/* z-20: full-viewport three.js stage */}
        <div ref={canvasHostRef} className="pointer-events-none absolute inset-0 z-20" />

        {/* z-30: hero typography above the canvas so cars glide under crisp white text */}
        <motion.div
          className="pointer-events-none absolute inset-0 z-30"
          style={{ opacity: heroOpacity, scale: heroScale }}
        >
          <h1
            aria-label="Every car has a pulse"
            className="absolute top-[9.5%] left-4 leading-[0.96] font-medium tracking-[-0.04em] text-[var(--hero-fg)] drop-shadow-[0_2px_18px_var(--hero-shadow)] md:top-[13%] md:left-[4.5%]"
            style={{ fontSize: "clamp(2.25rem, 8.5vw, 5.75rem)" }}
          >
            <span aria-hidden="true">
            <span className="block">
              <CharacterSweep text={HERO_COPY.leftLines[0]} delay={0.1} />
            </span>
            <span className="block">
              <CharacterSweep text={HERO_COPY.leftLines[1]} delay={0.3} />
            </span>
            </span>
          </h1>

          <h2
            aria-label={`${HERO_COPY.rightTop} ${HERO_COPY.rightPrefix}${HERO_COPY.marqueeWord}${HERO_COPY.rightSuffix}`}
            className="absolute top-[23%] right-4 max-w-[75vw] text-right leading-[0.96] font-medium tracking-[-0.04em] text-[var(--hero-fg)] drop-shadow-[0_2px_18px_var(--hero-shadow)] md:top-[13%] md:right-[4.5%] md:max-w-none"
            style={{ fontSize: "clamp(2.25rem, 8.5vw, 5.75rem)" }}
          >
            <span aria-hidden="true">
            <span className="block">
              <CharacterSweep text={HERO_COPY.rightTop} delay={0.45} />
            </span>
            <span className="inline-flex items-baseline justify-end">
              <CharacterSweep text={HERO_COPY.rightPrefix} delay={0.65} />
              <motion.span
                className="inline-block overflow-hidden align-baseline"
                style={{ width: "2.25ch" }}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.26, delay: 0.75, ease: "easeOut" }}
              >
                <span className="tunnel-marquee inline-flex whitespace-nowrap">
                  <span>{`${HERO_COPY.marqueeWord}\u00A0\u00A0`}</span>
                  <span aria-hidden="true">{`${HERO_COPY.marqueeWord}\u00A0\u00A0`}</span>
                </span>
              </motion.span>
              <CharacterSweep text={HERO_COPY.rightSuffix} delay={0.8} />
            </span>
            </span>
          </h2>

          {/* Bottom staggered staircase captions */}
          <div className="absolute inset-x-4 right-8 bottom-5 flex flex-col gap-2.5 md:inset-0 md:block">
            <motion.p
              className="max-w-[260px] text-[12px] leading-[1.45] tracking-[-0.01em] text-[var(--hero-muted)] drop-shadow-[0_1px_12px_var(--hero-caption-shadow)] md:absolute md:bottom-[11%] md:left-[29%] md:max-w-[245px] md:text-[12.5px]"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.38, delay: 0.7, ease: "easeOut" }}
            >
              {HERO_COPY.captions[0]}
            </motion.p>

            <motion.p
              className="max-w-[260px] pl-4 text-[12px] leading-[1.45] tracking-[-0.01em] text-[var(--hero-muted)] drop-shadow-[0_1px_12px_var(--hero-caption-shadow)] md:absolute md:bottom-[5.5%] md:left-[45%] md:max-w-[235px] md:pl-0 md:text-[12.5px]"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.38, delay: 0.85, ease: "easeOut" }}
            >
              {HERO_COPY.captions[1]}
            </motion.p>

            <motion.p
              className="pl-4 text-[11.5px] leading-[1.45] tracking-[-0.01em] text-[var(--hero-subtle)] drop-shadow-[0_1px_12px_var(--hero-caption-shadow)] md:absolute md:bottom-[2.2%] md:left-[60%] md:pl-0"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 1.0, ease: "easeOut" }}
            >
              {HERO_COPY.captions[2]}
            </motion.p>
          </div>
        </motion.div>

        {/* z-35: end split panel */}
        <motion.section
          className="absolute bottom-0 left-0 z-[35] flex h-[56%] w-full flex-col justify-center border-t border-[var(--hero-border)] bg-[var(--hero-panel)] px-6 py-7 md:top-0 md:right-0 md:bottom-auto md:left-auto md:h-full md:w-1/2 md:border-t-0 md:border-l md:px-14 lg:px-20"
          style={{
            opacity: endPanelOpacity,
            pointerEvents: endRevealed ? "auto" : "none",
          }}
        >
          <div className="w-full">
            <h2
              aria-label={END_COPY.headlineLines.join(" ")}
              className="leading-[0.96] font-medium tracking-[-0.04em] text-[var(--hero-fg)]"
              style={{ fontSize: "clamp(2.35rem, 5vw, 4.75rem)" }}
            >
              <span aria-hidden="true">
              {END_COPY.headlineLines.map((line, lineIdx) => (
                <span key={line} className="block">
                  <CharacterSweep
                    text={line}
                    delay={lineIdx * 0.16}
                    stagger={0.02}
                    duration={0.24}
                    active={endRevealed}
                  />
                </span>
              ))}
              </span>
            </h2>

            <div className="mt-6 grid max-w-[440px] grid-cols-1 gap-4 md:mt-8 md:grid-cols-2 md:gap-6">
              <motion.p
                className="text-[13px] leading-[1.45] font-medium tracking-[-0.01em] text-[var(--hero-muted)]"
                initial={{ opacity: 0, y: 12 }}
                animate={endRevealed ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
                transition={{ duration: 0.35, delay: endRevealed ? 0.2 : 0, ease: "easeOut" }}
              >
                {END_COPY.leftSub}
              </motion.p>

              <motion.p
                className="text-[13px] leading-[1.45] tracking-[-0.01em] text-[var(--hero-subtle)] md:mt-10"
                initial={{ opacity: 0, y: 12 }}
                animate={endRevealed ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
                transition={{ duration: 0.35, delay: endRevealed ? 0.3 : 0, ease: "easeOut" }}
              >
                {END_COPY.rightSub}
              </motion.p>
            </div>

            <motion.div
              className="mt-7 md:mt-12"
              initial={{ opacity: 0, y: 10 }}
              animate={endRevealed ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
              transition={{ duration: 0.35, delay: endRevealed ? 0.4 : 0, ease: "easeOut" }}
            >
              <Link
                href="/inventory"
                tabIndex={endRevealed ? 0 : -1}
                className="inline-flex w-fit items-center gap-2 rounded-full bg-[var(--hero-cta-bg)] px-5 py-2.5 text-[13px] font-medium whitespace-nowrap text-[var(--hero-cta-fg)] transition-opacity hover:opacity-85"
              >
                <span>{END_COPY.cta}</span>
                <span aria-hidden="true">→</span>
              </Link>
            </motion.div>
          </div>
        </motion.section>

        {/* z-40: right-edge precision scroll ruler */}
        <div
          className="pointer-events-none absolute top-0 right-0 z-40 flex h-full w-2.5 flex-col items-end justify-between py-2 pr-0.5 opacity-60 md:w-4 md:pr-1 md:opacity-100"
          aria-hidden="true"
        >
          {ticks.map((_, idx) => (
            <span
              key={idx}
              ref={(el) => {
                tickRefs.current[idx] = el;
              }}
              className="block h-[1px] rounded-full bg-[var(--hero-fg)]"
              style={{ width: "4px", opacity: 0.18 }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
