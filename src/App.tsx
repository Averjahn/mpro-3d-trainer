import "./App.css";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, useGLTF } from "@react-three/drei";
import React, { useRef, useState } from "react";
import * as THREE from "three";

const LERP_SPEED = 4;

const BG = "#1e2433";

type PumpMode = "assembled" | "reservoir-out" | "cover-open";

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
