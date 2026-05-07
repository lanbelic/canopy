import { useEffect, useRef, useState } from 'react';
import {
  Fog,
  Mesh,
  MeshLambertMaterial,
  PCFSoftShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  WebGLRenderer,
  type AmbientLight,
  type DirectionalLight,
} from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { useGardenStore } from '../../store/useGardenStore';
import { createSunLight, updateSunLight } from './SunLight';
import { rebuildScene } from './SceneBuilder';
import { SunControls3D } from './SunControls3D';

export function Viewer3D() {
  const containerRef = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<WebGLRenderer | null>(null);
  const sceneRef = useRef<Scene | null>(null);
  const cameraRef = useRef<PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const directionalRef = useRef<DirectionalLight | null>(null);
  const ambientRef = useRef<AmbientLight | null>(null);
  const frameRef = useRef<number | null>(null);

  const [sunInfo, setSunInfo] = useState({ azimuthDeg: 180, altitudeDeg: 45 });

  const elements = useGardenStore((s) => s.elements);
  const sunConfig = useGardenStore((s) => s.sunConfig);
  const project = useGardenStore((s) => s.project);
  const showShadows = useGardenStore((s) => s.showShadows);

  // Init Three.js
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const renderer = new WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = PCFSoftShadowMap;
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setClearColor(0x87ceeb); // sky blue
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    const scene = new Scene();
    scene.fog = new Fog(0x87ceeb, 80, 200);
    sceneRef.current = scene;

    const camera = new PerspectiveCamera(
      60,
      container.clientWidth / container.clientHeight,
      0.1,
      500
    );
    camera.position.set(0, 18, 22);
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.minDistance = 1;
    controls.maxDistance = 150;
    controls.maxPolarAngle = Math.PI / 2.1;
    controlsRef.current = controls;

    // Lights
    const { directional, ambient } = createSunLight();
    directionalRef.current = directional;
    ambientRef.current = ambient;
    scene.add(directional, directional.target, ambient);

    // Ground plane
    const groundGeo = new PlaneGeometry(200, 200);
    const groundMat = new MeshLambertMaterial({ color: 0x8ab86e });
    const ground = new Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    ground.userData.isGround = true;
    scene.add(ground);

    // Animation loop
    const animate = () => {
      frameRef.current = requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    // Resize handler
    const onResize = () => {
      if (!container) return;
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };
    const ro = new ResizeObserver(onResize);
    ro.observe(container);

    return () => {
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
      ro.disconnect();
      renderer.dispose();
      container.removeChild(renderer.domElement);
      rendererRef.current = null;
      sceneRef.current = null;
    };
  }, []);

  // Rebuild scene when elements change
  useEffect(() => {
    if (!sceneRef.current) return;
    rebuildScene(sceneRef.current, elements);
  }, [elements]);

  // Update sun light when config changes
  useEffect(() => {
    if (!directionalRef.current || !ambientRef.current) return;
    const lat = project?.location.lat ?? 52.37;
    const lng = project?.location.lng ?? 4.9;
    const northAngle = project?.northAngle ?? 0;

    directionalRef.current.castShadow = showShadows;

    const info = updateSunLight(
      directionalRef.current,
      ambientRef.current,
      lat, lng,
      sunConfig.date, sunConfig.time,
      northAngle
    );
    setSunInfo(info);
  }, [sunConfig, project, showShadows]);

  // Apply northAngle to scene rotation
  useEffect(() => {
    if (!sceneRef.current) return;
    // Don't rotate scene, instead adjust sun calculation handles it in SunLight.ts
  }, [project?.northAngle]);

  const resetCamera = () => {
    cameraRef.current?.position.set(0, 18, 22);
    controlsRef.current?.target.set(0, 0, 0);
    controlsRef.current?.update();
  };

  return (
    <div className="relative w-full h-full bg-sky-300">
      <div ref={containerRef} className="w-full h-full" />

      {/* Top-right controls */}
      <div className="absolute top-3 right-3 flex flex-col gap-2">
        <button
          onClick={resetCamera}
          className="w-8 h-8 bg-white/80 backdrop-blur-sm rounded-lg shadow text-gray-700 text-xs font-medium hover:bg-white transition-colors flex items-center justify-center"
          title="Reset camera"
        >
          ⟳
        </button>
      </div>

      {/* Compass rose top-right */}
      <div className="absolute top-3 right-14">
        <svg width={56} height={56} className="drop-shadow">
          <circle cx={28} cy={28} r={26} fill="rgba(255,255,255,0.75)" stroke="rgba(0,0,0,0.1)" strokeWidth={1} />
          <text x={28} y={13} textAnchor="middle" fontSize={10} fontWeight="bold" fill="#e04040">N</text>
          <text x={45} y={32} textAnchor="middle" fontSize={10} fill="#555">E</text>
          <text x={28} y={50} textAnchor="middle" fontSize={10} fill="#555">S</text>
          <text x={11} y={32} textAnchor="middle" fontSize={10} fill="#555">W</text>
          <polygon points="28,15 25,28 31,28" fill="#e04040" />
          <polygon points="28,41 25,28 31,28" fill="#aaa" />
          <circle cx={28} cy={28} r={3} fill="#333" />
        </svg>
      </div>

      {/* Hint */}
      <div className="absolute top-3 left-3 text-xs text-white/70 bg-black/20 rounded px-2 py-1">
        Left drag: orbit · Right drag: pan · Scroll: zoom
      </div>

      {/* Sun controls bar */}
      <SunControls3D sunInfo={sunInfo} />
    </div>
  );
}
