import "./App.css";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, RoundedBox, useGLTF } from "@react-three/drei";
import React, { useRef, useState } from "react";
import * as THREE from "three";

const LERP_SPEED = 4;

const WHITE = "#f8f9fa";
const GREY_DARK = "#3d4451";
const BLACK = "#1a1a1a";
const RESERVOIR_GLASS = "#c5d9ed";
const BG = "#1e2433";

type PumpMode = "assembled" | "reservoir-out" | "cover-open";

// Прежний примитивный корпус помпы (оставлен как запасной вариант, не используется в UI).
function PumpBody() {
  return null;
}

const RESERVOIR_ASSEMBLED = new THREE.Vector3(0, 0.22, 0.04);
const RESERVOIR_OUT = new THREE.Vector3(0.28, 0.32, 0.12);

// Примитивный резервуар (также больше не используется).
function ReservoirAssembly(props: { mode: PumpMode }) {
  const { mode } = props;
  const groupRef = useRef<THREE.Group>(null);
  const currentPos = useRef(new THREE.Vector3().copy(RESERVOIR_ASSEMBLED));

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    const target = mode === "reservoir-out" ? RESERVOIR_OUT : RESERVOIR_ASSEMBLED;
    currentPos.current.lerp(target, 1 - Math.exp(-LERP_SPEED * delta));
    groupRef.current.position.copy(currentPos.current);
  });

  const barrelH = 0.2;
  const radius = 0.028;

  return (
    <group ref={groupRef}>
      {/* Основной цилиндр (колба с шкалой) — прозрачный */}
      <mesh position={[0, barrelH / 2 + 0.04, 0]}>
        <cylinderGeometry args={[radius, radius, barrelH, 32]} />
        <meshStandardMaterial
          color={RESERVOIR_GLASS}
          transparent
          opacity={0.75}
          roughness={0.15}
          metalness={0}
        />
      </mesh>

      {/* L-образная ножка внизу (часть, что вставляется в корпус) */}
      <group position={[0, 0.02, 0.02]}>
        <mesh position={[0, 0.02, 0.02]} rotation={[0.3, 0, 0]}>
          <cylinderGeometry args={[0.018, 0.018, 0.06, 20]} />
          <meshStandardMaterial
            color={RESERVOIR_GLASS}
            transparent
            opacity={0.8}
            roughness={0.2}
          />
        </mesh>
      </group>

      {/* Два чёрных кольца (уплотнители) у основания */}
      <mesh position={[0, 0.01, 0.04]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[radius + 0.004, 0.003, 12, 32]} />
        <meshStandardMaterial color={BLACK} roughness={0.6} />
      </mesh>
      <mesh position={[0, -0.01, 0.045]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[radius + 0.004, 0.003, 12, 32]} />
        <meshStandardMaterial color={BLACK} roughness={0.6} />
      </mesh>

      {/* Внутренний шток (плунжер) в колбе */}
      <mesh position={[0, barrelH / 2, 0]}>
        <cylinderGeometry args={[0.01, 0.01, barrelH * 0.6, 16]} />
        <meshStandardMaterial color={BLACK} roughness={0.6} />
      </mesh>
    </group>
  );
}

const COVER_CLOSED = new THREE.Vector3(0, 0.3, 0.065);
const COVER_OPEN = new THREE.Vector3(0, 0.42, 0.14);

// --- Основная модель: GLB‑корпус и GLB‑резервуар из Meshy ---

// Корпус и резервуар теперь приходят как ДВА отдельных GLB:
// - Meshy_AI_Pumb_body_0211120636_generate.glb      (Pump body)
// - Meshy_AI_pump_reservoir_0211121100_generate.glb (Reservoir)
// Мы показываем их вместе и анимируем ТОЛЬКО резервуар.
const BODY_GLB = "/models/Meshy_AI_Pumb_body_0211120636_generate.glb";
const RESERVOIR_GLB = "/models/Meshy_AI_pump_reservoir_0211121100_generate.glb";

// Обёртка над двумя GLB: корпус + анимируемый резервуар.
function MeshyPumpModel(props: { mode: PumpMode }) {
  const { mode } = props;
  const { scene: bodyScene } = useGLTF(BODY_GLB);
  const { scene: reservoirScene } = useGLTF(RESERVOIR_GLB);

  const reservoirGroupRef = useRef<THREE.Group>(null);
  // Начальное (собранное) положение резервуара: заметно выше корпуса, чтобы не пересекаться.
  const assembledPos = useRef<THREE.Vector3>(new THREE.Vector3(0, 0.38, 0));
  // Разобранное состояние: ещё выше по той же вертикали.
  const outPos = useRef<THREE.Vector3>(new THREE.Vector3(-0.3, 0.84, 0));

  // Фиксированный поворот резервуара (если нужно повернуть его навсегда, а не анимацией).
  // Здесь сразу задаём, что он повернут, а анимация трогает только позицию.
  React.useEffect(() => {
    if (reservoirGroupRef.current) {
      reservoirGroupRef.current.rotation.set(0, Math.PI, 0);
    }
  }, []);

  // Плавная анимация: резервуар выезжает/заезжает по вертикали, корпус статичен.
  useFrame((_, delta) => {
    if (!reservoirGroupRef.current) return;
    const k = 1 - Math.exp(-LERP_SPEED * delta);

    // Плавное смещение
    const targetPos =
      mode === "assembled" ? assembledPos.current : outPos.current;
    reservoirGroupRef.current.position.lerp(targetPos, k);
  });

  const s = 0.8;
  return (
    <group scale={[s, s, s]}>
      {/* Корпус помпы — всегда статичен в (0,0,0) */}
      <primitive object={bodyScene} />
      {/* Резервуар — анимируемая часть */}
      <group ref={reservoirGroupRef} scale={[0.8, 0.8, 0.8]}>
        <primitive object={reservoirScene} />
      </group>
    </group>
  );
}

// Примитивная крышка (не используется).
function TopCover(props: { mode: PumpMode }) {
  const { mode } = props;
  const groupRef = useRef<THREE.Group>(null);
  const currentPos = useRef(new THREE.Vector3().copy(COVER_CLOSED));

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    const target = mode === "cover-open" ? COVER_OPEN : COVER_CLOSED;
    currentPos.current.lerp(target, 1 - Math.exp(-LERP_SPEED * delta));
    groupRef.current.position.copy(currentPos.current);
  });

  return (
    <group ref={groupRef}>
      <RoundedBox args={[0.22, 0.1, 0.018]} radius={0.02} smoothness={4}>
        <meshStandardMaterial color={WHITE} roughness={0.65} metalness={0.02} />
      </RoundedBox>
    </group>
  );
}

function PumpScene(props: { mode: PumpMode }) {
  const { mode } = props;

  return (
    <>
      <color attach="background" args={[BG]} />
      <ambientLight intensity={0.7} />
      <directionalLight intensity={0.85} position={[2, 2, 2]} />
      <directionalLight intensity={0.25} position={[-1, 0.5, 1]} />

      {/* Во всех режимах отображаем реальную модель из Meshy, поза зависит от режима. */}
      <group position={[0, 0, 0]}>
        <MeshyPumpModel mode={mode} />
      </group>

      <OrbitControls enablePan enableZoom />
    </>
  );
}

function App() {
  const [mode, setMode] = useState<PumpMode>("assembled");

  const modeLabel =
    mode === "assembled"
      ? "Собрана"
      : mode === "reservoir-out"
      ? "Резервуар вынут"
      : "Крышка открыта";

  return (
    <div className="app-root">
      <header className="header">
        <div>
          <h1 className="title">Инсулиновая помпа — 3D‑модель (Meshy)</h1>
          <p className="subtitle">
            Используется загруженная 3D‑модель помпы из Meshy (GLB).
          </p>
        </div>
        <div className="controls">
          <span className="mode-label">Режим: {modeLabel}</span>
          <div className="buttons-row">
            <button
              type="button"
              className={mode === "assembled" ? "btn active" : "btn"}
              onClick={() => setMode("assembled")}
            >
              Собрана
            </button>
            <button
              type="button"
              className={mode === "reservoir-out" ? "btn active" : "btn"}
              onClick={() => setMode("reservoir-out")}
            >
              Резервуар вынут
            </button>
            <button
              type="button"
              className={mode === "cover-open" ? "btn active" : "btn"}
              onClick={() => setMode("cover-open")}
            >
              Крышка открыта
            </button>
          </div>
        </div>
      </header>

      <div className="canvas-wrapper">
        <Canvas camera={{ position: [0.35, 0.25, 0.75], fov: 42 }}>
          <PumpScene mode={mode} />
        </Canvas>
      </div>
    </div>
  );
}

export default App;
