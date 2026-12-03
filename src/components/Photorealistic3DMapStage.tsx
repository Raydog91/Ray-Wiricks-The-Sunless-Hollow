import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Play } from 'lucide-react';
import type { PinnedPlace, WorldPose } from '../types/roamly';

interface Photorealistic3DMapStageProps {
  apiKey: string;
  teleportTarget: { lat: number; lng: number; label?: string } | null;
  pins: PinnedPlace[];
  selectedPinId: string | null;
  onPoseChange: (pose: WorldPose) => void;
  onDistanceWalked: (meters: number) => void;
  onWorldClickToPin: (coords: { lat: number; lng: number; label: string }) => void;
  onSelectPin: (pin: PinnedPlace | null) => void;
}

export function Photorealistic3DMapStage({
  apiKey,
  teleportTarget,
  pins,
  selectedPinId,
  onPoseChange,
  onDistanceWalked,
  onWorldClickToPin,
  onSelectPin,
}: Photorealistic3DMapStageProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isLocked, setIsLocked] = useState(false);

  const zoneNameRef = useRef('Google Maps 3D Style World');

  useEffect(() => {
    if (!canvasRef.current || !containerRef.current) return;
    const container = containerRef.current;
    const canvas = canvasRef.current;

    const isSoftwareGl = (() => {
      const gl = document.createElement('canvas').getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x87ceeb);
    scene.fog = new THREE.FogExp2(0x87ceeb, 0.005);

    const camera = new THREE.PerspectiveCamera(
      75,
      container.clientWidth / container.clientHeight,
      0.1,
      2000
    );
    camera.position.set(0, 1.7, 10);

    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, isSoftwareGl ? 1 : 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    // Lighting (Sunlight & Ambient)
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.75);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xfff5e6, 1.3);
    dirLight.position.set(300, 400, 200);
    dirLight.castShadow = !isSoftwareGl;
    dirLight.shadow.mapSize.width = 2048;
    dirLight.shadow.mapSize.height = 2048;
    scene.add(dirLight);

    // Procedural Google-Maps-Style World Group
    const worldGroup = new THREE.Group();
    scene.add(worldGroup);

    // Ground plane (Satellite green/earth base)
    const groundGeo = new THREE.PlaneGeometry(1500, 1500);
    const groundMat = new THREE.MeshStandardMaterial({
      color: 0x335533,
      roughness: 0.9,
    });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    worldGroup.add(ground);

    // Procedural Window Grid Texture generator for Google Maps photorealistic building look
    const createBuildingTexture = (baseHex: string) => {
      const canvas = document.createElement('canvas');
      canvas.width = 256;
      canvas.height = 512;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = baseHex;
        ctx.fillRect(0, 0, 256, 512);

        // Window grid
        ctx.fillStyle = '#1e293b';
        for (let y = 25; y < 490; y += 36) {
          for (let x = 18; x < 238; x += 32) {
            ctx.fillRect(x, y, 20, 26);
            // Window glass highlight
            ctx.fillStyle = '#38bdf8';
            ctx.fillRect(x + 2, y + 2, 16, 22);
            ctx.fillStyle = '#1e293b';
          }
        }
      }
      const texture = new THREE.CanvasTexture(canvas);
      texture.wrapS = THREE.RepeatWrapping;
      texture.wrapT = THREE.RepeatWrapping;
      texture.repeat.set(1, 4);
      return texture;
    };

    // Roads & Sidewalks
    const roadMat = new THREE.MeshStandardMaterial({ color: 0x222226, roughness: 0.8 });
    const sidewalkMat = new THREE.MeshStandardMaterial({ color: 0xc4c0b6, roughness: 0.7 });

    for (let x = -600; x <= 600; x += 140) {
      const road = new THREE.Mesh(new THREE.PlaneGeometry(20, 1400), roadMat);
      road.rotation.x = -Math.PI / 2;
      road.position.set(x, 0.01, 0);
      road.receiveShadow = true;
      worldGroup.add(road);

      const sw1 = new THREE.Mesh(new THREE.PlaneGeometry(4, 1400), sidewalkMat);
      sw1.rotation.x = -Math.PI / 2;
      sw1.position.set(x - 12, 0.02, 0);
      worldGroup.add(sw1);

      const sw2 = new THREE.Mesh(new THREE.PlaneGeometry(4, 1400), sidewalkMat);
      sw2.rotation.x = -Math.PI / 2;
      sw2.position.set(x + 12, 0.02, 0);
      worldGroup.add(sw2);
    }

    for (let z = -600; z <= 600; z += 140) {
      const road = new THREE.Mesh(new THREE.PlaneGeometry(1400, 20), roadMat);
      road.rotation.x = -Math.PI / 2;
      road.position.set(0, 0.01, z);
      road.receiveShadow = true;
      worldGroup.add(road);

      const sw1 = new THREE.Mesh(new THREE.PlaneGeometry(1400, 4), sidewalkMat);
      sw1.rotation.x = -Math.PI / 2;
      sw1.position.set(0, 0.02, z - 12);
      worldGroup.add(sw1);

      const sw2 = new THREE.Mesh(new THREE.PlaneGeometry(1400, 4), sidewalkMat);
      sw2.rotation.x = -Math.PI / 2;
      sw2.position.set(0, 0.02, z + 12);
      worldGroup.add(sw2);
    }

    // Google Maps 3D Photorealistic Buildings
    const colors = ['#d4cfc4', '#a3b4c9', '#c9b4a3', '#8fa1b8', '#b8a38f'];

    for (let bx = -500; bx <= 500; bx += 140) {
      for (let bz = -500; bz <= 500; bz += 140) {
        const slots = [
          { x: -40, z: -40 },
          { x: 40, z: -40 },
          { x: -40, z: 40 },
          { x: 40, z: 40 },
        ];

        slots.forEach((slot, idx) => {
          const hx = bx + slot.x;
          const hz = bz + slot.z;

          const building = new THREE.Group();
          const w = 26 + (idx % 2) * 8;
          const d = 26 + ((idx + 1) % 2) * 8;
          const h = 22 + ((Math.abs(hx * hz)) % 35);

          const tex = createBuildingTexture(colors[(Math.abs(hx + hz)) % colors.length]);
          const mat = new THREE.MeshStandardMaterial({
            map: tex,
            roughness: 0.4,
            metalness: 0.1,
          });

          const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
          body.position.y = h / 2;
          body.castShadow = true;
          body.receiveShadow = true;
          building.add(body);

          // Rooftop details (water tank / HVAC)
          const roofTop = new THREE.Mesh(
            new THREE.BoxGeometry(w * 0.4, 4, d * 0.4),
            new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.6 })
          );
          roofTop.position.y = h + 2;
          roofTop.castShadow = true;
          building.add(roofTop);

          building.position.set(hx, 0, hz);
          worldGroup.add(building);
        });
      }
    }

    // Pointer Lock & Mouse Look
    const handleCanvasClick = () => {
      canvas.requestPointerLock();
    };
    canvas.addEventListener('click', handleCanvasClick);

    const handlePointerLockChange = () => {
      const locked = document.pointerLockElement === canvas;
      setIsLocked(locked);
    };
    document.addEventListener('pointerlockchange', handlePointerLockChange);

    let cameraYaw = 0;
    let cameraPitch = 0;

    const handleMouseMove = (e: MouseEvent) => {
      if (document.pointerLockElement !== canvas) return;
      const sensitivity = 0.0025;
      cameraYaw -= e.movementX * sensitivity;
      cameraPitch -= e.movementY * sensitivity;
      cameraPitch = Math.max(-Math.PI / 2.2, Math.min(Math.PI / 2.2, cameraPitch));
    };
    document.addEventListener('mousemove', handleMouseMove);

    // Keyboard Controls
    const keys: { [key: string]: boolean } = {};
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['KeyW', 'KeyS', 'KeyA', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        if (['KeyW', 'KeyS', 'ArrowUp', 'ArrowDown', 'Space'].includes(e.code)) {
          e.preventDefault();
        }
        keys[e.code] = true;
      }
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      if (['KeyW', 'KeyS', 'KeyA', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        keys[e.code] = false;
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    // Animation / Game Loop
    let animId: number;
    const playerPos = new THREE.Vector3(0, 1.7, 30);

    const updateLoop = () => {
      animId = requestAnimationFrame(updateLoop);

      const speed = 0.22;
      const forward = new THREE.Vector3(Math.sin(cameraYaw), 0, Math.cos(cameraYaw));
      const right = new THREE.Vector3(Math.cos(cameraYaw), 0, -Math.sin(cameraYaw));

      let moveForward = 0;
      let moveRight = 0;

      if (keys['KeyW'] || keys['ArrowUp']) moveForward += 1;
      if (keys['KeyS'] || keys['ArrowDown']) moveForward -= 1;
      if (keys['KeyA'] || keys['ArrowLeft']) moveRight -= 1;
      if (keys['KeyD'] || keys['ArrowRight']) moveRight += 1;

      if (moveForward !== 0) {
        playerPos.addScaledVector(forward, moveForward * speed);
        onDistanceWalked(Math.abs(moveForward * speed));
      }
      if (moveRight !== 0) {
        playerPos.addScaledVector(right, moveRight * speed);
        onDistanceWalked(Math.abs(moveRight * speed));
      }

      // Clamp within map
      playerPos.x = Math.max(-650, Math.min(650, playerPos.x));
      playerPos.z = Math.max(-650, Math.min(650, playerPos.z));
      playerPos.y = 1.7; // Ground level standing height

      camera.position.copy(playerPos);

      const lookTarget = new THREE.Vector3(
        playerPos.x + Math.sin(cameraYaw) * Math.cos(cameraPitch),
        playerPos.y + Math.sin(cameraPitch),
        playerPos.z + Math.cos(cameraYaw) * Math.cos(cameraPitch)
      );
      camera.lookAt(lookTarget);

      const headingDeg = ((-cameraYaw * 180) / Math.PI + 360) % 360;
      onPoseChange({
        x: Number((40.7128 + playerPos.z * 0.00001).toFixed(4)),
        y: 0,
        z: Number((-74.006 + playerPos.x * 0.00001).toFixed(4)),
        heading: Math.round(headingDeg),
        zoneName: zoneNameRef.current,
      });

      renderer.render(scene, camera);
    };

    animId = requestAnimationFrame(updateLoop);

    const handleResize = () => {
      if (!container) return;
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animId);
      canvas.removeEventListener('click', handleCanvasClick);
      document.removeEventListener('pointerlockchange', handlePointerLockChange);
      document.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('resize', handleResize);
      renderer.dispose();
      scene.clear();
    };
  }, []);

  return (
    <div ref={containerRef} className="relative h-full w-full select-none overflow-hidden">
      <canvas ref={canvasRef} className="h-full w-full block cursor-crosshair" />

      {/* Pointer Lock Overlay Prompt */}
      {!isLocked && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-zinc-950/75 backdrop-blur-sm pointer-events-none">
          <div className="pointer-events-auto flex flex-col items-center gap-4 rounded-2xl border border-white/15 bg-zinc-900/95 p-8 text-center shadow-2xl max-w-sm mx-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-500/20 text-amber-400">
              <Play className="h-6 w-6 fill-amber-400" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-zinc-50">
                Google Maps 3D Walking World
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                Click anywhere to explore at street level. Use WASD to walk and move your mouse to look around. Press <kbd className="rounded bg-zinc-800 px-1.5 py-0.5 text-zinc-200">ESC</kbd> to unlock your cursor.
              </p>
            </div>
            <button
              type="button"
              onClick={() => canvasRef.current?.requestPointerLock()}
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-amber-500 px-5 text-sm font-semibold text-zinc-950 shadow-lg transition-colors hover:bg-amber-400"
            >
              Start Exploring
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
