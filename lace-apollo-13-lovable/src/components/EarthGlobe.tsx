import { useRef, useMemo } from "react";
import { Canvas, useFrame, useThree, useLoader } from "@react-three/fiber";
import { OrbitControls, Stars, Html } from "@react-three/drei";
import * as THREE from "three";
import { TextureLoader } from "three";

function Earth() {
  const meshRef = useRef<THREE.Mesh>(null);
  const texture = useLoader(TextureLoader, "/earth-texture.jpg");
  const bumpMap = useLoader(TextureLoader, "/earth-bump.png");

  texture.colorSpace = THREE.SRGBColorSpace;

  useFrame((_, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += delta * 0.03;
    }
  });

  return (
    <group>
      <mesh ref={meshRef}>
        <sphereGeometry args={[2, 64, 64]} />
        <meshStandardMaterial
          map={texture}
          bumpMap={bumpMap}
          bumpScale={0.04}
          roughness={0.65}
          metalness={0.05}
        />
      </mesh>
      {/* Inner atmosphere */}
      <mesh scale={[1.02, 1.02, 1.02]}>
        <sphereGeometry args={[2, 64, 64]} />
        <meshBasicMaterial color="#6CB4EE" transparent opacity={0.1} side={THREE.BackSide} />
      </mesh>
      {/* Outer haze */}
      <mesh scale={[1.06, 1.06, 1.06]}>
        <sphereGeometry args={[2, 32, 32]} />
        <meshBasicMaterial color="#87CEEB" transparent opacity={0.04} side={THREE.BackSide} />
      </mesh>
    </group>
  );
}

// ── Conflict satellites: two converging paths toward one crossing point ──
// Simple straight paths in a flat plane above Earth.
// Both satellites head toward the same point. On resolution, one gently
// steers laterally — a small smooth offset, not a drastic angle change.

interface ConflictSatellitesProps {
  conflictPhase: "idle" | "alert" | "negotiating" | "resolved";
  midpointRef: React.RefObject<THREE.Vector3>;
  satNames: [string, string];
}

const PLANE_Y = 2.6;
const MAX_TRAIL = 300;
const CROSS_PT = new THREE.Vector3(0, PLANE_Y, 0);
// Path angles in XZ plane (measured from +X axis)
const ANGLE_A = 0.08; // ~4.5° — very nearly parallel
const ANGLE_B = -0.08; // ~-4.5° — small convergence, ~9° total
const STEER_ANGLE = 0.35; // ~20° — clear continuous steer away

function dirFromAngle(angle: number): THREE.Vector3 {
  return new THREE.Vector3(Math.cos(angle), 0, Math.sin(angle));
}

function ConflictSatellites({ conflictPhase, midpointRef, satNames }: ConflictSatellitesProps) {
  const timeRef = useRef(0);
  const sat1Ref = useRef<THREE.Mesh>(null);
  const sat2Ref = useRef<THREE.Mesh>(null);
  const glow1Ref = useRef<THREE.Mesh>(null);
  const glow2Ref = useRef<THREE.Mesh>(null);
  const label1Ref = useRef<THREE.Group>(null);
  const label2Ref = useRef<THREE.Group>(null);
  const trail1Ref = useRef<THREE.Line>(null);
  const trail2Ref = useRef<THREE.Line>(null);

  const trail1History = useRef<number[]>([]);
  const trail2History = useRef<number[]>([]);
  const trail1Arr = useMemo(() => new Float32Array(MAX_TRAIL * 3), []);
  const trail2Arr = useMemo(() => new Float32Array(MAX_TRAIL * 3), []);

  const resolvedAtRef = useRef<number | null>(null);
  // B's current heading angle — smoothly transitions on resolution
  const currentAngleB = useRef(ANGLE_B);
  // B's position is integrated frame-by-frame so direction changes produce smooth curves
  const posBRef = useRef<THREE.Vector3 | null>(null);

  useFrame((_, delta) => {
    if (conflictPhase === "idle") {
      timeRef.current = 0;
      trail1History.current = [];
      trail2History.current = [];
      resolvedAtRef.current = null;
      currentAngleB.current = ANGLE_B;
      posBRef.current = null;
      return;
    }

    timeRef.current += delta;
    const elapsed = timeRef.current;

    const speed = 0.18;
    const startT = -2.5; // slightly further back for more initial separation
    const tA = startT + elapsed * speed;

    // On resolution, smoothly rotate B's heading by a small angle
    const isResolved = conflictPhase === "resolved";
    if (isResolved && resolvedAtRef.current === null) {
      resolvedAtRef.current = elapsed;
    }
    if (resolvedAtRef.current !== null) {
      const f = Math.min(1, (elapsed - resolvedAtRef.current) * 0.2);
      const eased = 1 - Math.pow(1 - f, 3);
      // Steer B in positive direction (away from collision course)
      currentAngleB.current = ANGLE_B + STEER_ANGLE * eased;
    }

    // A: simple straight line from crossing point
    const dirA = dirFromAngle(ANGLE_A);
    const posA = new THREE.Vector3(
      CROSS_PT.x + dirA.x * tA,
      PLANE_Y,
      CROSS_PT.z + dirA.z * tA
    );

    // B: integrate position using current heading direction each frame
    // This produces a smooth curved trail when direction changes
    if (posBRef.current === null) {
      const dirB0 = dirFromAngle(ANGLE_B);
      posBRef.current = new THREE.Vector3(
        CROSS_PT.x + dirB0.x * startT,
        PLANE_Y,
        CROSS_PT.z + dirB0.z * startT
      );
    }
    const dirB = dirFromAngle(currentAngleB.current);
    posBRef.current.x += dirB.x * speed * delta;
    posBRef.current.z += dirB.z * speed * delta;
    const posB = posBRef.current.clone();

    // Update midpoint for camera
    midpointRef.current.lerpVectors(posA, posB, 0.5);

    if (sat1Ref.current) {
      sat1Ref.current.position.copy(posA);
      if (glow1Ref.current) glow1Ref.current.position.copy(posA);
      if (label1Ref.current) label1Ref.current.position.copy(posA);
    }
    if (sat2Ref.current) {
      sat2Ref.current.position.copy(posB);
      if (glow2Ref.current) glow2Ref.current.position.copy(posB);
      if (label2Ref.current) label2Ref.current.position.copy(posB);
    }

    // Pulse during alert
    if (conflictPhase === "alert" && sat1Ref.current && sat2Ref.current) {
      const pulse = 1 + Math.sin(Date.now() * 0.005) * 0.2;
      sat1Ref.current.scale.setScalar(pulse);
      sat2Ref.current.scale.setScalar(pulse);
    } else if (sat1Ref.current && sat2Ref.current) {
      sat1Ref.current.scale.setScalar(1);
      sat2Ref.current.scale.setScalar(1);
    }

    // Append to trail history
    trail1History.current.push(posA.x, posA.y, posA.z);
    trail2History.current.push(posB.x, posB.y, posB.z);
    if (trail1History.current.length > MAX_TRAIL * 3) {
      trail1History.current = trail1History.current.slice(-MAX_TRAIL * 3);
    }
    if (trail2History.current.length > MAX_TRAIL * 3) {
      trail2History.current = trail2History.current.slice(-MAX_TRAIL * 3);
    }

    // Update trail geometries
    const count1 = trail1History.current.length / 3;
    trail1Arr.fill(0);
    for (let i = 0; i < trail1History.current.length; i++) trail1Arr[i] = trail1History.current[i];
    if (trail1Ref.current) {
      const attr = trail1Ref.current.geometry.getAttribute("position") as THREE.BufferAttribute;
      (attr.array as Float32Array).set(trail1Arr);
      attr.needsUpdate = true;
      trail1Ref.current.geometry.setDrawRange(0, count1);
    }

    const count2 = trail2History.current.length / 3;
    trail2Arr.fill(0);
    for (let i = 0; i < trail2History.current.length; i++) trail2Arr[i] = trail2History.current[i];
    if (trail2Ref.current) {
      const attr = trail2Ref.current.geometry.getAttribute("position") as THREE.BufferAttribute;
      (attr.array as Float32Array).set(trail2Arr);
      attr.needsUpdate = true;
      trail2Ref.current.geometry.setDrawRange(0, count2);
    }
  });

  if (conflictPhase === "idle") return null;

  const isResolved = conflictPhase === "resolved";
  const satColor = isResolved ? "#00ff88" : "#ff4444";
  const trailAColor = isResolved ? "#00dd77" : "#ff5555";
  const trailBColor = isResolved ? "#44ffaa" : "#ffaa44";

  return (
    <>
      {/* Trails */}
      <primitive object={new THREE.Line()} ref={trail1Ref} renderOrder={5}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" count={MAX_TRAIL} array={trail1Arr} itemSize={3} />
        </bufferGeometry>
        <lineBasicMaterial color={trailAColor} transparent opacity={0.7} depthTest={false} />
      </primitive>
      <primitive object={new THREE.Line()} ref={trail2Ref} renderOrder={5}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" count={MAX_TRAIL} array={trail2Arr} itemSize={3} />
        </bufferGeometry>
        <lineBasicMaterial color={trailBColor} transparent opacity={0.7} depthTest={false} />
      </primitive>

      {/* Crossing point marker — 3D sphere */}
      <mesh position={[CROSS_PT.x, CROSS_PT.y, CROSS_PT.z]} renderOrder={6}>
        <sphereGeometry args={[0.07, 20, 20]} />
        <meshStandardMaterial
          color={isResolved ? "#00ff88" : "#ff0000"}
          emissive={isResolved ? "#00ff88" : "#ff0000"}
          emissiveIntensity={0.5}
          transparent opacity={isResolved ? 0.4 : 0.7}
          depthTest={false}
        />
      </mesh>
      <mesh position={[CROSS_PT.x, CROSS_PT.y, CROSS_PT.z]} renderOrder={5}>
        <sphereGeometry args={[0.14, 16, 16]} />
        <meshBasicMaterial
          color={isResolved ? "#00ff88" : "#ff0000"}
          transparent opacity={isResolved ? 0.08 : 0.15}
          depthTest={false}
        />
      </mesh>

      {/* Satellite A */}
      <mesh ref={sat1Ref} renderOrder={10}>
        <sphereGeometry args={[0.035, 20, 20]} />
        <meshStandardMaterial color={satColor} emissive={satColor} emissiveIntensity={0.6} depthTest={false} />
      </mesh>
      <mesh ref={glow1Ref} renderOrder={9}>
        <sphereGeometry args={[0.065, 16, 16]} />
        <meshBasicMaterial color={satColor} transparent opacity={0.15} depthTest={false} />
      </mesh>
      <group ref={label1Ref}>
        <Html center style={{ pointerEvents: "none", transform: "translateY(-12px) scale(0.9)", transformOrigin: "center bottom" }}>
          <div className="font-display text-[10px] whitespace-nowrap px-1 py-px rounded bg-background/70 border border-border/50 text-foreground">
            {satNames[0]}
          </div>
        </Html>
      </group>

      {/* Satellite B */}
      <mesh ref={sat2Ref} renderOrder={10}>
        <sphereGeometry args={[0.035, 20, 20]} />
        <meshStandardMaterial color={satColor} emissive={satColor} emissiveIntensity={0.6} depthTest={false} />
      </mesh>
      <mesh ref={glow2Ref} renderOrder={9}>
        <sphereGeometry args={[0.065, 16, 16]} />
        <meshBasicMaterial color={satColor} transparent opacity={0.15} depthTest={false} />
      </mesh>
      <group ref={label2Ref}>
        <Html center style={{ pointerEvents: "none", transform: "translateY(-12px) scale(0.9)", transformOrigin: "center bottom" }}>
          <div className="font-display text-[10px] whitespace-nowrap px-1 py-px rounded bg-background/70 border border-border/50 text-foreground">
            {satNames[1]}
          </div>
        </Html>
      </group>
    </>
  );
}

// ── Background orbital satellites ──

interface BackgroundSatellitesProps {
  count: number;
}

function BackgroundSatellites({ count }: BackgroundSatellitesProps) {
  const pointsRef = useRef<THREE.Points>(null);
  const mapped = Math.round((Math.min(count, 180000) / 180000) * 8000);
  const displayCount = Math.max(Math.round(mapped / 250) * 250, 250);

  const { positions, directions } = useMemo(() => {
    const pos = new Float32Array(displayCount * 3);
    const dir = new Float32Array(displayCount);
    for (let i = 0; i < displayCount; i++) {
      const radius = 2.3 + Math.random() * 2.0;
      const theta = Math.random() * Math.PI * 2;
      const phi = (Math.random() - 0.5) * Math.PI * 0.9;
      pos[i * 3] = radius * Math.cos(phi) * Math.cos(theta);
      pos[i * 3 + 1] = radius * Math.sin(phi);
      pos[i * 3 + 2] = radius * Math.cos(phi) * Math.sin(theta);
      dir[i] = Math.random() > 0.5 ? 1 : -1;
    }
    return { positions: pos, directions: dir };
  }, [displayCount]);

  useFrame((_, delta) => {
    if (!pointsRef.current) return;
    const posAttr = pointsRef.current.geometry.getAttribute("position") as THREE.BufferAttribute;
    const arr = posAttr.array as Float32Array;

    for (let i = 0; i < displayCount; i++) {
      const x = arr[i * 3], y = arr[i * 3 + 1], z = arr[i * 3 + 2];
      const radius = Math.sqrt(x * x + y * y + z * z);
      const theta = Math.atan2(z, x);
      const newTheta = theta + directions[i] * delta * 0.08;
      const cosAsin = Math.cos(Math.asin(y / radius));
      arr[i * 3] = radius * Math.cos(newTheta) * cosAsin;
      arr[i * 3 + 2] = radius * Math.sin(newTheta) * cosAsin;
    }
    posAttr.needsUpdate = true;
  });

  const pointSize = displayCount > 4000 ? 0.03 : displayCount > 1500 ? 0.04 : 0.05;

  return (
    <points ref={pointsRef} key={displayCount}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={displayCount} array={positions} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial size={pointSize} color="#00ffcc" transparent opacity={0.9} sizeAttenuation />
    </points>
  );
}

// ── Camera: top-down bird's eye during demo ──

function CameraZoom({ conflictPhase, controlsRef, satMidpointRef }: {
  conflictPhase: string;
  controlsRef: React.RefObject<any>;
  satMidpointRef: React.RefObject<THREE.Vector3>;
}) {
  const { camera } = useThree();
  const isAnimating = useRef(false);
  const savedPosition = useRef<THREE.Vector3 | null>(null);
  const savedTarget = useRef<THREE.Vector3 | null>(null);

  useFrame((_, delta) => {
    if ((conflictPhase === "alert" || conflictPhase === "negotiating") && !isAnimating.current) {
      isAnimating.current = true;
      savedPosition.current = camera.position.clone();
      if (controlsRef.current) {
        savedTarget.current = controlsRef.current.target.clone();
        controlsRef.current.enabled = false;
      }
    }

    // Track satellite midpoint — camera follows the action
    if (isAnimating.current && conflictPhase !== "idle" && satMidpointRef.current) {
      const mid = satMidpointRef.current;
      const targetPos = new THREE.Vector3(mid.x, 4.5, mid.z + 0.01);
      const targetLook = new THREE.Vector3(mid.x, PLANE_Y, mid.z);

      camera.position.lerp(targetPos, delta * 1.5);
      if (controlsRef.current) {
        controlsRef.current.target.lerp(targetLook, delta * 1.5);
        controlsRef.current.update();
      }
      camera.lookAt(targetLook);
    }

    // Only restore when user manually exits (idle)
    if (isAnimating.current && conflictPhase === "idle") {
      if (savedPosition.current) {
        camera.position.lerp(savedPosition.current, delta * 2.0);
        if (savedTarget.current && controlsRef.current) {
          controlsRef.current.target.lerp(savedTarget.current, delta * 2.0);
          controlsRef.current.update();
        }
        camera.lookAt(controlsRef.current?.target || new THREE.Vector3(0, 0, 0));
        if (camera.position.distanceTo(savedPosition.current) < 0.3) {
          isAnimating.current = false;
          savedPosition.current = null;
          savedTarget.current = null;
          if (controlsRef.current) controlsRef.current.enabled = true;
        }
      }
    }
  });

  return null;
}

// ── Main export ──

interface EarthGlobeProps {
  satelliteCount: number;
  conflictPair: [number, number] | null;
  conflictPhase: "idle" | "alert" | "negotiating" | "resolved";
  isAutonomous: boolean;
  satNames?: [string, string];
}

export function EarthGlobe({ satelliteCount, conflictPhase, satNames = ["SAT-A", "SAT-B"] }: EarthGlobeProps) {
  const controlsRef = useRef<any>(null);
  const satMidpointRef = useRef(new THREE.Vector3());

  return (
    <div className="w-full h-full">
      <Canvas
        camera={{ position: [0, 2, 12], fov: 45 }}
        gl={{ antialias: true, alpha: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.0 }}
        style={{ background: "transparent" }}
      >
        {/* Dimmed lighting for better panel readability */}
        <ambientLight intensity={1.0} />
        <directionalLight position={[5, 3, 5]} intensity={0.6} color="#fffaf0" />
        <directionalLight position={[-5, -3, -5]} intensity={0.4} color="#fffaf0" />
        <directionalLight position={[0, 5, -5]} intensity={0.3} color="#ffffff" />
        <directionalLight position={[0, -5, 5]} intensity={0.3} color="#ffffff" />

        <Stars radius={100} depth={50} count={3000} factor={4} fade speed={1} />

        <Earth />
        <BackgroundSatellites count={satelliteCount} />
        <ConflictSatellites conflictPhase={conflictPhase} midpointRef={satMidpointRef} satNames={satNames} />

        <CameraZoom conflictPhase={conflictPhase} controlsRef={controlsRef} satMidpointRef={satMidpointRef} />
        <OrbitControls
          ref={controlsRef}
          enablePan={false}
          minDistance={4}
          maxDistance={20}
          enableDamping
          dampingFactor={0.05}
          rotateSpeed={0.8}
          zoomSpeed={0.8}
        />
      </Canvas>
    </div>
  );
}
