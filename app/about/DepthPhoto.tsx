'use client';

import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber';
import { Suspense, useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';

const vertex = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const fragment = `
  uniform sampler2D uImage;
  uniform vec2 uResolution;
  uniform vec2 uImageSize;
  uniform vec2 uMotion;
  varying vec2 vUv;
  void main() {
    vec2 aspect = uResolution / uImageSize;
    float cover = max(aspect.x, aspect.y);
    vec2 crop = aspect / cover;
    vec2 uv = (vUv - 0.5) * crop + 0.5;
    // The facade and foreground foliage sit closer to the camera than the sky.
    float facade = smoothstep(0.49, 0.60, uv.x) *
      (1.0 - smoothstep(0.70 + (uv.x - 0.5) * 0.58, 0.75 + (uv.x - 0.5) * 0.58, uv.y)) *
      smoothstep(0.16, 0.23, uv.y);
    float foliage = (1.0 - smoothstep(0.25, 0.53, uv.x)) * (1.0 - smoothstep(0.72, 0.95, uv.y));
    float depth = 0.18 + 0.52 * facade + 0.40 * foliage;
    vec2 shift = uMotion * depth * 0.016;
    uv = clamp(uv + shift, vec2(0.001), vec2(0.999));
    gl_FragColor = texture2D(uImage, uv);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

function PhotoPlane({ host, onReady }: { host: React.RefObject<HTMLElement | null>; onReady: () => void }) {
  const texture = useLoader(THREE.TextureLoader, '/assets/about-cinema/exterior-study.webp');
  const { size, invalidate } = useThree();
  const target = useRef(new THREE.Vector2());
  const current = useRef(new THREE.Vector2());
  const uniforms = useMemo(() => ({
    uImage: { value: texture },
    uResolution: { value: new THREE.Vector2(size.width, size.height) },
    uImageSize: { value: new THREE.Vector2(texture.image.width, texture.image.height) },
    uMotion: { value: current.current },
  }), [texture, size.width, size.height]);
  useEffect(() => {
    texture.colorSpace = THREE.SRGBColorSpace;
    onReady();
    const el = host.current;
    if (!el) return;
    const move = (e: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      target.current.set((e.clientX - rect.left) / rect.width - .5, .5 - (e.clientY - rect.top) / rect.height);
      invalidate();
    };
    const leave = () => { target.current.set(0, 0); invalidate(); };
    const scroll = () => {
      const rect = el.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > window.innerHeight) return;
      target.current.y = Math.max(-.5, Math.min(.5, -rect.top / rect.height * .5));
      invalidate();
    };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', leave);
    window.addEventListener('scroll', scroll, { passive: true });
    invalidate();
    return () => {
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerleave', leave);
      window.removeEventListener('scroll', scroll);
    };
  }, [host, invalidate, onReady, texture]);
  useFrame(() => {
    current.current.lerp(target.current, .075);
    if (current.current.distanceTo(target.current) > .0005) invalidate();
  });
  return <mesh frustumCulled={false}>
    <planeGeometry args={[2, 2]} />
    <shaderMaterial uniforms={uniforms} vertexShader={vertex} fragmentShader={fragment} depthTest={false} depthWrite={false} />
  </mesh>;
}

export default function DepthPhoto(props: { host: React.RefObject<HTMLElement | null>; onReady: () => void }) {
  return <Canvas frameloop="demand" dpr={[1, 1.5]} gl={{ alpha: true, antialias: false }}>
    <Suspense fallback={null}><PhotoPlane {...props} /></Suspense>
  </Canvas>;
}
