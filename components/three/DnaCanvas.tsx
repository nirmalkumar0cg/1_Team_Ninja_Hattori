'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';

export interface DnaCanvasProps {
  /** 'radial' renders multiple helices framing a center CTA; 'macro' renders a single monumental background helix */
  variant: 'radial' | 'macro';
  className?: string;
}

interface HelixInstance {
  pivot: THREE.Group;
  spinner: THREE.Group;
  spinSpeed: number;
  basePos: THREE.Vector3;
  baseRot: THREE.Euler;
  phase: number;
  floatAmp: number;
}

interface ThemeTargets {
  matColor: THREE.Color;
  roughness: number;
  metalness: number;
  hemiSky: THREE.Color;
  hemiGround: THREE.Color;
  hemiIntensity: number;
  keyIntensity: number;
  fillColor: THREE.Color;
  fillIntensity: number;
  rimColor: THREE.Color;
  rimIntensity: number;
}

const LIGHT_THEME = {
  matColor: 0xe9edf0,
  roughness: 0.36,
  metalness: 0.12,
  hemiSky: 0xffffff,
  hemiGround: 0x94a3b8,
  hemiIntensity: 1.3,
  keyIntensity: 1.85,
  fillColor: 0xe2e8f0,
  fillIntensity: 0.85,
  rimColor: 0x99f6e4,
  rimIntensity: 0.45,
};

const DARK_THEME = {
  matColor: 0x7a92a1,
  roughness: 0.32,
  metalness: 0.3,
  hemiSky: 0xdbeafe,
  hemiGround: 0x0f172a,
  hemiIntensity: 0.95,
  keyIntensity: 1.45,
  fillColor: 0x38bdf8,
  fillIntensity: 0.45,
  rimColor: 0x2dd4bf,
  rimIntensity: 1.05,
};

/**
 * Builds a single sculptural 3D DNA double-helix mesh group centered around the Y axis.
 */
function buildDnaHelix(
  material: THREE.Material,
  options: {
    turns: number;
    height: number;
    radius: number;
    tubeRadius: number;
    rungCount: number;
    rungRadius: number;
  },
): { group: THREE.Group; geometries: THREE.BufferGeometry[] } {
  const { turns, height, radius, tubeRadius, rungCount, rungRadius } = options;
  const group = new THREE.Group();
  const geometries: THREE.BufferGeometry[] = [];

  const curveSteps = 96;
  const ptsA: THREE.Vector3[] = [];
  const ptsB: THREE.Vector3[] = [];

  for (let i = 0; i <= curveSteps; i++) {
    const t = i / curveSteps;
    const angle = t * turns * Math.PI * 2;
    const y = (t - 0.5) * height;
    ptsA.push(new THREE.Vector3(Math.cos(angle) * radius, y, Math.sin(angle) * radius));
    ptsB.push(
      new THREE.Vector3(
        Math.cos(angle + Math.PI) * radius,
        y,
        Math.sin(angle + Math.PI) * radius,
      ),
    );
  }

  const curveA = new THREE.CatmullRomCurve3(ptsA);
  const curveB = new THREE.CatmullRomCurve3(ptsB);

  const tubeGeoA = new THREE.TubeGeometry(curveA, 110, tubeRadius, 18, false);
  const tubeGeoB = new THREE.TubeGeometry(curveB, 110, tubeRadius, 18, false);
  geometries.push(tubeGeoA, tubeGeoB);

  const strandA = new THREE.Mesh(tubeGeoA, material);
  const strandB = new THREE.Mesh(tubeGeoB, material);
  group.add(strandA, strandB);

  // Rounded end caps for smooth sculptural ends
  const capGeo = new THREE.SphereGeometry(tubeRadius, 16, 16);
  geometries.push(capGeo);
  for (const pt of [ptsA[0], ptsA[ptsA.length - 1], ptsB[0], ptsB[ptsB.length - 1]]) {
    const cap = new THREE.Mesh(capGeo, material);
    cap.position.copy(pt);
    group.add(cap);
  }

  // Base-pair rungs connecting the two strands
  const rungGeo = new THREE.CylinderGeometry(rungRadius, rungRadius, radius * 2, 12);
  rungGeo.rotateZ(Math.PI / 2);
  geometries.push(rungGeo);

  for (let i = 1; i < rungCount; i++) {
    const t = i / rungCount;
    const angle = t * turns * Math.PI * 2;
    const y = (t - 0.5) * height;
    const rung = new THREE.Mesh(rungGeo, material);
    rung.position.set(0, y, 0);
    rung.rotation.y = -angle;
    group.add(rung);
  }

  return { group, geometries };
}

export function DnaCanvas({ variant, className = '' }: DnaCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let prefersReducedMotion = motionQuery.matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      variant === 'macro' ? 36 : 42,
      Math.max(1, container.clientWidth) / Math.max(1, container.clientHeight),
      0.1,
      100,
    );
    const baseCameraZ = variant === 'macro' ? 10.5 : 14;
    camera.position.set(0, 0, baseCameraZ);

    // Studio soft lighting tuned to match pearlescent matte 3D renders
    const hemiLight = new THREE.HemisphereLight(
      LIGHT_THEME.hemiSky,
      LIGHT_THEME.hemiGround,
      LIGHT_THEME.hemiIntensity,
    );
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, LIGHT_THEME.keyIntensity);
    keyLight.position.set(6, 9, 10);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(
      LIGHT_THEME.fillColor,
      LIGHT_THEME.fillIntensity,
    );
    fillLight.position.set(-8, -4, 6);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(
      LIGHT_THEME.rimColor,
      LIGHT_THEME.rimIntensity,
    );
    rimLight.position.set(0, 6, -8);
    scene.add(rimLight);

    const material = new THREE.MeshStandardMaterial({
      color: LIGHT_THEME.matColor,
      roughness: LIGHT_THEME.roughness,
      metalness: LIGHT_THEME.metalness,
    });

    const getTargets = (isDark: boolean): ThemeTargets => {
      const cfg = isDark ? DARK_THEME : LIGHT_THEME;
      return {
        matColor: new THREE.Color(cfg.matColor),
        roughness: cfg.roughness,
        metalness: cfg.metalness,
        hemiSky: new THREE.Color(cfg.hemiSky),
        hemiGround: new THREE.Color(cfg.hemiGround),
        hemiIntensity: cfg.hemiIntensity,
        keyIntensity: cfg.keyIntensity,
        fillColor: new THREE.Color(cfg.fillColor),
        fillIntensity: cfg.fillIntensity,
        rimColor: new THREE.Color(cfg.rimColor),
        rimIntensity: cfg.rimIntensity,
      };
    };

    let themeTarget = getTargets(document.documentElement.classList.contains('dark'));

    const applyThemeImmediate = (target: ThemeTargets) => {
      material.color.copy(target.matColor);
      material.roughness = target.roughness;
      material.metalness = target.metalness;
      hemiLight.color.copy(target.hemiSky);
      hemiLight.groundColor.copy(target.hemiGround);
      hemiLight.intensity = target.hemiIntensity;
      keyLight.intensity = target.keyIntensity;
      fillLight.color.copy(target.fillColor);
      fillLight.intensity = target.fillIntensity;
      rimLight.color.copy(target.rimColor);
      rimLight.intensity = target.rimIntensity;
    };
    applyThemeImmediate(themeTarget);

    const themeObserver = new MutationObserver(() => {
      themeTarget = getTargets(document.documentElement.classList.contains('dark'));
      if (prefersReducedMotion) {
        applyThemeImmediate(themeTarget);
        renderer.render(scene, camera);
      }
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });

    const allGeometries: THREE.BufferGeometry[] = [];
    const instances: HelixInstance[] = [];
    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    if (variant === 'radial') {
      const configs = [
        { pos: [-7.2, 4.0, -0.5], rot: [0.35, 0.2, -0.82], scale: 1.05, spin: 0.38, phase: 0.0 },
        { pos: [-0.2, 6.2, -1.2], rot: [0.25, 0.1, 0.12], scale: 0.95, spin: -0.34, phase: 1.1 },
        { pos: [7.0, 3.8, -0.4], rot: [-0.25, -0.2, 0.78], scale: 1.05, spin: 0.42, phase: 2.2 },
        { pos: [-6.8, -4.1, -0.6], rot: [-0.3, 0.25, -2.25], scale: 1.0, spin: -0.36, phase: 3.1 },
        { pos: [0.1, -5.8, -0.9], rot: [0.22, -0.15, 0.08], scale: 0.92, spin: 0.32, phase: 4.4 },
        { pos: [6.9, -3.9, -0.5], rot: [0.3, -0.25, 2.28], scale: 1.02, spin: -0.4, phase: 5.2 },
      ];

      for (const cfg of configs) {
        const { group, geometries } = buildDnaHelix(material, {
          turns: 2.1,
          height: 11.5,
          radius: 1.05,
          tubeRadius: 0.2,
          rungCount: 22,
          rungRadius: 0.065,
        });
        allGeometries.push(...geometries);

        const pivot = new THREE.Group();
        pivot.position.set(cfg.pos[0], cfg.pos[1], cfg.pos[2]);
        pivot.rotation.set(cfg.rot[0], cfg.rot[1], cfg.rot[2]);
        pivot.scale.setScalar(cfg.scale);
        pivot.add(group);
        rootGroup.add(pivot);

        instances.push({
          pivot,
          spinner: group,
          spinSpeed: cfg.spin,
          basePos: new THREE.Vector3(cfg.pos[0], cfg.pos[1], cfg.pos[2]),
          baseRot: new THREE.Euler(cfg.rot[0], cfg.rot[1], cfg.rot[2]),
          phase: cfg.phase,
          floatAmp: 0.18,
        });
      }
    } else {
      const { group, geometries } = buildDnaHelix(material, {
        turns: 1.85,
        height: 17.5,
        radius: 2.25,
        tubeRadius: 0.44,
        rungCount: 24,
        rungRadius: 0.145,
      });
      allGeometries.push(...geometries);

      const pivot = new THREE.Group();
      pivot.position.set(0.4, -0.2, -1.5);
      pivot.rotation.set(0.28, -0.15, -0.46);
      pivot.add(group);
      rootGroup.add(pivot);

      instances.push({
        pivot,
        spinner: group,
        spinSpeed: 0.24,
        basePos: new THREE.Vector3(0.4, -0.2, -1.5),
        baseRot: new THREE.Euler(0.28, -0.15, -0.46),
        phase: 0,
        floatAmp: 0.14,
      });
    }

    // Responsive camera + scale adaptation across mobile, tablet, and desktop
    const updateSize = () => {
      const width = Math.max(1, container.clientWidth);
      const height = Math.max(1, container.clientHeight);
      const aspect = width / height;
      camera.aspect = aspect;

      if (variant === 'radial') {
        const responsiveFactor = aspect < 1 ? 1.32 : aspect < 1.35 ? 1.15 : 1;
        camera.position.z = baseCameraZ * responsiveFactor;
        rootGroup.scale.setScalar(aspect < 0.85 ? 0.82 : 1);
      } else {
        camera.position.z = aspect < 1 ? baseCameraZ * 1.25 : baseCameraZ;
      }

      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
    };
    updateSize();

    const resizeObserver = new ResizeObserver(updateSize);
    resizeObserver.observe(container);

    // Subtle pointer parallax & scroll-reactive rotation
    const targetPointer = { x: 0, y: 0 };
    const currentPointer = { x: 0, y: 0 };
    let targetScrollRatio = 0;
    let currentScrollRatio = 0;

    const handlePointerMove = (e: PointerEvent) => {
      if (variant !== 'radial') return;
      const rect = container.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      targetPointer.x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      targetPointer.y = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    };

    const handleScroll = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      targetScrollRatio = Math.min(1, Math.max(0, window.scrollY / maxScroll));
    };

    if (variant === 'radial') {
      window.addEventListener('pointermove', handlePointerMove, { passive: true });
    }
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    let isVisible = true;
    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.01 },
    );
    io.observe(container);

    const handleMotionChange = (e: MediaQueryListEvent) => {
      prefersReducedMotion = e.matches;
      if (prefersReducedMotion) {
        applyThemeImmediate(themeTarget);
        renderer.render(scene, camera);
      }
    };
    motionQuery.addEventListener('change', handleMotionChange);

    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;

    renderer.render(scene, camera);

    const animate = (now: number) => {
      rafId = window.requestAnimationFrame(animate);
      if (!isVisible || document.hidden || prefersReducedMotion) {
        lastTime = now;
        return;
      }

      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      elapsed += dt;

      // Smoothly interpolate theme material & studio lights
      const lerpAlpha = 1 - Math.exp(-8 * dt);
      material.color.lerp(themeTarget.matColor, lerpAlpha);
      material.roughness += (themeTarget.roughness - material.roughness) * lerpAlpha;
      material.metalness += (themeTarget.metalness - material.metalness) * lerpAlpha;
      hemiLight.color.lerp(themeTarget.hemiSky, lerpAlpha);
      hemiLight.groundColor.lerp(themeTarget.hemiGround, lerpAlpha);
      hemiLight.intensity += (themeTarget.hemiIntensity - hemiLight.intensity) * lerpAlpha;
      keyLight.intensity += (themeTarget.keyIntensity - keyLight.intensity) * lerpAlpha;
      fillLight.color.lerp(themeTarget.fillColor, lerpAlpha);
      fillLight.intensity += (themeTarget.fillIntensity - fillLight.intensity) * lerpAlpha;
      rimLight.color.lerp(themeTarget.rimColor, lerpAlpha);
      rimLight.intensity += (themeTarget.rimIntensity - rimLight.intensity) * lerpAlpha;

      currentScrollRatio += (targetScrollRatio - currentScrollRatio) * 0.06;

      for (const item of instances) {
        item.spinner.rotation.y += item.spinSpeed * dt;
        item.pivot.position.y =
          item.basePos.y +
          Math.sin(elapsed * 0.7 + item.phase) * item.floatAmp +
          (variant === 'macro' ? currentScrollRatio * 0.85 : 0);
        item.pivot.rotation.x =
          item.baseRot.x +
          Math.cos(elapsed * 0.45 + item.phase) * 0.04 +
          currentScrollRatio * 0.25;
      }

      if (variant === 'radial') {
        currentPointer.x += (targetPointer.x - currentPointer.x) * 0.05;
        currentPointer.y += (targetPointer.y - currentPointer.y) * 0.05;
        rootGroup.rotation.y = currentPointer.x * 0.09 + currentScrollRatio * 0.35;
        rootGroup.rotation.x = -currentPointer.y * 0.07;
      } else {
        rootGroup.rotation.z = currentScrollRatio * 0.14;
      }

      renderer.render(scene, camera);
    };

    rafId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      io.disconnect();
      themeObserver.disconnect();
      motionQuery.removeEventListener('change', handleMotionChange);
      window.removeEventListener('scroll', handleScroll);
      if (variant === 'radial') {
        window.removeEventListener('pointermove', handlePointerMove);
      }
      for (const geo of allGeometries) geo.dispose();
      material.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [variant]);

  return <div ref={containerRef} aria-hidden="true" className={className} />;
}
