"use client";

import React, { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { getSoftParticleTexture } from "./Food3DTextures";

interface AtmosphereProps {
  categorySlug: string;
}

type EffectMode = "steam" | "pizza-steam" | "chocolate" | "mayo" | "motes";

function resolveEffectMode(categorySlug: string): EffectMode {
  if (categorySlug === "burgers") return "steam";
  if (categorySlug === "pizza") return "pizza-steam";
  if (categorySlug === "brownies-and-chocolate") return "chocolate";
  if (categorySlug === "rolls") return "mayo";
  if (categorySlug === "fries-and-momos") return "steam";
  return "motes";
}

function createSeededRandom(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function CategoryParticles({ categorySlug }: AtmosphereProps) {
  const mode = resolveEffectMode(categorySlug);
  const pointsRef = useRef<THREE.Points>(null);
  const texture = useMemo(() => getSoftParticleTexture(), []);

  const count = mode === "steam" || mode === "pizza-steam" ? 36 : 28;

  const { positions, speeds, phases, colors } = useMemo(() => {
    const rand = createSeededRandom(
      categorySlug.split("").reduce((acc, ch) => acc + ch.charCodeAt(0), 29)
    );
    const pos = new Float32Array(count * 3);
    const spd = new Float32Array(count);
    const ph = new Float32Array(count);
    const col = new Float32Array(count * 3);

    const cPrimary = new THREE.Color(
      mode === "chocolate"
        ? "#4a2511"
        : mode === "mayo"
          ? "#fff6dc"
          : mode === "motes"
            ? "#ffd400"
            : "#f5f5f5"
    );
    const cSecondary = new THREE.Color(
      mode === "chocolate"
        ? "#d99b38"
        : mode === "mayo"
          ? "#ffd400"
          : "#ffc000"
    );

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      const spreadX = mode === "mayo" ? 2.5 : 1.8;
      pos[i3] = (rand() - 0.5) * spreadX;
      pos[i3 + 1] = (rand() - 0.5) * 2.2;
      pos[i3 + 2] = (rand() - 0.5) * 1.0;

      spd[i] = 0.28 + rand() * 0.42;
      ph[i] = rand() * Math.PI * 2;

      const mixColor = cPrimary.clone().lerp(cSecondary, rand() * 0.45);
      col[i3] = mixColor.r;
      col[i3 + 1] = mixColor.g;
      col[i3 + 2] = mixColor.b;
    }

    return { positions: pos, speeds: spd, phases: ph, colors: col };
  }, [count, mode, categorySlug]);

  useFrame((state, delta) => {
    const pts = pointsRef.current;
    if (!pts) return;
    const attr = pts.geometry.getAttribute("position") as THREE.BufferAttribute;
    const arr = attr.array as Float32Array;
    const t = state.clock.elapsedTime;

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      const speed = speeds[i];
      const phase = phases[i];

      if (mode === "steam" || mode === "pizza-steam") {
        arr[i3 + 1] += delta * speed * 0.62;
        arr[i3] += Math.sin(t * 1.2 + phase) * delta * 0.14;
        if (arr[i3 + 1] > 1.7) {
          arr[i3 + 1] = -0.25;
          arr[i3] = Math.sin(phase) * 0.8;
        }
      } else if (mode === "chocolate") {
        arr[i3 + 1] -= delta * speed * 0.42;
        arr[i3] += Math.cos(t * 0.8 + phase) * delta * 0.08;
        if (arr[i3 + 1] < -1.3) {
          arr[i3 + 1] = 1.2;
          arr[i3] = Math.sin(phase) * 0.75;
        }
      } else if (mode === "mayo") {
        const angle = t * speed * 0.7 + phase;
        const radius = 1.1 + (i % 4) * 0.18;
        arr[i3] = Math.cos(angle) * radius;
        arr[i3 + 1] = Math.sin(angle * 1.1) * 0.52;
        arr[i3 + 2] = Math.sin(angle) * 0.35;
      } else {
        arr[i3 + 1] += Math.sin(t * speed + phase) * delta * 0.15;
        arr[i3] += Math.cos(t * speed * 0.8 + phase) * delta * 0.1;
      }
    }

    attr.needsUpdate = true;
  });

  const pointSize =
    mode === "steam" || mode === "pizza-steam"
      ? 0.58
      : mode === "chocolate"
        ? 0.26
        : mode === "mayo"
          ? 0.32
          : 0.18;

  const opacity =
    mode === "steam" || mode === "pizza-steam"
      ? 0.24
      : mode === "chocolate"
        ? 0.52
        : mode === "mayo"
          ? 0.38
          : 0.32;

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={pointSize}
        map={texture ?? undefined}
        vertexColors
        transparent
        opacity={opacity}
        depthWrite={false}
        blending={
          mode === "chocolate" ? THREE.NormalBlending : THREE.AdditiveBlending
        }
        sizeAttenuation
      />
    </points>
  );
}

export default function ThreeFoodAtmosphere({
  categorySlug,
}: AtmosphereProps) {
  return (
    <div
      className="pointer-events-none absolute inset-0 z-20"
      aria-hidden="true"
    >
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [0, 0, 4.2], fov: 42 }}
        gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
      >
        <ambientLight intensity={0.6} />
        <pointLight position={[2.5, 2.5, 2]} intensity={1.3} color="#FFD400" />
        <CategoryParticles categorySlug={categorySlug} />
      </Canvas>
    </div>
  );
}
