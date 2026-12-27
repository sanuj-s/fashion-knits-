'use client';

import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';

type View = 'exterior' | 'production';
type Box = { p: [number, number, number]; s: [number, number, number]; c?: string };
export type SceneControls = { azimuth: number; view: View; reset: number };

function seeded(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function Boxes({ boxes, color, metalness = 0, roughness = 0.8 }: {
  boxes: Box[]; color: string; metalness?: number; roughness?: number;
}) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  useEffect(() => {
    if (!mesh.current) return;
    const transform = new THREE.Object3D();
    boxes.forEach((box, i) => {
      transform.position.set(...box.p);
      transform.scale.set(...box.s);
      transform.updateMatrix();
      mesh.current!.setMatrixAt(i, transform.matrix);
      if (box.c) mesh.current!.setColorAt(i, new THREE.Color(box.c));
    });
    mesh.current.instanceMatrix.needsUpdate = true;
    if (mesh.current.instanceColor) mesh.current.instanceColor.needsUpdate = true;
    mesh.current.computeBoundingSphere();
  }, [boxes]);
  if (!boxes.length) return null;
  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, boxes.length]} castShadow receiveShadow>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial color={color} metalness={metalness} roughness={roughness} />
    </instancedMesh>
  );
}

function makeArchitecture() {
  const rand = seeded(49);
  const ribs: Box[] = [], frames: Box[] = [], glass: Box[] = [], trim: Box[] = [];
  const walls: Box[] = [], roof: Box[] = [], interior: Box[] = [], machine: Box[] = [];
  const legs: Box[] = [], paving: Box[] = [], paint: Box[] = [];
  const add = (list: Box[], p: Box['p'], s: Box['s'], c?: string) => list.push({ p, s, c });
  const glassColors = ['#68818a', '#536b75', '#71878d', '#465e69', '#5e7580'];
  // Standing-seam metal panels on the three visible elevations.
  for (let x = -8.95; x <= 8.95; x += 0.18) {
    add(ribs, [x, 5.65, 4.025], [0.025, 2.9, 0.045]);
    add(ribs, [x, 5.65, -4.025], [0.025, 2.9, 0.045]);
  }
  for (let z = -3.95; z <= 3.95; z += 0.18) {
    add(ribs, [9.025, 5.65, z], [0.045, 2.9, 0.025]);
    add(ribs, [-9.025, 5.65, z], [0.045, 2.9, 0.025]);
  }
  const frontWindow = (x: number, y: number, w: number, h: number, z: number) => {
    add(frames, [x, y, z], [w + 0.12, h + 0.12, 0.09]);
    const n = Math.max(2, Math.round(w / 0.65));
    for (let j = 0; j < n; j++) {
      add(glass, [x - w / 2 + (j + 0.5) * w / n, y, z + 0.055], [w / n - 0.035, h, 0.035], glassColors[Math.floor(rand() * glassColors.length)]);
    }
    add(trim, [x, y + h / 2 + 0.1, z + 0.11], [w + 0.25, 0.07, 0.32]);
  };
  for (const x of [-7.4, -5.0, -2.6, -0.2, 6.5, 8.1]) frontWindow(x, 1.75, 1.35, 0.9, 4.045);
  for (const x of [-7.1, -4.2, -1.3, 1.6, 4.5, 7.4]) frontWindow(x, 5.45, 1.85, 0.94, 4.06);
  for (const z of [-2.7, -0.9, 0.9, 2.7]) {
    for (const y of [1.75, 5.45]) {
      add(frames, [9.045, y, z], [0.1, 1.08, 1.48]);
      add(glass, [9.105, y, z], [0.035, 0.92, 1.34], glassColors[Math.floor(rand() * glassColors.length)]);
      add(trim, [9.16, y + 0.58, z], [0.34, 0.07, 1.62]);
    }
  }
  // Concrete courses, glazing, entrance canopy and roof fittings.
  add(walls, [0, 0.16, 0], [18.18, 0.32, 8.18]);
  add(walls, [0, 2.05, 4], [18, 3.9, 0.18]);
  add(walls, [0, 2.05, -4], [18, 3.9, 0.18]);
  add(walls, [9, 2.05, 0], [0.18, 3.9, 8]);
  add(walls, [-9, 2.05, 0], [0.18, 3.9, 8]);
  add(trim, [0, 4.15, 0], [18.3, 0.16, 8.3]);
  add(trim, [0, 7.22, 0], [18.3, 0.16, 8.3]);
  add(roof, [0, 7.32, 0], [18.05, 0.13, 8.05]);
  for (const x of [-6, -2, 2, 6]) {
    add(roof, [x, 7.48, -1.4], [2.2, 0.24, 1.25]);
    add(trim, [x, 7.62, -1.4], [2.05, 0.055, 1.1]);
  }
  add(frames, [3.15, 1.42, 4.14], [2.65, 2.5, 0.12]);
  add(glass, [3.15, 1.42, 4.22], [2.4, 2.25, 0.05], '#425861');
  add(trim, [3.15, 1.42, 4.27], [0.06, 2.3, 0.06]);
  add(trim, [3.15, 2.84, 4.72], [3.65, 0.16, 1.55]);
  for (const x of [1.47, 4.83]) add(trim, [x, 1.42, 5.28], [0.075, 2.8, 0.075]);
  add(paving, [0, 0.025, 4.9], [18.8, 0.05, 1.7]);
  add(paving, [9.55, 0.025, 0], [1.1, 0.05, 10]);
  for (let x = -13; x <= 13; x += 2.6) add(paint, [x, 0.018, 8.3], [1.3, 0.014, 0.055]);
  // Interior production stations, revealed by the sectional view.
  add(interior, [0, 0.35, 0], [17.8, 0.14, 7.8]);
  for (let x = -7.3; x <= 7.4; x += 2.05) {
    for (const z of [-2.65, -0.75, 1.15]) {
      add(interior, [x, 1.15, z], [1.5, 0.1, 0.83]);
      for (const dx of [-0.58, 0.58]) for (const dz of [-0.29, 0.29]) {
        add(legs, [x + dx, 0.72, z + dz], [0.065, 0.8, 0.065]);
      }
      add(machine, [x + 0.12, 1.29, z], [0.89, 0.16, 0.45]);
      add(machine, [x + 0.43, 1.55, z], [0.2, 0.48, 0.36]);
      add(machine, [x + 0.12, 1.74, z], [0.74, 0.17, 0.34]);
      add(legs, [x - 0.2, 1.49, z], [0.045, 0.35, 0.045]);
    }
  }
  return { ribs, frames, glass, trim, walls, roof, interior, machine, legs, paving, paint };
}

function SurfaceTextures() {
  const { scene } = useThree();
  const textures = useMemo(() => {
    const random = seeded(310);
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 256;
    const ctx = canvas.getContext('2d')!;
    const data = ctx.createImageData(256, 256);
    for (let i = 0; i < data.data.length; i += 4) {
      const v = 105 + Math.floor(random() * 23);
      data.data[i] = v; data.data[i + 1] = v; data.data[i + 2] = v; data.data[i + 3] = 255;
    }
    ctx.putImageData(data, 0, 0);
    const ground = new THREE.CanvasTexture(canvas);
    ground.colorSpace = THREE.SRGBColorSpace;
    ground.wrapS = ground.wrapT = THREE.RepeatWrapping;
    ground.repeat.set(42, 42);
    const envCanvas = document.createElement('canvas');
    envCanvas.width = 512; envCanvas.height = 256;
    const e = envCanvas.getContext('2d')!;
    const sky = e.createLinearGradient(0, 0, 0, 256);
    sky.addColorStop(0, '#a4b5c5'); sky.addColorStop(0.42, '#d9d4c3');
    sky.addColorStop(0.52, '#78858b'); sky.addColorStop(0.58, '#444b4d'); sky.addColorStop(1, '#292722');
    e.fillStyle = sky; e.fillRect(0, 0, 512, 256);
    e.fillStyle = '#eee3ce'; e.fillRect(65, 45, 95, 15); e.fillRect(335, 52, 70, 9);
    const env = new THREE.CanvasTexture(envCanvas);
    env.mapping = THREE.EquirectangularReflectionMapping;
    env.colorSpace = THREE.SRGBColorSpace;
    return { ground, env };
  }, []);
  useEffect(() => {
    scene.environment = textures.env;
    return () => { scene.environment = null; textures.env.dispose(); textures.ground.dispose(); };
  }, [scene, textures]);
  return textures.ground;
}

function Landscape() {
  const { leaves, trunks } = useMemo(() => {
    const rand = seeded(18);
    const leaves: { p: THREE.Vector3; s: THREE.Vector3; c: string; r: number }[] = [];
    const trunks: Box[] = [];
    const trees = [[-10.7, 3.4, 2.7], [-11.3, 0.6, 3.2], [-11, -2.7, 2.8], [-7.8, 6.1, 2.1], [-5.6, 6.2, 1.8], [10.9, -3.2, 2.6]];
    const palette = ['#465442', '#52614b', '#657053', '#394939', '#748064'];
    trees.forEach(([x, z, h]) => {
      trunks.push({ p: [x, h * 0.33, z], s: [0.13, h * 0.66, 0.13] });
      for (let i = 0; i < 145; i++) {
        const a = rand() * Math.PI * 2;
        const r = Math.sqrt(rand()) * h * 0.39;
        const y = h * 0.72 + (rand() - 0.4) * h * 0.5 * (1 - r / h);
        leaves.push({
          p: new THREE.Vector3(x + Math.cos(a) * r, y, z + Math.sin(a) * r),
          s: new THREE.Vector3(0.16 + rand() * 0.2, 0.09 + rand() * 0.16, 0.17 + rand() * 0.22),
          c: palette[Math.floor(rand() * palette.length)], r: rand() * 6.28,
        });
      }
    });
    return { leaves, trunks };
  }, []);
  const ref = useRef<THREE.InstancedMesh>(null);
  useEffect(() => {
    if (!ref.current) return;
    const o = new THREE.Object3D();
    leaves.forEach((leaf, i) => {
      o.position.copy(leaf.p); o.scale.copy(leaf.s); o.rotation.set(0.2, leaf.r, 0.15); o.updateMatrix();
      ref.current!.setMatrixAt(i, o.matrix);
      ref.current!.setColorAt(i, new THREE.Color(leaf.c));
    });
    ref.current.instanceMatrix.needsUpdate = true;
    if (ref.current.instanceColor) ref.current.instanceColor.needsUpdate = true;
    ref.current.computeBoundingSphere();
  }, [leaves]);
  return <>
    <Boxes boxes={trunks} color="#584b39" />
    <instancedMesh ref={ref} args={[undefined, undefined, leaves.length]} castShadow receiveShadow>
      <icosahedronGeometry args={[1, 0]} />
      <meshStandardMaterial color="white" roughness={1} flatShading />
    </instancedMesh>
  </>;
}

function CameraRig({ controls }: { controls: SceneControls }) {
  const { camera, size, invalidate } = useThree();
  useEffect(() => { invalidate(); }, [controls, invalidate, size.width, size.height]);
  const current = useRef({ angle: 0.67, radius: 32, reset: 0 });
  useFrame((_, dt) => {
    const state = controls;
    const c = current.current;
    const targetAngle = 0.67 + state.azimuth;
    const targetRadius = Math.max(23, 39 / Math.max(size.width / size.height, 0.65)) + (state.view === 'production' ? 1.5 : 0);
    const damping = 1 - Math.exp(-Math.min(dt, 0.05) * 5);
    c.angle += (targetAngle - c.angle) * damping;
    c.radius += (targetRadius - c.radius) * damping;
    const elevation = state.view === 'production' ? 0.69 : 0.29;
    const horizontal = c.radius * Math.cos(elevation);
    camera.position.set(Math.sin(c.angle) * horizontal, 3.1 + Math.sin(elevation) * c.radius, Math.cos(c.angle) * horizontal);
    camera.lookAt(0, 3.1, 0);
    if (Math.abs(targetAngle - c.angle) > 0.001 || Math.abs(targetRadius - c.radius) > 0.01) invalidate();
  });
  return null;
}

function FactoryModel({ controls, view }: { controls: SceneControls; view: View }) {
  const a = useMemo(makeArchitecture, []);
  const ground = SurfaceTextures();
  const pipes = useMemo(() => [
    new THREE.Vector3(-8.7, 2.9, 4.24), new THREE.Vector3(8.7, 2.9, 4.24),
    new THREE.Vector3(9.22, 2.9, 3.7), new THREE.Vector3(9.22, 2.9, -3.7),
  ], []);
  const pipeGeometry = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pipes, false, 'catmullrom', 0.04), 72, 0.045, 8, false), [pipes]);
  useEffect(() => () => pipeGeometry.dispose(), [pipeGeometry]);
  return <>
    <color attach="background" args={['#222625']} />
    <fog attach="fog" args={['#222625', 37, 83]} />
    <hemisphereLight args={['#d9e4e7', '#5c5041', 1.5]} />
    <directionalLight position={[4, 16, 10]} intensity={2.4} color="#f4e4c8" castShadow
      shadow-mapSize={[2048, 2048]} shadow-camera-left={-19} shadow-camera-right={19}
      shadow-camera-top={18} shadow-camera-bottom={-18} shadow-normalBias={0.04} shadow-bias={-0.00015} />
    <directionalLight position={[-9, 8, -8]} intensity={1.8} color="#a8c8db" />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.018, 0]} receiveShadow>
      <planeGeometry args={[150, 150]} />
      <meshStandardMaterial map={ground} color="#77736b" roughness={0.96} />
    </mesh>
    <Boxes boxes={a.paving} color="#8a8273" />
    <Boxes boxes={a.paint} color="#c3bca5" />
    {view === 'exterior' ? <>
      <Boxes boxes={a.walls} color="#b5ad99" />
      <RoundedBox args={[18, 3.06, 8]} radius={0.045} smoothness={2} position={[0, 5.68, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#74746d" metalness={0.48} roughness={0.55} />
      </RoundedBox>
      <Boxes boxes={a.ribs} color="#828177" metalness={0.5} roughness={0.55} />
      <Boxes boxes={a.frames} color="#373d3a" metalness={0.55} roughness={0.45} />
      <Boxes boxes={a.glass} color="white" metalness={0.7} roughness={0.22} />
      <Boxes boxes={a.trim} color="#8d8879" metalness={0.45} roughness={0.5} />
      <Boxes boxes={a.roof} color="#55564f" metalness={0.4} />
      <mesh geometry={pipeGeometry} castShadow><meshStandardMaterial color="#827059" roughness={0.6} /></mesh>
    </> : <>
      <Boxes boxes={a.interior} color="#a99a7f" />
      <Boxes boxes={a.machine} color="#ddd5c1" metalness={0.15} roughness={0.45} />
      <Boxes boxes={a.legs} color="#454c49" metalness={0.45} />
      <Boxes boxes={a.trim.filter(b => b.p[1] > 7)} color="#777467" metalness={0.6} />
      <RoundedBox args={[18, 3.4, 0.16]} radius={0.04} position={[0, 2, -4]} castShadow receiveShadow>
        <meshStandardMaterial color="#b9a788" roughness={0.85} />
      </RoundedBox>
      {[-8.7, -4.4, 0, 4.4, 8.7].map(x => <mesh key={x} position={[x, 3.6, -3.85]} castShadow>
        <boxGeometry args={[0.17, 6.5, 0.17]} /><meshStandardMaterial color="#66665e" metalness={0.45} />
      </mesh>)}
    </>}
    <Landscape />
    <CameraRig controls={controls} />
  </>;
}

export default function FactoryScene({ controls, view, onReady }: {
  controls: SceneControls; view: View; onReady: () => void;
}) {
  return <Canvas frameloop="demand" shadows dpr={[1, 1.5]} camera={{ fov: 34, near: 0.1, far: 180 }}
    gl={{ antialias: true, powerPreference: 'high-performance' }}
    onCreated={({ gl }) => {
      gl.toneMapping = THREE.ACESFilmicToneMapping;
      gl.toneMappingExposure = 1.12;
      gl.shadowMap.type = THREE.PCFSoftShadowMap;
      onReady();
    }}>
    <FactoryModel controls={controls} view={view} />
  </Canvas>;
}
