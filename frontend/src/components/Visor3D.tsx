"use client";
import { Suspense, useRef, useEffect } from "react";
import { Canvas } from "@react-three/fiber";
import {
  OrbitControls, useGLTF, Environment,
  ContactShadows, Html, Center,
} from "@react-three/drei";
import * as THREE from "three";

// ── Modelo desde .glb ─────────────────────────────────────────────────────────
function ModeloGLB({ url, escala }: { url: string; escala: number }) {
  const { scene } = useGLTF(url, true);
  const clonado   = scene.clone();
  const groupRef  = useRef<THREE.Group>(null);

  // Auto-escalar para que siempre llene bien el visor
  useEffect(() => {
    if (!groupRef.current) return;

    // Calcular bounding box del modelo
    const box    = new THREE.Box3().setFromObject(groupRef.current);
    const size   = new THREE.Vector3();
    box.getSize(size);

    // El lado más grande del modelo
    const maxDim = Math.max(size.x, size.y, size.z);

    // Queremos que quepa en un cubo de tamaño 2.5
    const targetSize = 2.5;
    const factor     = maxDim > 0 ? targetSize / maxDim : 1;

    groupRef.current.scale.setScalar(factor * escala);

    // Centrar verticalmente
    const box2  = new THREE.Box3().setFromObject(groupRef.current);
    const center = new THREE.Vector3();
    box2.getCenter(center);
    groupRef.current.position.set(-center.x, -box2.min.y - (size.y * 0.95), -center.z);

  }, [url, escala]);

  clonado.traverse((child: any) => {
    if (child.isMesh) {
      child.castShadow    = true;
      child.receiveShadow = true;
      if (child.material) {
        child.material.roughness       = 0.5;
        child.material.metalness       = 0.15;
        child.material.envMapIntensity = 1.5;
      }
    }
  });

  return (
    <group ref={groupRef}>
      <primitive object={clonado} />
    </group>
  );
}

// ── Silla genérica cuando no hay .glb ────────────────────────────────────────
function SillaGenerica({ color }: { color: string }) {
  const c = new THREE.Color(color || "#0d9488");
  return (
    <group position={[0, -0.5, 0]}>
      {/* Asiento */}
      <mesh position={[0, 0.9, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.2, 0.1, 1.1]} />
        <meshStandardMaterial color={c} roughness={0.6} metalness={0.1} />
      </mesh>
      <mesh position={[0, 0.96, 0]} castShadow>
        <boxGeometry args={[1.1, 0.12, 1.0]} />
        <meshStandardMaterial color={c} roughness={0.8} />
      </mesh>
      {/* Respaldo */}
      <mesh position={[0, 1.55, -0.5]} castShadow receiveShadow>
        <boxGeometry args={[1.1, 1.2, 0.09]} />
        <meshStandardMaterial color={c} roughness={0.6} metalness={0.1} />
      </mesh>
      <mesh position={[0, 1.55, -0.44]} castShadow>
        <boxGeometry args={[1.0, 1.1, 0.07]} />
        <meshStandardMaterial color={c} roughness={0.8} />
      </mesh>
      {/* Patas */}
      {([[-0.5,-0.5],[0.5,-0.5],[-0.5,0.42],[0.5,0.42]] as [number,number][]).map(([x,z],i) => (
        <mesh key={i} position={[x, 0.42, z]} castShadow>
          <cylinderGeometry args={[0.035, 0.035, 0.96, 10]} />
          <meshStandardMaterial color="#7a7a7a" roughness={0.3} metalness={0.8} />
        </mesh>
      ))}
      {/* Pistón central */}
      <mesh position={[0, 0.22, 0]} castShadow>
        <cylinderGeometry args={[0.055, 0.055, 0.44, 14]} />
        <meshStandardMaterial color="#555" roughness={0.3} metalness={0.9} />
      </mesh>
      {/* Base estrella */}
      {([0,72,144,216,288] as number[]).map((angulo, i) => {
        const rad = (angulo * Math.PI) / 180;
        return (
          <mesh key={i} position={[Math.cos(rad)*0.42, -0.03, Math.sin(rad)*0.42]}
            rotation={[0, -rad, 0]} castShadow>
            <boxGeometry args={[0.84, 0.06, 0.07]} />
            <meshStandardMaterial color="#444" roughness={0.3} metalness={0.9} />
          </mesh>
        );
      })}
      {/* Ruedas */}
      {([0,72,144,216,288] as number[]).map((angulo, i) => {
        const rad = (angulo * Math.PI) / 180;
        return (
          <mesh key={`r${i}`} position={[Math.cos(rad)*0.8, -0.06, Math.sin(rad)*0.8]}>
            <sphereGeometry args={[0.06, 8, 8]} />
            <meshStandardMaterial color="#222" roughness={0.4} metalness={0.5} />
          </mesh>
        );
      })}
      {/* Reposabrazos */}
      {([-0.64, 0.64] as number[]).map((x, i) => (
        <group key={`arm${i}`}>
          <mesh position={[x, 1.08, -0.06]} castShadow>
            <boxGeometry args={[0.055, 0.5, 0.055]} />
            <meshStandardMaterial color="#777" roughness={0.3} metalness={0.7} />
          </mesh>
          <mesh position={[x, 1.33, 0.22]} castShadow>
            <boxGeometry args={[0.07, 0.045, 0.52]} />
            <meshStandardMaterial color="#444" roughness={0.5} metalness={0.4} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

// ── Loader ────────────────────────────────────────────────────────────────────
function Loader() {
  return (
    <Html center>
      <div style={{
        display: "flex", flexDirection: "column",
        alignItems: "center", gap: 12,
      }}>
        <div style={{
          width: 44, height: 44, borderRadius: "50%",
          border: "4px solid #ccfbf1",
          borderTopColor: "#0d9488",
          animation: "spin 0.8s linear infinite",
        }} />
        <span style={{
          color: "#0d9488", fontSize: 13,
          fontFamily: "Montserrat,sans-serif", fontWeight: 600,
        }}>Cargando modelo 3D...</span>
      </div>
    </Html>
  );
}

// ── Componente principal ──────────────────────────────────────────────────────
interface Visor3DProps {
  modeloUrl?: string;
  colorHex?:  string;
  escala?:    number;
}

export default function Visor3D({
  modeloUrl,
  colorHex = "#0d9488",
  escala   = 1,
}: Visor3DProps) {
  return (
    <div style={{ width: "100%", height: "100%" }}>
      <Canvas
        shadows
        camera={{ position: [0, 2.8, 3.5], fov: 58 }}
        style={{ background: "transparent" }}
        gl={{
          antialias:    true,
          toneMapping:  THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.2,
        }}
      >
        {/* Iluminación */}
        <ambientLight intensity={0.5} />
        <directionalLight
          position={[4, 8, 4]} intensity={1.8}
          castShadow
          shadow-mapSize={[2048, 2048]}
        />
        <directionalLight position={[-4, 4, -4]} intensity={0.5} />
        <pointLight position={[0, 6, 0]}  intensity={0.6} />
        <pointLight position={[3, 2, 3]}  intensity={0.3} color="#ffffff" />

        {/* Entorno */}
        <Environment preset="studio" />

        {/* Sombra suelo */}
        <ContactShadows
          position={[0, -1.6, 0]}
          opacity={0.5}
          scale={10}
          blur={2}
          far={3.5}
          color="#0d9488"
        />

        {/* Modelo */}
        <Suspense fallback={<Loader />}>
          {modeloUrl
            ? <ModeloGLB url={modeloUrl} escala={escala} />
            : <SillaGenerica color={colorHex} />
          }
        </Suspense>

        {/* Controles */}
        <OrbitControls
          enablePan
          enableZoom
          enableRotate
          autoRotate
          autoRotateSpeed={1.6}
          minDistance={0.8}
          maxDistance={9.9}
          maxPolarAngle={Math.PI / 1.7}
          makeDefault
        />
      </Canvas>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}