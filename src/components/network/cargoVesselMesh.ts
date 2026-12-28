import * as THREE from 'three';

export interface CargoVesselAssembly {
  root: THREE.Group;
  hullMaterials: THREE.MeshStandardMaterial[];
  wakeLeftMat: THREE.MeshBasicMaterial;
  wakeRightMat: THREE.MeshBasicMaterial;
  dispose: () => void;
}

/**
 * Builds a grounded multi-part commercial ocean container vessel (10+ procedural marine
 * components + twin Kelvin wake ribbons) scaled realistically relative to the 3D Earth.
 * Uses local Y = up (outward sphere normal), +Z = forward bow heading.
 */
export function createCargoVesselAssembly(): CargoVesselAssembly {
  const root = new THREE.Group();
  root.name = 'cargo_container_vessel';

  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const hullMaterials: THREE.MeshStandardMaterial[] = [];

  // Shared commercial marine materials with calibrated roughness/metalness contrast
  const steelHullMat = new THREE.MeshStandardMaterial({
    color: 0x1e2833, // Marine charcoal steel
    roughness: 0.48,
    metalness: 0.42,
  });
  const bootTopMat = new THREE.MeshStandardMaterial({
    color: 0x6b1a2a, // Deep burgundy waterline boot-top
    roughness: 0.52,
    metalness: 0.18,
  });
  const mainDeckMat = new THREE.MeshStandardMaterial({
    color: 0x3b484f,
    roughness: 0.72,
    metalness: 0.2,
  });
  const bridgeWhiteMat = new THREE.MeshStandardMaterial({
    color: 0xf7efe2, // Warm marine ivory superstructure
    roughness: 0.42,
    metalness: 0.1,
  });
  const bridgeGlassMat = new THREE.MeshStandardMaterial({
    color: 0x1b242c,
    emissive: 0xf7d08a,
    emissiveIntensity: 0.42,
    roughness: 0.14,
    metalness: 0.65,
  });
  const funnelBurgundyMat = new THREE.MeshStandardMaterial({
    color: 0x5a1522,
    roughness: 0.45,
    metalness: 0.25,
  });
  const goldTrimMat = new THREE.MeshStandardMaterial({
    color: 0xd4ad62,
    emissive: 0x523910,
    emissiveIntensity: 0.28,
    roughness: 0.25,
    metalness: 0.85,
  });
  const mastLightMat = new THREE.MeshStandardMaterial({
    color: 0xfff3d4,
    emissive: 0xf6cf7c,
    emissiveIntensity: 1.15,
    roughness: 0.2,
    metalness: 0.1,
  });
  const portLightMat = new THREE.MeshStandardMaterial({
    color: 0xc83e4d,
    emissive: 0xa92938,
    emissiveIntensity: 0.85,
    roughness: 0.25,
    metalness: 0.15,
  });
  const starboardLightMat = new THREE.MeshStandardMaterial({
    color: 0x58a88d,
    emissive: 0x3b8a6f,
    emissiveIntensity: 0.85,
    roughness: 0.25,
    metalness: 0.15,
  });

  hullMaterials.push(
    steelHullMat,
    bootTopMat,
    mainDeckMat,
    bridgeWhiteMat,
    bridgeGlassMat,
    funnelBurgundyMat,
    goldTrimMat,
    mastLightMat,
    portLightMat,
    starboardLightMat,
  );
  materials.push(...hullMaterials);

  // 1. Extruded tapered commercial ship hull (bow toward +Z, stern toward -Z)
  const hullPlan = new THREE.Shape();
  hullPlan.moveTo(-0.022, -0.108); // Stern port
  hullPlan.lineTo(0.022, -0.108); // Stern starboard
  hullPlan.lineTo(0.026, 0.054); // Midships parallel body starboard
  hullPlan.quadraticCurveTo(0.021, 0.092, 0.0, 0.122); // Tapering bow flare
  hullPlan.quadraticCurveTo(-0.021, 0.092, -0.026, 0.054); // Midships port
  hullPlan.closePath();

  const hullGeo = new THREE.ExtrudeGeometry(hullPlan, {
    depth: 0.022,
    bevelEnabled: true,
    bevelThickness: 0.004,
    bevelSize: 0.003,
    bevelSegments: 2,
  });
  // Rotate so extrusion axis (Z) points up (+Y) and bow points +Z
  hullGeo.rotateX(-Math.PI / 2);
  geometries.push(hullGeo);
  const hullMesh = new THREE.Mesh(hullGeo, steelHullMat);
  hullMesh.position.y = 0.002;
  root.add(hullMesh);

  // 2. Submerged / waterline burgundy boot-top & bulbous bow nose
  const bootGeo = new THREE.ExtrudeGeometry(hullPlan, {
    depth: 0.008,
    bevelEnabled: false,
  });
  bootGeo.rotateX(-Math.PI / 2);
  bootGeo.scale(0.99, 1, 0.995);
  geometries.push(bootGeo);
  const bootMesh = new THREE.Mesh(bootGeo, bootTopMat);
  bootMesh.position.y = 0.0;
  root.add(bootMesh);

  const bulbGeo = new THREE.SphereGeometry(0.0075, 12, 10);
  bulbGeo.scale(0.85, 0.72, 1.9);
  geometries.push(bulbGeo);
  const bulbMesh = new THREE.Mesh(bulbGeo, bootTopMat);
  bulbMesh.position.set(0, 0.005, 0.12);
  root.add(bulbMesh);

  // 3. Main weather deck hatch apron
  const deckGeo = new THREE.BoxGeometry(0.044, 0.004, 0.165);
  geometries.push(deckGeo);
  const deckMesh = new THREE.Mesh(deckGeo, mainDeckMat);
  deckMesh.position.set(0, 0.027, -0.01);
  root.add(deckMesh);

  // 4. Forward forecastle breakwater shield & bow mast light
  const forecastleGeo = new THREE.BoxGeometry(0.036, 0.008, 0.018);
  geometries.push(forecastleGeo);
  const forecastleMesh = new THREE.Mesh(forecastleGeo, steelHullMat);
  forecastleMesh.position.set(0, 0.03, 0.082);
  root.add(forecastleMesh);

  const navPipGeo = new THREE.SphereGeometry(0.0024, 8, 8);
  geometries.push(navPipGeo);
  const bowLight = new THREE.Mesh(navPipGeo, mastLightMat);
  bowLight.position.set(0, 0.033, 0.105);
  root.add(bowLight);

  // 5. Aft Accommodation Bridge Superstructure (tiered commercial bridge + wings + lit windows)
  const bridgeGroup = new THREE.Group();
  bridgeGroup.position.set(0, 0.028, -0.072);

  const deckhouseLowerGeo = new THREE.BoxGeometry(0.04, 0.02, 0.024);
  geometries.push(deckhouseLowerGeo);
  const deckhouseLower = new THREE.Mesh(deckhouseLowerGeo, bridgeWhiteMat);
  deckhouseLower.position.y = 0.01;
  bridgeGroup.add(deckhouseLower);

  const deckhouseUpperGeo = new THREE.BoxGeometry(0.034, 0.015, 0.019);
  geometries.push(deckhouseUpperGeo);
  const deckhouseUpper = new THREE.Mesh(deckhouseUpperGeo, bridgeWhiteMat);
  deckhouseUpper.position.y = 0.027;
  bridgeGroup.add(deckhouseUpper);

  const bridgeWingsGeo = new THREE.BoxGeometry(0.056, 0.007, 0.012);
  geometries.push(bridgeWingsGeo);
  const bridgeWings = new THREE.Mesh(bridgeWingsGeo, bridgeWhiteMat);
  bridgeWings.position.set(0, 0.036, 0.003);
  bridgeGroup.add(bridgeWings);

  const wheelhouseGlassGeo = new THREE.BoxGeometry(0.046, 0.0042, 0.0132);
  geometries.push(wheelhouseGlassGeo);
  const wheelhouseGlass = new THREE.Mesh(wheelhouseGlassGeo, bridgeGlassMat);
  wheelhouseGlass.position.set(0, 0.0365, 0.0035);
  bridgeGroup.add(wheelhouseGlass);

  // Port & Starboard Wing Navigation Lamps
  const portLamp = new THREE.Mesh(navPipGeo, portLightMat);
  portLamp.position.set(-0.027, 0.04, 0.004);
  bridgeGroup.add(portLamp);

  const starboardLamp = new THREE.Mesh(navPipGeo, starboardLightMat);
  starboardLamp.position.set(0.027, 0.04, 0.004);
  bridgeGroup.add(starboardLamp);

  // Radar Mast + Top Navigation Beacon
  const mastGeo = new THREE.CylinderGeometry(0.0014, 0.0022, 0.022, 8);
  geometries.push(mastGeo);
  const mastMesh = new THREE.Mesh(mastGeo, bridgeWhiteMat);
  mastMesh.position.set(0, 0.05, 0);
  bridgeGroup.add(mastMesh);

  const radarBarGeo = new THREE.BoxGeometry(0.014, 0.002, 0.003);
  geometries.push(radarBarGeo);
  const radarBar = new THREE.Mesh(radarBarGeo, goldTrimMat);
  radarBar.position.set(0, 0.059, 0.001);
  bridgeGroup.add(radarBar);

  const mastBeaconGeo = new THREE.SphereGeometry(0.0028, 10, 10);
  geometries.push(mastBeaconGeo);
  const mastBeacon = new THREE.Mesh(mastBeaconGeo, mastLightMat);
  mastBeacon.position.set(0, 0.064, 0.001);
  bridgeGroup.add(mastBeacon);

  root.add(bridgeGroup);

  // 6. Signature Deep-Burgundy & Champagne-Gold Smokestack Funnel
  const funnelGeo = new THREE.CylinderGeometry(0.0075, 0.0095, 0.024, 12);
  geometries.push(funnelGeo);
  const funnelMesh = new THREE.Mesh(funnelGeo, funnelBurgundyMat);
  funnelMesh.position.set(0, 0.044, -0.09);
  funnelMesh.rotation.x = -0.14;
  root.add(funnelMesh);

  const funnelBandGeo = new THREE.CylinderGeometry(0.0078, 0.0082, 0.0055, 12);
  geometries.push(funnelBandGeo);
  const funnelBand = new THREE.Mesh(funnelBandGeo, goldTrimMat);
  funnelBand.position.set(0, 0.048, -0.0906);
  funnelBand.rotation.x = -0.14;
  root.add(funnelBand);

  // 7. Stacked Intermodal Container Bays (subtle maritime colors matching luxury aesthetic)
  const containerPalette = [0x8c2335, 0x264b6e, 0xd8c39b, 0x2d625a, 0x9f6434, 0x4b5c6b];
  const containerMaterials = containerPalette.map((hex) => {
    const m = new THREE.MeshStandardMaterial({
      color: hex,
      roughness: 0.62,
      metalness: 0.24,
    });
    hullMaterials.push(m);
    materials.push(m);
    return m;
  });

  const containerGeo = new THREE.BoxGeometry(0.0115, 0.0095, 0.026);
  geometries.push(containerGeo);

  const zBays = [-0.04, -0.01, 0.02, 0.05];
  const xLanes = [-0.013, 0, 0.013];
  let idx = 0;

  for (let bz = 0; bz < zBays.length; bz++) {
    for (let lx = 0; lx < xLanes.length; lx++) {
      const stackHeight = bz === 0 ? 2 : bz === 3 && lx !== 1 ? 2 : 3;
      for (let tier = 0; tier < stackHeight; tier++) {
        // Leave realistic staggered skyline profile
        if (tier === 2 && idx % 4 === 1) continue;
        const cMat = containerMaterials[(idx * 7 + bz * 3 + lx) % containerMaterials.length];
        const box = new THREE.Mesh(containerGeo, cMat);
        box.position.set(xLanes[lx], 0.034 + tier * 0.0098, zBays[bz]);
        root.add(box);
        idx++;
      }
    }
  }

  // 8. Soft Trailing Ocean Wake V-Ribbons behind stern
  const wakeGeo = new THREE.PlaneGeometry(0.026, 0.19);
  wakeGeo.rotateX(-Math.PI / 2);
  geometries.push(wakeGeo);

  const wakeLeftMat = new THREE.MeshBasicMaterial({
    color: 0xeaf4ff,
    transparent: true,
    opacity: 0.26,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const wakeRightMat = wakeLeftMat.clone();
  materials.push(wakeLeftMat, wakeRightMat);

  const wakeLeft = new THREE.Mesh(wakeGeo, wakeLeftMat);
  wakeLeft.position.set(-0.022, 0.003, -0.195);
  wakeLeft.rotation.y = 0.16;
  root.add(wakeLeft);

  const wakeRight = new THREE.Mesh(wakeGeo, wakeRightMat);
  wakeRight.position.set(0.022, 0.003, -0.195);
  wakeRight.rotation.y = -0.16;
  root.add(wakeRight);

  return {
    root,
    hullMaterials,
    wakeLeftMat,
    wakeRightMat,
    dispose: () => {
      for (const g of geometries) g.dispose();
      for (const m of materials) m.dispose();
    },
  };
}
