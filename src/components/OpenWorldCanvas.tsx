import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import type { PinnedPlace, WorldPose } from '../types/roamly';

interface OpenWorldCanvasProps {
  teleportTarget: { x: number; z: number } | null;
  pins: PinnedPlace[];
  selectedPinId: string | null;
  isLocked: boolean;
  onPoseChange: (pose: WorldPose) => void;
  onDistanceWalked: (meters: number) => void;
  onWorldClickToPin: (coords: { x: number; z: number; zone: string }) => void;
  onSelectPin: (pin: PinnedPlace | null) => void;
}

export function OpenWorldCanvas({
  teleportTarget,
  pins,
  selectedPinId,
  isLocked,
  onPoseChange,
  onDistanceWalked,
  onWorldClickToPin,
  onSelectPin,
}: OpenWorldCanvasProps) {
  const mountRef = useRef<HTMLDivElement>(null);

  // Use refs for callbacks to prevent re-running effect or causing render loops
  const onPoseChangeRef = useRef(onPoseChange);
  const onDistanceWalkedRef = useRef(onDistanceWalked);
  const onWorldClickToPinRef = useRef(onWorldClickToPin);

  useEffect(() => {
    onPoseChangeRef.current = onPoseChange;
    onDistanceWalkedRef.current = onDistanceWalked;
    onWorldClickToPinRef.current = onWorldClickToPin;
  }, [onDistanceWalked, onPoseChange, onWorldClickToPin]);

  const engineRef = useRef<{
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    renderer: THREE.WebGLRenderer;
    player: {
      pos: THREE.Vector3;
      velocity: THREE.Vector3;
      yaw: number;
      pitch: number;
    };
    keys: Record<string, boolean>;
    pinsGroup: THREE.Group;
    lastPos: THREE.Vector3;
    isPointerLocked: boolean;
  } | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // Detect software WebGL guard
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
    scene.background = new THREE.Color(0x09090b);
    scene.fog = new THREE.FogExp2(0x09090b, 0.0035);

    const camera = new THREE.PerspectiveCamera(
      65,
      container.clientWidth / container.clientHeight,
      0.1,
      1000
    );

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    // Studio lighting rig
    const ambientLight = new THREE.AmbientLight(0xd4d4d8, 0.6);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xfffbeb, 1.2);
    dirLight.position.set(100, 200, 100);
    dirLight.castShadow = !isSoftwareGl;
    if (dirLight.castShadow) {
      dirLight.shadow.mapSize.width = 1024;
      dirLight.shadow.mapSize.height = 1024;
      dirLight.shadow.bias = -0.0005;
    }
    scene.add(dirLight);

    const hemiLight = new THREE.HemisphereLight(0x38bdf8, 0x065f46, 0.5);
    scene.add(hemiLight);

    // --- PROCEDURAL OPEN WORLD GENERATION ---
    // Ground plane (grass)
    const groundGeo = new THREE.PlaneGeometry(800, 800, 64, 64);
    const groundMat = new THREE.MeshStandardMaterial({
      color: 0x183d23,
      roughness: 0.9,
      metalness: 0.1,
    });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    // Grid Roads & Pavements
    const roadMat = new THREE.MeshStandardMaterial({
      color: 0x27272a,
      roughness: 0.7,
    });
    const sidewalkMat = new THREE.MeshStandardMaterial({
      color: 0x52525b,
      roughness: 0.8,
    });

    const roadSize = 800;
    const gridSpacing = 80;

    for (let x = -roadSize / 2; x <= roadSize / 2; x += gridSpacing) {
      const road = new THREE.Mesh(
        new THREE.PlaneGeometry(14, roadSize),
        roadMat
      );
      road.rotation.x = -Math.PI / 2;
      road.position.set(x, 0.02, 0);
      road.receiveShadow = true;
      scene.add(road);

      const sw1 = new THREE.Mesh(
        new THREE.PlaneGeometry(3, roadSize),
        sidewalkMat
      );
      sw1.rotation.x = -Math.PI / 2;
      sw1.position.set(x - 8.5, 0.03, 0);
      scene.add(sw1);

      const sw2 = new THREE.Mesh(
        new THREE.PlaneGeometry(3, roadSize),
        sidewalkMat
      );
      sw2.rotation.x = -Math.PI / 2;
      sw2.position.set(x + 8.5, 0.03, 0);
      scene.add(sw2);
    }

    for (let z = -roadSize / 2; z <= roadSize / 2; z += gridSpacing) {
      const road = new THREE.Mesh(
        new THREE.PlaneGeometry(roadSize, 14),
        roadMat
      );
      road.rotation.x = -Math.PI / 2;
      road.position.set(0, 0.02, z);
      road.receiveShadow = true;
      scene.add(road);

      const sw1 = new THREE.Mesh(
        new THREE.PlaneGeometry(roadSize, 3),
        sidewalkMat
      );
      sw1.rotation.x = -Math.PI / 2;
      sw1.position.set(0, 0.03, z - 8.5);
      scene.add(sw1);

      const sw2 = new THREE.Mesh(
        new THREE.PlaneGeometry(roadSize, 3),
        sidewalkMat
      );
      sw2.rotation.x = -Math.PI / 2;
      sw2.position.set(0, 0.03, z + 8.5);
      scene.add(sw2);
    }

    // Procedural Buildings & Houses with yards
    const buildingColors = [0x3f3f46, 0x52525b, 0x71717a, 0x27272a, 0x3b82f6, 0x10b981];
    const buildingGroup = new THREE.Group();

    for (let x = -320; x <= 320; x += gridSpacing) {
      for (let z = -320; z <= 320; z += gridSpacing) {
        if (Math.abs(x) < 20 && Math.abs(z) < 20) continue;

        const offsets = [
          [-22, -22],
          [22, -22],
          [-22, 22],
          [22, 22],
        ];

        for (const [ox, oz] of offsets) {
          const bx = x + ox;
          const bz = z + oz;
          const w = 14 + Math.abs(Math.sin(bx * 0.1)) * 10;
          const d = 14 + Math.abs(Math.cos(bz * 0.1)) * 10;
          const h = 15 + Math.abs(Math.sin(bx * bz)) * 35;

          const color = buildingColors[Math.floor(Math.abs(bx + bz) % buildingColors.length)];
          const bGeo = new THREE.BoxGeometry(w, h, d);
          const bMat = new THREE.MeshStandardMaterial({
            color,
            roughness: 0.4,
            metalness: 0.2,
          });
          const building = new THREE.Mesh(bGeo, bMat);
          building.position.set(bx, h / 2, bz);
          building.castShadow = true;
          building.receiveShadow = true;
          buildingGroup.add(building);

          const roof = new THREE.Mesh(
            new THREE.BoxGeometry(w + 1, 1.5, d + 1),
            new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.6 })
          );
          roof.position.set(bx, h + 0.75, bz);
          buildingGroup.add(roof);
        }
      }
    }
    scene.add(buildingGroup);

    // Procedural trees
    const treeGroup = new THREE.Group();
    const treeTrunkMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.9 });
    const treeLeavesMat = new THREE.MeshStandardMaterial({ color: 0x065f46, roughness: 0.8 });

    for (let i = 0; i < 180; i++) {
      const tx = Math.sin(i * 12.9898) * 400;
      const tz = Math.cos(i * 78.233) * 400;
      if (Math.abs(tx) < 30 && Math.abs(tz) < 30) continue;

      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 1.2, 6, 6), treeTrunkMat);
      trunk.position.set(tx, 3, tz);
      trunk.castShadow = true;
      treeGroup.add(trunk);

      const leaves = new THREE.Mesh(new THREE.ConeGeometry(4, 8, 7), treeLeavesMat);
      leaves.position.set(tx, 8, tz);
      leaves.castShadow = true;
      treeGroup.add(leaves);
    }
    scene.add(treeGroup);

    const pinsGroup = new THREE.Group();
    scene.add(pinsGroup);

    const player = {
      pos: new THREE.Vector3(0, 1.7, 30),
      velocity: new THREE.Vector3(),
      yaw: 0,
      pitch: 0,
    };

    const keys: Record<string, boolean> = {};

    engineRef.current = {
      scene,
      camera,
      renderer,
      player,
      keys,
      pinsGroup,
      lastPos: new THREE.Vector3().copy(player.pos),
      isPointerLocked: false,
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      keys[e.key.toLowerCase()] = true;
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      keys[e.key.toLowerCase()] = false;
    };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    const handleMouseMove = (e: MouseEvent) => {
      const engine = engineRef.current;
      if (!engine || !engine.isPointerLocked) return;

      const sensitivity = 0.0025;
      engine.player.yaw -= e.movementX * sensitivity;
      engine.player.pitch -= e.movementY * sensitivity;
      engine.player.pitch = Math.max(
        -Math.PI / 2.2,
        Math.min(Math.PI / 2.2, engine.player.pitch)
      );
    };
    window.addEventListener('mousemove', handleMouseMove);

    const canvasDom = renderer.domElement;
    const handleCanvasClick = () => {
      const engine = engineRef.current;
      if (!engine) return;
      if (!engine.isPointerLocked && isLocked) {
        canvasDom.requestPointerLock();
      }
    };
    canvasDom.addEventListener('click', handleCanvasClick);

    const handlePointerLockChange = () => {
      const engine = engineRef.current;
      if (!engine) return;
      engine.isPointerLocked = document.pointerLockElement === canvasDom;
    };
    document.addEventListener('pointerlockchange', handlePointerLockChange);

    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

    const handleDblClick = (e: MouseEvent) => {
      const engine = engineRef.current;
      if (!engine) return;

      const rect = canvasDom.getBoundingClientRect();
      mouse.x = ((e.clientX - rect.left) / canvasDom.clientWidth) * 2 - 1;
      mouse.y = -((e.clientY - rect.top) / canvasDom.clientHeight) * 2 + 1;

      raycaster.setFromCamera(mouse, camera);
      const intersects = raycaster.intersectObjects(scene.children, true);

      for (const hit of intersects) {
        if (hit.point) {
          onWorldClickToPinRef.current({
            x: Math.round(hit.point.x),
            z: Math.round(hit.point.z),
            zone: 'Open District',
          });
          break;
        }
      }
    };
    canvasDom.addEventListener('dblclick', handleDblClick);

    let animationFrameId: number;
    let prevTime = performance.now();
    let lastPoseEmitTime = 0;

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      const time = performance.now();
      const delta = Math.min(0.1, (time - prevTime) / 1000);
      prevTime = time;

      const engine = engineRef.current;
      if (!engine) return;

      const { player, keys } = engine;
      const speed = keys['shift'] ? 22 : 11;
      const moveDir = new THREE.Vector3();

      const forward = new THREE.Vector3(
        -Math.sin(player.yaw),
        0,
        -Math.cos(player.yaw)
      );
      const right = new THREE.Vector3(
        Math.cos(player.yaw),
        0,
        -Math.sin(player.yaw)
      );

      if (keys['w'] || keys['arrowup']) moveDir.add(forward);
      if (keys['s'] || keys['arrowdown']) moveDir.sub(forward);
      if (keys['d'] || keys['arrowright']) moveDir.add(right);
      if (keys['a'] || keys['arrowleft']) moveDir.sub(right);

      moveDir.normalize();
      player.pos.addScaledVector(moveDir, speed * delta);

      player.pos.x = Math.max(-380, Math.min(380, player.pos.x));
      player.pos.z = Math.max(-380, Math.min(380, player.pos.z));
      player.pos.y = 1.7;

      camera.position.copy(player.pos);
      const euler = new THREE.Euler(player.pitch, player.yaw, 0, 'YXZ');
      camera.quaternion.setFromEuler(euler);

      renderer.render(scene, camera);

      const dist = engine.lastPos.distanceTo(player.pos);
      if (dist > 0.3) {
        onDistanceWalkedRef.current(dist);
        engine.lastPos.copy(player.pos);
      }

      // Throttle pose updates to once every 250ms to prevent React re-render thrashing
      if (time - lastPoseEmitTime > 250) {
        lastPoseEmitTime = time;
        onPoseChangeRef.current({
          x: Math.round(player.pos.x),
          y: Math.round(player.pos.y),
          z: Math.round(player.pos.z),
          heading: Math.round(((-player.yaw * 180) / Math.PI + 360) % 360),
          zoneName: 'Open World District',
        });
      }
    };

    animate();

    const handleResize = () => {
      if (!container || !renderer || !camera) return;
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', handleResize);
      canvasDom.removeEventListener('click', handleCanvasClick);
      canvasDom.removeEventListener('dblclick', handleDblClick);
      document.removeEventListener('pointerlockchange', handlePointerLockChange);
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [isLocked]);

  useEffect(() => {
    const engine = engineRef.current;
    if (!engine || !teleportTarget) return;
    engine.player.pos.set(teleportTarget.x, 1.7, teleportTarget.z);
    engine.lastPos.copy(engine.player.pos);
  }, [teleportTarget]);

  useEffect(() => {
    const engine = engineRef.current;
    if (!engine) return;

    const group = engine.pinsGroup;
    while (group.children.length > 0) {
      const child = group.children[0];
      group.remove(child);
    }

    pins.forEach((pin) => {
      const isSelected = pin.id === selectedPinId;
      const markerGeo = new THREE.ConeGeometry(1.2, 3, 8);
      const markerMat = new THREE.MeshStandardMaterial({
        color: isSelected ? 0xf59e0b : 0x38bdf8,
        emissive: isSelected ? 0xb45309 : 0x0369a1,
        roughness: 0.3,
      });
      const markerMesh = new THREE.Mesh(markerGeo, markerMat);
      markerMesh.position.set(pin.lat, 2.5, pin.lng);
      markerMesh.userData = { pinId: pin.id };
      group.add(markerMesh);
    });
  }, [pins, selectedPinId]);

  return (
    <div
      ref={mountRef}
      className="relative h-full w-full cursor-grab active:cursor-grabbing"
      aria-label="3D Open World Roaming Canvas"
    />
  );
}
