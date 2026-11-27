import { useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Shape, type Group, type MeshStandardMaterial } from "three";
import { useReducedMotion } from "../hooks/useReducedMotion";

/**
 * A single comma-shaped tomoe. The rounded bulb sits at the bottom (outward)
 * and the tapered tail curls up toward the pupil (inward).
 */
function createTomoeShape(): Shape {
  const shape = new Shape();
  shape.moveTo(0.18, 0.42);
  shape.bezierCurveTo(-0.02, 0.18, -0.25, 0.06, -0.25, -0.08);
  shape.absarc(0, -0.08, 0.25, Math.PI, Math.PI * 2, false);
  shape.bezierCurveTo(0.25, 0.06, 0.02, 0.18, 0.18, 0.42);
  shape.closePath();
  return shape;
}

const TOMOE_SHAPE = createTomoeShape();

function hasWebGLSupport(): boolean {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return false;
  }

  try {
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("webgl2") ?? canvas.getContext("webgl");
    if (!context) return false;

    // Release the probe context so it doesn't count against the browser limit.
    context.getExtension("WEBGL_lose_context")?.loseContext();
    return true;
  } catch {
    return false;
  }
}

function FallbackSharingan() {
  return (
    <div className="flex h-full w-full items-center justify-center">
      <div
        className="rounded-full"
        style={{
          width: "min(20rem, 60vw)",
          aspectRatio: "1 / 1",
          backgroundImage: [
            "radial-gradient(circle at 50% 17%, #050306 0 6.5%, transparent 7%)",
            "radial-gradient(circle at 79% 66%, #050306 0 6.5%, transparent 7%)",
            "radial-gradient(circle at 21% 66%, #050306 0 6.5%, transparent 7%)",
            "radial-gradient(circle, #050306 0 16%, #d62828 17% 70%, #1a0506 71% 79%, transparent 80%)",
          ].join(", "),
          boxShadow:
            "0 0 60px rgba(214, 40, 40, 0.28), 0 0 130px rgba(255, 122, 24, 0.12)",
        }}
      />
    </div>
  );
}

interface SharinganEyeProps {
  reducedMotion: boolean;
}

function SharinganEye({ reducedMotion }: SharinganEyeProps) {
  const eyeRef = useRef<Group>(null);
  const irisRef = useRef<MeshStandardMaterial>(null);
  const timeRef = useRef(0);
  const { viewport } = useThree();

  // Keep the whole eye inside the Canvas even when the parent is narrow.
  const fitScale = Math.min(1, viewport.width / 4.6, viewport.height / 4.6);

  useFrame((_state, delta) => {
    if (reducedMotion) return;

    timeRef.current += delta;
    const breath = Math.sin(timeRef.current * 1.6);

    if (eyeRef.current) {
      eyeRef.current.rotation.z -= delta * 0.22;
      eyeRef.current.scale.setScalar(1 + breath * 0.012);
    }
    if (irisRef.current) {
      irisRef.current.emissiveIntensity = 0.6 + breath * 0.18;
    }
  });

  return (
    <>
      <ambientLight intensity={1.1} />
      <pointLight
        position={[2.5, 2.5, 3.5]}
        intensity={18}
        color="#ffb347"
        distance={14}
        decay={2}
      />
      <pointLight
        position={[-2.5, -1.5, 2]}
        intensity={10}
        color="#ff3b30"
        distance={12}
        decay={2}
      />

      <group scale={fitScale}>
        <group ref={eyeRef}>
          {/* Soft dark halo that blends the eye into the cinematic background */}
          <mesh position={[0, 0, -0.5]}>
            <circleGeometry args={[2.05, 96]} />
            <meshBasicMaterial
              color="#050203"
              transparent
              opacity={0.5}
              depthWrite={false}
            />
          </mesh>

          {/* Subtle amber chakra glow behind the eye */}
          <mesh position={[0, 0, -0.42]}>
            <ringGeometry args={[1.68, 2.12, 96]} />
            <meshBasicMaterial
              color="#ff7a18"
              transparent
              opacity={0.09}
              depthWrite={false}
            />
          </mesh>

          {/* Dark outer ring */}
          <mesh position={[0, 0, -0.3]}>
            <ringGeometry args={[1.55, 1.92, 96]} />
            <meshBasicMaterial color="#080407" />
          </mesh>
          <mesh position={[0, 0, -0.26]}>
            <torusGeometry args={[1.9, 0.03, 12, 96]} />
            <meshStandardMaterial
              color="#2a0b0d"
              emissive="#ff7a18"
              emissiveIntensity={0.25}
              roughness={0.6}
            />
          </mesh>
          <mesh position={[0, 0, -0.2]}>
            <ringGeometry args={[1.45, 1.56, 96]} />
            <meshBasicMaterial
              color="#ffb347"
              transparent
              opacity={0.2}
              depthWrite={false}
            />
          </mesh>

          {/* Red iris disc */}
          <mesh position={[0, 0, 0]}>
            <circleGeometry args={[1.5, 96]} />
            <meshStandardMaterial
              ref={irisRef}
              color="#d62828"
              emissive="#8e1417"
              emissiveIntensity={0.6}
              roughness={0.75}
              metalness={0.05}
            />
          </mesh>
          <mesh position={[0, 0, 0.012]}>
            <ringGeometry args={[1.2, 1.48, 96]} />
            <meshBasicMaterial
              color="#6f0d12"
              transparent
              opacity={0.5}
              depthWrite={false}
            />
          </mesh>
          <mesh position={[0, 0, 0.016]}>
            <ringGeometry args={[0.82, 0.85, 96]} />
            <meshBasicMaterial
              color="#5a0a10"
              transparent
              opacity={0.45}
              depthWrite={false}
            />
          </mesh>
          <mesh position={[0, 0, 0.02]}>
            <torusGeometry args={[1.42, 0.02, 10, 96]} />
            <meshStandardMaterial
              color="#4a0a0d"
              emissive="#ff7a18"
              emissiveIntensity={0.3}
              roughness={0.7}
            />
          </mesh>

          {/* Black pupil */}
          <mesh position={[0, 0, 0.06]}>
            <circleGeometry args={[0.56, 64]} />
            <meshBasicMaterial color="#040204" />
          </mesh>
          <mesh position={[0, 0, 0.055]}>
            <ringGeometry args={[0.56, 0.62, 64]} />
            <meshBasicMaterial
              color="#ffb347"
              transparent
              opacity={0.3}
              depthWrite={false}
            />
          </mesh>

          {/* Three radially arranged tomoe */}
          {[0, 120, 240].map((angle) => (
            <group
              key={angle}
              rotation={[0, 0, (angle * Math.PI) / 180]}
            >
              <mesh position={[0, -1, 0.09]} scale={0.92}>
                <shapeGeometry args={[TOMOE_SHAPE]} />
                <meshBasicMaterial color="#050306" />
              </mesh>
            </group>
          ))}
        </group>
      </group>
    </>
  );
}

export default function SharinganScene() {
  const reducedMotion = useReducedMotion();
  const [webGLAvailable] = useState(hasWebGLSupport);

  return (
    <div
      role="img"
      aria-label={reducedMotion || !webGLAvailable ? "Three-tomoe Sharingan" : "Three-tomoe Sharingan, slowly rotating"}
      className="pointer-events-none relative h-full w-full"
    >
      {webGLAvailable ? (
        <Canvas
          dpr={[1, 1.5]}
          camera={{ position: [0, 0, 5], fov: 50 }}
          gl={{ antialias: true, alpha: true }}
          frameloop={reducedMotion ? "demand" : "always"}
          style={{ background: "transparent" }}
        >
          <SharinganEye reducedMotion={reducedMotion} />
        </Canvas>
      ) : (
        <FallbackSharingan />
      )}
    </div>
  );
}
