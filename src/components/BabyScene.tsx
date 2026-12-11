import {
  Component,
  Suspense,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Float } from "@react-three/drei";
import { DevelopmentModel } from "./DevelopmentModels";
import { developmentStageFor } from "../lib/development-stage";
import {
  RotateCcw,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Move,
  CircleHelp,
  X,
} from "lucide-react";
import {
  CarnegieModel,
  carnegieSource,
  carnegieLicense,
} from "./CarnegieModel";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
const schematicCamera = {
  position: [0.15, 0.15, 5.5],
  target: [0, -0.04, 0],
} as const;
const views = {
  full: {
    label: "Full view",
    position: [2.25, 0.52, 4.95],
    target: [0, -0.02, 0],
  },
  face: {
    label: "Face",
    position: [1.31, 0.18, 2.24],
    target: [0, 0.52, 0.12],
  },
  hands: {
    label: "Hands",
    position: [0.43, 0.28, 2.65],
    target: [0, 0.09, 0.12],
  },
  feet: {
    label: "Feet",
    position: [-0.82, -1.26, 2.51],
    target: [0, -0.86, 0.18],
  },
} as const;
type View = keyof typeof views;
const viewOptions = Object.keys(views) as View[];

function viewForArea(area: string): View {
  if (area === "head") return "face";
  if (area === "limbs") return "hands";
  return "full";
}

function positionCamera(
  controls: OrbitControlsImpl,
  view: View,
  specimen: boolean,
) {
  const camera = specimen ? views[view] : schematicCamera;
  const [x, y, z] = camera.position;
  const [tx, ty, tz] = camera.target;
  controls.object.position.set(x, y, z);
  controls.target.set(tx, ty, tz);
  controls.update();
}

function SceneUnavailable() {
  return (
    <div className="scene-fallback">
      <CircleHelp size={32} />
      <p>3D is unavailable on this device.</p>
      <span>Switch to the weekly video to explore this stage.</span>
    </div>
  );
}

class SceneBoundary extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? <SceneUnavailable /> : this.props.children;
  }
}
export default function BabyScene({
  week,
  area = "",
}: {
  week: number;
  area?: string;
}) {
  const stage = developmentStageFor(week);
  const specimen = stage.id === "carnegie-23";
  const minimumDistance = specimen ? 2.4 : 3.6;
  const [view, setView] = useState<View>(() => viewForArea(area));
  const [reduced, setReduced] = useState(
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const change = () => setReduced(query.matches);
    query.addEventListener("change", change);
    return () => query.removeEventListener("change", change);
  }, []);
  const [auto, setAuto] = useState(false),
    [expanded, setExpanded] = useState(false);
  const [controls, setControls] = useState<OrbitControlsImpl | null>(null);
  const expandButton = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    setView(viewForArea(area));
  }, [area]);
  useEffect(() => {
    if (controls) positionCamera(controls, view, specimen);
  }, [controls, specimen, view]);
  const scene = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    if (!scene.current || !window.IntersectionObserver) return;
    const observer = new IntersectionObserver(([entry]) =>
      setVisible(entry.isIntersecting),
    );
    observer.observe(scene.current);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (!expanded) return;
    const close = (event: KeyboardEvent) => {
      if (event.key === "Escape") setExpanded(false);
    };
    expandButton.current?.focus({ preventScroll: true });
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", close);
    return () => {
      document.body.style.overflow = overflow;
      window.removeEventListener("keydown", close);
    };
  }, [expanded]);

  const animate = (visible || expanded) && !reduced && !specimen;
  const zoom = (factor: number) => {
    if (!controls) return;
    const offset = controls.object.position
      .clone()
      .sub(controls.target)
      .multiplyScalar(factor);
    offset.clampLength(minimumDistance, 8);
    controls.object.position.copy(controls.target).add(offset);
    controls.update();
  };
  return (
    <div ref={scene} className={`baby-scene${expanded ? " expanded" : ""}`}>
      <div className="scene-frame">
        <div className="scene-top">
          <span>
            <span className="live-dot" /> {stage.label}
          </span>
          <button
            className="icon-btn"
            ref={expandButton}
            title={expanded ? "Close expanded view" : "Expand 3D view"}
            aria-label={expanded ? "Close expanded view" : "Expand 3D view"}
            onClick={() => setExpanded(!expanded)}
          >
            {expanded ? <X size={20} /> : <Maximize2 size={17} />}
          </button>
        </div>
        <div className="orbit orbit-one" />
        <div className="orbit orbit-two" />
        <div className="scene-spark s1">✧</div>
        <div className="scene-spark s2">✧</div>
        <div className="scene-viewport">
          <SceneBoundary key={stage.id}>
            <Suspense
              fallback={
                <div className="scene-fallback">
                  Preparing your little world…
                </div>
              }
            >
              <Canvas
                role="img"
                dpr={[1, 1.6]}
                frameloop={
                  animate || (auto && (visible || expanded))
                    ? "always"
                    : "demand"
                }
                fallback={<SceneUnavailable />}
                camera={{ position: [0.15, 0.15, 5.5], fov: 37 }}
                gl={{
                  alpha: true,
                  antialias: true,
                  powerPreference: "low-power",
                }}
                aria-label={`Week ${week} 3D illustration: ${stage.label}. Drag to rotate and pinch to zoom.`}
              >
                <ambientLight intensity={1.8} />
                <directionalLight
                  position={[3, 5, 5]}
                  intensity={3}
                  color="#fff3e3"
                />
                <directionalLight
                  position={[-3, -1, -2]}
                  intensity={1.8}
                  color="#c78b72"
                />
                {stage.id === "carnegie-23" ? (
                  <CarnegieModel />
                ) : (
                  <Float
                    enabled={animate}
                    speed={1}
                    rotationIntensity={0.05}
                    floatIntensity={0.12}
                  >
                    <DevelopmentModel stage={stage.id} />
                  </Float>
                )}
                <OrbitControls
                  ref={setControls}
                  makeDefault
                  enablePan={false}
                  minDistance={minimumDistance}
                  maxDistance={8}
                  autoRotate={auto && (visible || expanded)}
                  autoRotateSpeed={0.65}
                  target={[0, -0.04, 0]}
                />
              </Canvas>
            </Suspense>
          </SceneBoundary>
        </div>
        <div className="scene-bottom">
          <span>
            <Move size={13} /> Drag to explore
          </span>
          <div className="scene-controls">
            <button
              className={auto ? "active" : ""}
              aria-label="Toggle automatic rotation"
              aria-pressed={auto}
              onClick={() => setAuto(!auto)}
            >
              <RotateCcw size={16} />
            </button>
            <button aria-label="Zoom in" onClick={() => zoom(0.85)}>
              <ZoomIn size={17} />
            </button>
            <button aria-label="Zoom out" onClick={() => zoom(1.18)}>
              <ZoomOut size={17} />
            </button>
          </div>
        </div>
        {!specimen && (
          <div className="illustration-note">
            Shared stage illustration · not to scale
          </div>
        )}
      </div>
      {specimen && (
        <div className="specimen-details">
          <div
            className="specimen-views"
            role="group"
            aria-label="Anatomy close-ups"
          >
            {viewOptions.map((option) => (
              <button
                key={option}
                aria-pressed={view === option}
                onClick={() => {
                  setAuto(false);
                  if (view === option && controls)
                    positionCamera(controls, option, true);
                  setView(option);
                }}
              >
                {views[option].label}
              </button>
            ))}
          </div>
          <div className="specimen-credit">
            <span>Reference specimen from about 10 weeks of pregnancy</span>
            <span>
              <a href={carnegieSource} target="_blank" rel="noreferrer">
                kbrowne · NIH 3D
              </a>
              {" · "}
              <a href={carnegieLicense} target="_blank" rel="noreferrer">
                CC BY 4.0
              </a>
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
