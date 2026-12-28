import * as THREE from 'three';

export interface CargoTruckFleetResources {
  createTruck: (variant: 'hq-ivory' | 'hq-burgundy' | 'regional-gold') => CargoTruckInstance;
  dispose: () => void;
}

export interface CargoTruckInstance {
  root: THREE.Group;
  setOpacity: (opacity: number) => void;
  setWheelSpin: (radians: number) => void;
}

/**
 * Generates a soft elliptical ground-contact shadow texture once and shares it
 * across all miniature cargo trucks so every vehicle sits grounded on the 3D map.
 */
function createTruckShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 64;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, 128, 64);

  const grad = ctx.createRadialGradient(64, 32, 8, 64, 32, 54);
  grad.addColorStop(0, 'rgba(26, 7, 12, 0.72)');
  grad.addColorStop(0.55, 'rgba(26, 7, 12, 0.36)');
  grad.addColorStop(0.85, 'rgba(26, 7, 12, 0.08)');
  grad.addColorStop(1, 'rgba(26, 7, 12, 0)');

  ctx.save();
  ctx.translate(64, 32);
  ctx.scale(1.12, 0.56);
  ctx.beginPath();
  ctx.arc(0, 0, 52, 0, Math.PI * 2);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Shared procedural 3D miniature freight truck factory.
 *
 * Geometry is built once and shared across all trucks for crisp 60fps / software-WebGL
 * performance while each truck keeps lightweight per-truck opacity materials so trucks
 * can smoothly emerge from their respective hubs independently along scroll progress.
 *
 * Local coordinate convention (matches sphere tangent basis):
 * - +Y = outward map surface normal (up)
 * - +Z = forward travel direction (tractor nose)
 * - Bottom-center pivot at y = 0 so tires touch the India relief surface flush.
 */
export function createCargoTruckFleetResources(): CargoTruckFleetResources {
  const geometries: THREE.BufferGeometry[] = [];
  const allMaterials: THREE.Material[] = [];
  const shadowTex = createTruckShadowTexture();

  // --- Shared Proportioned Truck Geometries (total length ~0.048, width ~0.015, height ~0.020) ---
  // 1. Contact shadow plane
  const shadowGeo = new THREE.PlaneGeometry(0.024, 0.062);
  shadowGeo.rotateX(-Math.PI / 2);
  geometries.push(shadowGeo);

  // 2. Main steel chassis rail frame
  const chassisGeo = new THREE.BoxGeometry(0.0112, 0.0022, 0.043);
  geometries.push(chassisGeo);

  // 3. Enclosed high-cube freight cargo trailer (rear)
  const trailerBodyGeo = new THREE.BoxGeometry(0.0138, 0.0124, 0.0305);
  geometries.push(trailerBodyGeo);

  // 4. Lower livery accent band along trailer sides
  const trailerStripeGeo = new THREE.BoxGeometry(0.0142, 0.0028, 0.0308);
  geometries.push(trailerStripeGeo);

  // 5. Champagne-gold upper trim rail + subtle dark roof contour on trailer roof for aerial legibility
  const trailerTrimGeo = new THREE.BoxGeometry(0.0141, 0.0012, 0.0302);
  geometries.push(trailerTrimGeo);

  const trailerRoofBandGeo = new THREE.BoxGeometry(0.0044, 0.0007, 0.0278);
  geometries.push(trailerRoofBandGeo);

  // 6. Tractor cab main housing (front)
  const cabMainGeo = new THREE.BoxGeometry(0.0128, 0.0094, 0.0102);
  geometries.push(cabMainGeo);

  // 7. Front hood nose & bumper
  const cabNoseGeo = new THREE.BoxGeometry(0.0124, 0.0056, 0.0044);
  geometries.push(cabNoseGeo);

  const bumperGeo = new THREE.BoxGeometry(0.0134, 0.0022, 0.0018);
  geometries.push(bumperGeo);

  // 8. Aerodynamic roof wind deflector fairing (extruded wedge tapering forward)
  const fairingShape = new THREE.Shape();
  fairingShape.moveTo(0, 0);
  fairingShape.lineTo(0.0085, 0);
  fairingShape.lineTo(0.0018, 0.0038);
  fairingShape.lineTo(0, 0.0038);
  fairingShape.closePath();
  const fairingGeo = new THREE.ExtrudeGeometry(fairingShape, {
    depth: 0.0112,
    bevelEnabled: true,
    bevelThickness: 0.0004,
    bevelSize: 0.0004,
    bevelSegments: 1,
  });
  // Align wedge so slope faces +Z (front) and extrusion centers along X
  fairingGeo.translate(0, 0, -0.0056);
  fairingGeo.rotateY(-Math.PI / 2);
  geometries.push(fairingGeo);

  // 9. Wrap-around dark tinted cab windshield & side glass
  const windshieldGeo = new THREE.BoxGeometry(0.0132, 0.0038, 0.0062);
  geometries.push(windshieldGeo);

  // 10. Front grille & warm dual headlights + rear red tail-lights
  const grilleGeo = new THREE.BoxGeometry(0.0084, 0.0026, 0.0009);
  geometries.push(grilleGeo);

  const lampGeo = new THREE.BoxGeometry(0.0021, 0.0014, 0.0009);
  geometries.push(lampGeo);

  const tailLightGeo = new THREE.BoxGeometry(0.0126, 0.0013, 0.0009);
  geometries.push(tailLightGeo);

  // 11. Wheel tires (cylinder along X axis) + metallic hubcaps
  const wheelTireGeo = new THREE.CylinderGeometry(0.003, 0.003, 0.0024, 12);
  wheelTireGeo.rotateZ(Math.PI / 2);
  geometries.push(wheelTireGeo);

  const wheelHubGeo = new THREE.CylinderGeometry(0.0015, 0.0015, 0.0027, 10);
  wheelHubGeo.rotateZ(Math.PI / 2);
  geometries.push(wheelHubGeo);

  const wheelPositions: ReadonlyArray<readonly [number, number]> = [
    [-0.0064, 0.0145], // Front-left steer
    [0.0064, 0.0145], // Front-right steer
    [-0.0066, -0.0045], // Mid-left drive axle
    [0.0066, -0.0045], // Mid-right drive axle
    [-0.0066, -0.0152], // Rear-left tandem axle
    [0.0066, -0.0152], // Rear-right tandem axle
  ];

  function createTruck(
    variant: 'hq-ivory' | 'hq-burgundy' | 'regional-gold',
  ): CargoTruckInstance {
    const root = new THREE.Group();
    root.name = `cargo_truck_${variant}`;

    const isHqBurgundy = variant === 'hq-burgundy';
    const isRegionalGold = variant === 'regional-gold';

    // Distinct, refined luxury logistics palettes with crisp figure-ground contrast on ivory terrain
    const trailerColor = isHqBurgundy ? 0x561422 : isRegionalGold ? 0xf2e2c2 : 0xfffaf0;
    const stripeColor = isHqBurgundy ? 0xdcb870 : isRegionalGold ? 0x6e1c2b : 0x531320;
    const cabColor = isHqBurgundy ? 0x3b0c16 : isRegionalGold ? 0x5c1624 : 0x4b101d;

    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      opacity: 0.6,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    });
    const chassisMat = new THREE.MeshStandardMaterial({
      color: 0x221b1e,
      roughness: 0.68,
      metalness: 0.45,
      transparent: true,
      opacity: 1,
    });
    const trailerMat = new THREE.MeshStandardMaterial({
      color: trailerColor,
      roughness: 0.44,
      metalness: 0.14,
      transparent: true,
      opacity: 1,
    });
    const stripeMat = new THREE.MeshStandardMaterial({
      color: stripeColor,
      emissive: isHqBurgundy ? 0x5c4215 : 0x2a0810,
      emissiveIntensity: 0.22,
      roughness: 0.36,
      metalness: 0.34,
      transparent: true,
      opacity: 1,
    });
    const goldTrimMat = new THREE.MeshStandardMaterial({
      color: 0xe3c27b,
      emissive: 0x6e4e18,
      emissiveIntensity: 0.24,
      roughness: 0.24,
      metalness: 0.84,
      transparent: true,
      opacity: 1,
    });
    const cabMat = new THREE.MeshStandardMaterial({
      color: cabColor,
      emissive: 0x2a0810,
      emissiveIntensity: 0.24,
      roughness: 0.38,
      metalness: 0.28,
      transparent: true,
      opacity: 1,
    });
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0x16222d,
      emissive: 0x2d4963,
      emissiveIntensity: 0.28,
      roughness: 0.12,
      metalness: 0.78,
      transparent: true,
      opacity: 1,
    });
    const tireMat = new THREE.MeshStandardMaterial({
      color: 0x171415,
      roughness: 0.88,
      metalness: 0.06,
      transparent: true,
      opacity: 1,
    });
    const hubMat = new THREE.MeshStandardMaterial({
      color: 0xdcc599,
      roughness: 0.28,
      metalness: 0.78,
      transparent: true,
      opacity: 1,
    });
    const headlightMat = new THREE.MeshStandardMaterial({
      color: 0xfff5d8,
      emissive: 0xffe4a0,
      emissiveIntensity: 1.15,
      roughness: 0.2,
      metalness: 0.1,
      transparent: true,
      opacity: 1,
    });
    const taillightMat = new THREE.MeshStandardMaterial({
      color: 0xd93848,
      emissive: 0xb02130,
      emissiveIntensity: 0.85,
      roughness: 0.25,
      metalness: 0.15,
      transparent: true,
      opacity: 1,
    });

    const truckMaterials = [
      chassisMat,
      trailerMat,
      stripeMat,
      goldTrimMat,
      cabMat,
      glassMat,
      tireMat,
      hubMat,
      headlightMat,
      taillightMat,
    ];
    allMaterials.push(shadowMat, ...truckMaterials);

    // Contact shadow resting flush on map surface
    const shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
    shadowMesh.position.set(0, 0.0005, -0.001);
    shadowMesh.renderOrder = 6;
    root.add(shadowMesh);

    // Steel chassis rail
    const chassis = new THREE.Mesh(chassisGeo, chassisMat);
    chassis.position.set(0, 0.0038, -0.0005);
    root.add(chassis);

    // Enclosed freight trailer assembly (rear -Z)
    const trailer = new THREE.Mesh(trailerBodyGeo, trailerMat);
    trailer.position.set(0, 0.0112, -0.0066);
    root.add(trailer);

    const stripe = new THREE.Mesh(trailerStripeGeo, stripeMat);
    stripe.position.set(0, 0.0074, -0.0066);
    root.add(stripe);

    const roofTrim = new THREE.Mesh(trailerTrimGeo, goldTrimMat);
    roofTrim.position.set(0, 0.0176, -0.0066);
    root.add(roofTrim);

    const roofBand = new THREE.Mesh(trailerRoofBandGeo, stripeMat);
    roofBand.position.set(0, 0.0183, -0.0066);
    root.add(roofBand);

    const tailLight = new THREE.Mesh(tailLightGeo, taillightMat);
    tailLight.position.set(0, 0.0058, -0.022);
    root.add(tailLight);

    // Tractor cab assembly (front +Z)
    const cab = new THREE.Mesh(cabMainGeo, cabMat);
    cab.position.set(0, 0.0094, 0.0145);
    root.add(cab);

    const nose = new THREE.Mesh(cabNoseGeo, cabMat);
    nose.position.set(0, 0.0074, 0.0212);
    root.add(nose);

    const bumper = new THREE.Mesh(bumperGeo, goldTrimMat);
    bumper.position.set(0, 0.0044, 0.0238);
    root.add(bumper);

    const fairing = new THREE.Mesh(fairingGeo, cabMat);
    fairing.position.set(0, 0.014, 0.011);
    root.add(fairing);

    const windshield = new THREE.Mesh(windshieldGeo, glassMat);
    windshield.position.set(0, 0.0114, 0.0168);
    root.add(windshield);

    const grille = new THREE.Mesh(grilleGeo, goldTrimMat);
    grille.position.set(0, 0.0072, 0.0236);
    root.add(grille);

    const leftLamp = new THREE.Mesh(lampGeo, headlightMat);
    leftLamp.position.set(-0.0046, 0.0068, 0.0236);
    root.add(leftLamp);

    const rightLamp = new THREE.Mesh(lampGeo, headlightMat);
    rightLamp.position.set(0.0046, 0.0068, 0.0236);
    root.add(rightLamp);

    // 6 rolling wheels (rubber tires + champagne hubs)
    const wheelGroups: THREE.Group[] = [];
    for (const [wx, wz] of wheelPositions) {
      const wg = new THREE.Group();
      wg.position.set(wx, 0.003, wz);
      const tire = new THREE.Mesh(wheelTireGeo, tireMat);
      const hub = new THREE.Mesh(wheelHubGeo, hubMat);
      wg.add(tire, hub);
      root.add(wg);
      wheelGroups.push(wg);
    }

    return {
      root,
      setOpacity: (opacity: number) => {
        const clamped = THREE.MathUtils.clamp(opacity, 0, 1);
        const isTransparent = clamped < 0.99;
        for (const m of truckMaterials) {
          m.transparent = isTransparent;
          m.opacity = clamped;
        }
        shadowMat.opacity = 0.6 * clamped;
      },
      setWheelSpin: (radians: number) => {
        for (const wg of wheelGroups) {
          wg.rotation.x = radians;
        }
      },
    };
  }

  return {
    createTruck,
    dispose: () => {
      for (const g of geometries) g.dispose();
      for (const m of allMaterials) m.dispose();
      shadowTex.dispose();
    },
  };
}
