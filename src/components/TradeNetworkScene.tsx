import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ChevronDown, ChevronUp, Globe, Package } from 'lucide-react';

type SceneMode = 'globe' | 'crate';
type CameraPreset = 'overview' | 'hyderabad' | 'detail';

const _vec3A = new THREE.Vector3();

function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
}

function latLonToVec3(latDeg: number, lonDeg: number, radius: number, out: THREE.Vector3): THREE.Vector3 {
  const phi = THREE.MathUtils.degToRad(90 - latDeg);
  const theta = THREE.MathUtils.degToRad(lonDeg + 180);
  out.set(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta),
  );
  return out;
}

export function TradeNetworkScene() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [mode, setMode] = useState<SceneMode>('globe');
  const [preset, setPreset] = useState<CameraPreset>('overview');
  const [explode, setExplode] = useState<number>(0);
  const [dockCollapsed, setDockCollapsed] = useState<boolean>(false);

  const stateRef = useRef({
    mode: 'globe' as SceneMode,
    explode: 0,
    transitionActive: false,
    targetCamPos: new THREE.Vector3(0, 2.1, 6.0),
    targetLookAt: new THREE.Vector3(0, 0.1, 0),
  });

  // Sync React controls into mutable ref without recreating WebGL context
  useEffect(() => {
    stateRef.current.mode = mode;
    stateRef.current.explode = explode;

    if (mode === 'globe') {
      if (preset === 'overview') {
        stateRef.current.targetCamPos.set(0.8, 2.0, 5.8);
        stateRef.current.targetLookAt.set(0, 0.1, 0);
      } else if (preset === 'hyderabad') {
        stateRef.current.targetCamPos.set(1.6, 1.4, 3.8);
        stateRef.current.targetLookAt.set(0.25, 0.35, 0.6);
      } else {
        stateRef.current.targetCamPos.set(-2.4, 2.6, 4.4);
        stateRef.current.targetLookAt.set(0, 0.15, 0);
      }
    } else {
      if (preset === 'overview') {
        stateRef.current.targetCamPos.set(3.2, 2.5, 4.4);
        stateRef.current.targetLookAt.set(0, 0.2, 0);
      } else if (preset === 'hyderabad') {
        stateRef.current.targetCamPos.set(0, 3.2, 4.2);
        stateRef.current.targetLookAt.set(0, 0.35, 0);
      } else {
        stateRef.current.targetCamPos.set(-2.6, 1.5, 3.4);
        stateRef.current.targetLookAt.set(0, 0.25, 0);
      }
    }
    stateRef.current.transitionActive = true;
  }, [mode, preset, explode]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const width = container.clientWidth || 960;
    const height = container.clientHeight || 520;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#0E182D');
    scene.fog = new THREE.FogExp2('#0E182D', 0.045);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0.8, 2.0, 5.8);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    // Warm/cool balanced 3-point lighting rig
    const hemiLight = new THREE.HemisphereLight('#7FE0C4', '#14213D', 0.75);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight('#FFF3D6', 2.1);
    keyLight.position.set(5, 7, 5);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 20;
    keyLight.shadow.camera.left = -4;
    keyLight.shadow.camera.right = 4;
    keyLight.shadow.camera.top = 4;
    keyLight.shadow.camera.bottom = -4;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#7FE0C4', 0.9);
    rimLight.position.set(-5, 3, -4);
    scene.add(rimLight);

    // Subtle procedural radial contact shadow disc
    const shadowCanvas = document.createElement('canvas');
    shadowCanvas.width = 256;
    shadowCanvas.height = 256;
    const sCtx = shadowCanvas.getContext('2d');
    if (sCtx) {
      const grad = sCtx.createRadialGradient(128, 128, 12, 128, 128, 124);
      grad.addColorStop(0, 'rgba(3, 8, 20, 0.72)');
      grad.addColorStop(0.55, 'rgba(3, 8, 20, 0.25)');
      grad.addColorStop(1, 'rgba(3, 8, 20, 0)');
      sCtx.fillStyle = grad;
      sCtx.fillRect(0, 0, 256, 256);
    }
    const contactShadowTex = new THREE.CanvasTexture(shadowCanvas);
    contactShadowTex.colorSpace = THREE.SRGBColorSpace;
    const contactShadow = new THREE.Mesh(
      new THREE.PlaneGeometry(5.6, 5.6),
      new THREE.MeshBasicMaterial({
        map: contactShadowTex,
        transparent: true,
        depthWrite: false,
      }),
    );
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.y = -1.62;
    scene.add(contactShadow);

    // =========================================================================
    // MODEL 1: Composite Pan-India & Global Trade Globe (Multi-part THREE.Group)
    // =========================================================================
    const globeGroup = new THREE.Group();
    scene.add(globeGroup);

    // Part 1: Core Ocean Sphere with subtle coordinate grid texture
    const gridCanvas = document.createElement('canvas');
    gridCanvas.width = 1024;
    gridCanvas.height = 512;
    const gCtx = gridCanvas.getContext('2d');
    if (gCtx) {
      gCtx.fillStyle = '#14213D';
      gCtx.fillRect(0, 0, 1024, 512);
      gCtx.strokeStyle = 'rgba(127, 224, 196, 0.16)';
      gCtx.lineWidth = 1.5;
      for (let x = 0; x <= 1024; x += 42.66) {
        gCtx.beginPath();
        gCtx.moveTo(x, 0);
        gCtx.lineTo(x, 512);
        gCtx.stroke();
      }
      for (let y = 0; y <= 512; y += 32) {
        gCtx.beginPath();
        gCtx.moveTo(0, y);
        gCtx.lineTo(1024, y);
        gCtx.stroke();
      }
      // Subtle India subcontinent silhouette band highlight
      gCtx.fillStyle = 'rgba(255, 216, 74, 0.14)';
      gCtx.beginPath();
      gCtx.arc(732, 206, 48, 0, Math.PI * 2);
      gCtx.fill();
    }
    const globeTex = new THREE.CanvasTexture(gridCanvas);
    globeTex.colorSpace = THREE.SRGBColorSpace;
    globeTex.anisotropy = renderer.capabilities.getMaxAnisotropy();

    const sphereMat = new THREE.MeshStandardMaterial({
      map: globeTex,
      roughness: 0.62,
      metalness: 0.18,
    });
    const coreSphere = new THREE.Mesh(new THREE.SphereGeometry(1.48, 48, 36), sphereMat);
    coreSphere.castShadow = true;
    coreSphere.receiveShadow = true;
    globeGroup.add(coreSphere);

    // Part 2 & 3: Brushed brass & mint orbital gyroscope rings
    const brassMat = new THREE.MeshPhysicalMaterial({
      color: '#FFD84A',
      metalness: 0.9,
      roughness: 0.22,
      clearcoat: 0.5,
    });
    const mintSteelMat = new THREE.MeshStandardMaterial({
      color: '#7FE0C4',
      metalness: 0.65,
      roughness: 0.35,
    });

    const ringOuter = new THREE.Mesh(new THREE.TorusGeometry(1.92, 0.018, 12, 96), brassMat);
    ringOuter.rotation.x = Math.PI * 0.36;
    ringOuter.rotation.y = 0.25;
    globeGroup.add(ringOuter);

    const ringInner = new THREE.Mesh(new THREE.TorusGeometry(1.72, 0.012, 12, 96), mintSteelMat);
    ringInner.rotation.x = -Math.PI * 0.28;
    ringInner.rotation.z = 0.4;
    globeGroup.add(ringInner);

    // Part 4: Hyderabad Dispatch Beacon (Lat 17.385, Lon 78.4867)
    const hydVec = latLonToVec3(17.385, 78.4867, 1.49, new THREE.Vector3());
    const beaconGroup = new THREE.Group();
    beaconGroup.position.copy(hydVec);
    beaconGroup.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), hydVec.clone().normalize());

    const cherryMat = new THREE.MeshStandardMaterial({
      color: '#E5254B',
      emissive: '#E5254B',
      emissiveIntensity: 0.55,
      roughness: 0.28,
      metalness: 0.3,
    });
    const beaconBase = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.085, 0.05, 20), brassMat);
    const beaconSpire = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.24, 20), cherryMat);
    beaconSpire.position.y = 0.14;
    const beaconCollar = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.008, 10, 32), mintSteelMat);
    beaconCollar.rotation.x = Math.PI / 2;
    beaconCollar.position.y = 0.02;
    beaconGroup.add(beaconBase, beaconSpire, beaconCollar);
    globeGroup.add(beaconGroup);

    // Rotate globe initially so India faces the viewer
    globeGroup.rotation.y = -2.25;

    // Part 5..9: Trade Arcs from global origins & pan-India spokes into Hyderabad
    const routeCoords: Array<[number, number, string]> = [
      [3.139, 101.6869, '#FFD84A'],  // Malaysia corridor
      [50.4501, 30.5234, '#7FE0C4'], // Eastern Europe confectionery
      [13.7563, 100.5018, '#FFD84A'],// Southeast Asia beverage
      [28.6139, 77.209, '#E5254B'],  // North India spoke
      [19.076, 72.8777, '#E5254B'],  // West India spoke
      [13.0827, 80.2707, '#7FE0C4'], // South India spoke
    ];

    const arcTracers: Array<{
      curve: THREE.CatmullRomCurve3;
      mesh: THREE.Mesh;
      offset: number;
      speed: number;
    }> = [];

    routeCoords.forEach(([lat, lon, hex], idx) => {
      const start = latLonToVec3(lat, lon, 1.49, new THREE.Vector3());
      const end = hydVec.clone();
      const mid = start.clone().add(end).multiplyScalar(0.5);
      const lift = 1.68 + (idx % 3) * 0.16;
      mid.normalize().multiplyScalar(lift);

      const curve = new THREE.CatmullRomCurve3([start, mid, end]);
      const tubeGeo = new THREE.TubeGeometry(curve, 36, 0.011, 8, false);
      const tubeMat = new THREE.MeshStandardMaterial({
        color: hex,
        roughness: 0.35,
        metalness: 0.4,
      });
      const tubeMesh = new THREE.Mesh(tubeGeo, tubeMat);
      globeGroup.add(tubeMesh);

      const nodePin = new THREE.Mesh(
        new THREE.SphereGeometry(0.035, 14, 14),
        new THREE.MeshStandardMaterial({ color: hex, roughness: 0.3, metalness: 0.4 }),
      );
      nodePin.position.copy(start);
      globeGroup.add(nodePin);

      const tracer = new THREE.Mesh(
        new THREE.SphereGeometry(0.028, 12, 12),
        new THREE.MeshStandardMaterial({
          color: '#FFFFFF',
          emissive: hex,
          emissiveIntensity: 0.8,
          roughness: 0.2,
        }),
      );
      globeGroup.add(tracer);
      arcTracers.push({
        curve,
        mesh: tracer,
        offset: idx * 0.17,
        speed: 0.28 + idx * 0.03,
      });
    });

    // =========================================================================
    // MODEL 2: Composite Cold-Chain Export Pallet & Crate Assembly (Explodable)
    // =========================================================================
    const crateGroup = new THREE.Group();
    crateGroup.visible = false;
    scene.add(crateGroup);

    const palletMat = new THREE.MeshStandardMaterial({ color: '#C89B6E', roughness: 0.84, metalness: 0.05 });
    const hullMat = new THREE.MeshStandardMaterial({ color: '#1E2F54', roughness: 0.42, metalness: 0.28 });
    const trimMat = new THREE.MeshPhysicalMaterial({ color: '#E2E8F0', roughness: 0.2, metalness: 0.85, clearcoat: 0.4 });
    const lidMat = new THREE.MeshStandardMaterial({ color: '#E5254B', roughness: 0.32, metalness: 0.18 });
    const goldAccentMat = new THREE.MeshStandardMaterial({ color: '#FFD84A', roughness: 0.25, metalness: 0.78 });
    const canisterMat = new THREE.MeshPhysicalMaterial({ color: '#7FE0C4', roughness: 0.18, metalness: 0.45, clearcoat: 0.8 });

    // Layer 0: Pallet base assembly
    const palletGroup = new THREE.Group();
    const palletTop = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.12, 2.3), palletMat);
    palletTop.position.y = -0.95;
    palletTop.castShadow = true;
    palletGroup.add(palletTop);

    [-0.95, 0, 0.95].forEach((zOff) => {
      const runner = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.16, 0.24), palletMat);
      runner.position.set(0, -1.09, zOff);
      runner.castShadow = true;
      palletGroup.add(runner);
    });
    crateGroup.add(palletGroup);

    // Layer 1: Insulated Container Body + Corner Clasps
    const bodyGroup = new THREE.Group();
    const crateBody = new THREE.Mesh(new THREE.BoxGeometry(1.96, 1.18, 1.96), hullMat);
    crateBody.position.y = -0.28;
    crateBody.castShadow = true;
    crateBody.receiveShadow = true;
    bodyGroup.add(crateBody);

    // 4 Vertical Steel Corner Uprights
    [
      [-0.96, -0.96],
      [0.96, -0.96],
      [-0.96, 0.96],
      [0.96, 0.96],
    ].forEach(([cx, cz]) => {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.22, 0.1), trimMat);
      post.position.set(cx, -0.28, cz);
      bodyGroup.add(post);
    });

    // Thermal Seal Collar Ring
    const collar = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.09, 2.04), goldAccentMat);
    collar.position.y = 0.34;
    bodyGroup.add(collar);
    crateGroup.add(bodyGroup);

    // Layer 2: Internal Chilled Beverage & Confectionery Canister Array (4 canisters)
    const innerTrayGroup = new THREE.Group();
    const trayPlate = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.06, 1.72), trimMat);
    trayPlate.position.y = 0.08;
    innerTrayGroup.add(trayPlate);

    const canisterPositions: Array<[number, number]> = [
      [-0.45, -0.45],
      [0.45, -0.45],
      [-0.45, 0.45],
      [0.45, 0.45],
    ];
    canisterPositions.forEach(([px, pz]) => {
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.86, 28), canisterMat);
      body.position.set(px, 0.54, pz);
      body.castShadow = true;
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.14, 24), goldAccentMat);
      cap.position.set(px, 1.03, pz);
      innerTrayGroup.add(body, cap);
    });
    crateGroup.add(innerTrayGroup);

    // Layer 3: Chamfered Lid Assembly
    const lidGroup = new THREE.Group();
    const lidMain = new THREE.Mesh(new THREE.BoxGeometry(2.08, 0.2, 2.08), lidMat);
    lidMain.position.y = 0.49;
    lidMain.castShadow = true;
    const lidHandle = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.07, 0.24), trimMat);
    lidHandle.position.y = 0.62;
    lidGroup.add(lidMain, lidHandle);
    crateGroup.add(lidGroup);

    // OrbitControls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.minDistance = 2.8;
    controls.maxDistance = 9.5;
    controls.enablePan = false;
    controls.maxPolarAngle = Math.PI * 0.78;
    controls.minPolarAngle = Math.PI * 0.16;

    controls.addEventListener('start', () => {
      stateRef.current.transitionActive = false;
    });

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const status = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (status === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    let currentExplode = 0;

    function tick() {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();
      const st = stateRef.current;

      const isGlobe = st.mode === 'globe';
      globeGroup.visible = isGlobe;
      crateGroup.visible = !isGlobe;

      if (isGlobe) {
        globeGroup.rotation.y += delta * 0.12;
        ringOuter.rotation.z += delta * 0.18;
        ringInner.rotation.y -= delta * 0.14;
        for (const t of arcTracers) {
          const u = (elapsed * t.speed + t.offset) % 1;
          t.curve.getPointAt(u, _vec3A);
          t.mesh.position.copy(_vec3A);
        }
      } else {
        currentExplode = THREE.MathUtils.damp(currentExplode, st.explode, 6, delta);
        palletGroup.position.y = -currentExplode * 0.55;
        bodyGroup.position.y = -currentExplode * 0.12;
        innerTrayGroup.position.y = currentExplode * 0.55;
        lidGroup.position.y = currentExplode * 1.25;
        crateGroup.rotation.y += delta * 0.16;
      }

      if (st.transitionActive) {
        const alpha = 1 - Math.exp(-5.5 * delta);
        camera.position.lerp(st.targetCamPos, alpha);
        controls.target.lerp(st.targetLookAt, alpha);
        if (
          camera.position.distanceTo(st.targetCamPos) < 0.02 &&
          controls.target.distanceTo(st.targetLookAt) < 0.02
        ) {
          st.transitionActive = false;
        }
      }

      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    tick();

    const handleResize = () => {
      if (!container || disposed) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w === 0 || h === 0) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      controls.dispose();
      envTex.dispose();
      globeTex.dispose();
      contactShadowTex.dispose();
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else {
            obj.material.dispose();
          }
        }
      });
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div className="relative w-full h-[430px] sm:h-[560px] rounded-2xl overflow-hidden bg-[#0E182D] border border-white/10 shadow-xl">
      {/* Dedicated WebGL Mount Container */}
      <div
        ref={mountRef}
        className="w-full h-full cursor-grab active:cursor-grabbing"
        aria-label="Interactive 3D pan-India distribution and cold-chain logistics stage"
      />

      {/* Top-Left Spec Label (Zero Occlusion, No backdrop-filter) */}
      <div className="pointer-events-none absolute top-3 left-3 sm:top-5 sm:left-5 max-w-[calc(100%-1.5rem)] bg-[#0E182D]/90 border border-white/15 rounded-xl px-3.5 py-2 sm:px-4 sm:py-2.5 text-white">
        <p className="font-sans text-[10px] sm:text-[11px] uppercase tracking-[0.16em] text-[#7FE0C4] font-semibold">
          {mode === 'globe' ? 'Hyderabad Dispatch Hub' : 'Packed Export Crate'}
        </p>
        <p className="font-display text-sm sm:text-lg font-normal tracking-[-0.01em] mt-0.5">
          {mode === 'globe'
            ? 'Import Routes & Supply Across India'
            : 'Pallet & Carton Layers'}
        </p>
      </div>

      {/* Unified Collapsible Bottom Control Dock (Zero backdrop-filter over WebGL) */}
      <div className="absolute bottom-3 sm:bottom-4 left-1/2 -translate-x-1/2 w-[min(780px,95%)] flex flex-col items-center gap-1.5 z-20">
        <button
          type="button"
          onClick={() => setDockCollapsed((c) => !c)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[34px] rounded-t-lg bg-[#14213D] border border-b-0 border-white/15 font-sans text-xs font-medium text-white/85 hover:text-white cursor-pointer"
        >
          {dockCollapsed ? (
            <>
              <ChevronUp className="w-3.5 h-3.5" strokeWidth={1.65} />
              <span>Show 3D Controls</span>
            </>
          ) : (
            <>
              <ChevronDown className="w-3.5 h-3.5" strokeWidth={1.65} />
              <span>Hide Controls</span>
            </>
          )}
        </button>

        {!dockCollapsed && (
          <div className="w-full bg-[#14213D]/95 border border-white/15 rounded-xl p-2.5 sm:p-3 flex flex-wrap items-center justify-between gap-2 sm:gap-3 text-white shadow-lg">
            {/* Model Switcher */}
            <div className="flex items-center gap-1 bg-white/10 p-1 rounded-lg max-w-full overflow-x-auto">
              <button
                type="button"
                onClick={() => setMode('globe')}
                className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 min-h-[34px] rounded-md font-sans text-[11px] sm:text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  mode === 'globe'
                    ? 'bg-[#FFD84A] text-[#14213D]'
                    : 'text-white/80 hover:text-white'
                }`}
              >
                <Globe className="w-3.5 h-3.5" strokeWidth={1.65} />
                <span>Trade Network</span>
              </button>
              <button
                type="button"
                onClick={() => setMode('crate')}
                className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 min-h-[34px] rounded-md font-sans text-[11px] sm:text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  mode === 'crate'
                    ? 'bg-[#FFD84A] text-[#14213D]'
                    : 'text-white/80 hover:text-white'
                }`}
              >
                <Package className="w-3.5 h-3.5" strokeWidth={1.65} />
                <span>Crate Assembly</span>
              </button>
            </div>

            {/* Explode Slider (when Crate mode) OR Viewpoint Presets */}
            {mode === 'crate' && (
              <label className="flex items-center gap-2 text-xs text-white/85 w-full sm:w-auto justify-between sm:justify-start">
                <span className="whitespace-nowrap">Explode Layers</span>
                <div className="flex items-center gap-2">
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.01}
                    value={explode}
                    onChange={(e) => setExplode(Number(e.target.value))}
                    className="w-28 sm:w-36 accent-[#7FE0C4] cursor-pointer"
                  />
                  <span className="font-mono tabular-nums w-9 text-right">
                    {Math.round(explode * 100)}%
                  </span>
                </div>
              </label>
            )}

            {/* Camera Viewpoint Presets */}
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'overview', label: 'Overview' },
                  { id: 'hyderabad', label: mode === 'globe' ? 'Hyderabad Hub' : 'Top View' },
                  { id: 'detail', label: 'Angle 2' },
                ] as const
              ).map((cam) => (
                <button
                  key={cam.id}
                  type="button"
                  onClick={() => setPreset(cam.id)}
                  className={`px-2.5 py-1.5 min-h-[34px] rounded-md text-[11px] sm:text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    preset === cam.id
                      ? 'bg-[#E5254B] text-white'
                      : 'bg-white/10 text-white/80 hover:bg-white/20'
                  }`}
                >
                  {cam.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
