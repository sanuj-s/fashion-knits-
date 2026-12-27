'use client';

import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { ScrollTrigger } from '@/lib/animations';

class WoundThread extends THREE.Curve<THREE.Vector3> {
  constructor() { super(); }
  getPoint(t: number, target = new THREE.Vector3()) {
    const angle = t * Math.PI * 2 * 62;
    const radius = 0.55 + Math.sin(t * Math.PI) * 0.055;
    return target.set(Math.cos(angle) * radius, (t - 0.5) * 1.72, Math.sin(angle) * radius);
  }
}

function Spool() {
  const group = useRef<THREE.Group>(null);
  const target = useRef(0);
  const { gl, invalidate } = useThree();
  const thread = useMemo(() => new THREE.TubeGeometry(new WoundThread(), 1488, 0.022, 5, false), []);
  useEffect(() => () => thread.dispose(), [thread]);
  useEffect(() => {
    const stage = gl.domElement.closest('[data-thread-scene]');
    if (!stage) return;
    const trigger = ScrollTrigger.create({
      trigger: stage,
      start: 'top bottom',
      end: 'bottom top',
      onUpdate: (self) => {
        target.current = self.progress;
        invalidate();
      },
    });
    target.current = trigger.progress;
    invalidate();
    return () => trigger.kill();
  }, [gl, invalidate]);

  useFrame(() => {
    if (!group.current) return;
    const desired = -0.48 + target.current * 0.5;
    const delta = desired - group.current.rotation.z;
    group.current.rotation.z += delta * 0.12;
    group.current.rotation.y = -0.35 + target.current * 0.8;
    if (Math.abs(delta) > 0.001) invalidate();
  });

  return (
    <group ref={group} rotation={[0.14, -0.35, -0.48]}>
      <mesh>
        <cylinderGeometry args={[0.54, 0.54, 1.82, 64]} />
        <meshStandardMaterial color="#c4ae88" roughness={0.95} />
      </mesh>
      <mesh geometry={thread}>
        <meshStandardMaterial color="#eadcc0" roughness={0.92} />
      </mesh>
      {[-1, 1].map((side) => (
        <group key={side} position={[0, side * 0.96, 0]}>
          <mesh>
            <cylinderGeometry args={[0.77, 0.77, 0.13, 64]} />
            <meshStandardMaterial color="#755033" roughness={0.55} />
          </mesh>
          <mesh position={[0, side * 0.12, 0]}>
            <cylinderGeometry args={[0.29, 0.32, 0.16, 48]} />
            <meshStandardMaterial color="#8d6440" roughness={0.5} />
          </mesh>
          <mesh position={[0, side * 0.205, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.105, 32]} />
            <meshStandardMaterial color="#38271e" side={THREE.DoubleSide} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export default function ThreadCanvas({ onReady }: { onReady: () => void }) {
  return (
    <Canvas onCreated={onReady} camera={{ position: [0, 1.1, 5.8], fov: 36 }} dpr={[1, 1.5]} frameloop="demand" gl={{ alpha: true, antialias: true }} fallback={null}>
      <ambientLight intensity={1.4} />
      <directionalLight position={[3, 4, 4]} intensity={3} color="#fff0d5" />
      <directionalLight position={[-3, 1, -2]} intensity={2} color="#c6d5df" />
      <Spool />
    </Canvas>
  );
}
