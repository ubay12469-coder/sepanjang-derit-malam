import * as THREE from 'three';

export function createSceneWorld(scene) {
  const worldGroup = new THREE.Group();
  scene.add(worldGroup);

  const ambientLight = new THREE.AmbientLight(0xffdfa8, 1.0);
  scene.add(ambientLight);

  const dirLight = new THREE.DirectionalLight(0xffe7bd, 1.15);
  dirLight.position.set(12, 22, 10);
  scene.add(dirLight);

  // Jalan utama + garis marka tengah
  const road = new THREE.Mesh(
    new THREE.BoxGeometry(7.2, 0.2, 105),
    new THREE.MeshLambertMaterial({ color: 0x262c38 })
  );
  road.position.set(0, -0.1, -25);
  worldGroup.add(road);

  const stripeMat = new THREE.MeshBasicMaterial({ color: 0xe2e8f0 });
  for (let z = 18; z >= -62; z -= 6) {
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.03, 2.4), stripeMat);
    stripe.position.set(0, 0.015, z);
    worldGroup.add(stripe);
  }

  const grass = new THREE.Mesh(
    new THREE.BoxGeometry(95, 0.2, 105),
    new THREE.MeshLambertMaterial({ color: 0x1a3322 })
  );
  grass.position.set(0, -0.22, -25);
  worldGroup.add(grass);

  // Bus mogok di pinggir jalan
  const busGroup = new THREE.Group();
  const busBody = new THREE.Mesh(
    new THREE.BoxGeometry(3.2, 3.0, 8.6),
    new THREE.MeshLambertMaterial({ color: 0x2563eb })
  );
  busBody.position.set(0, 1.5, 0);
  busGroup.add(busBody);

  const busStripe = new THREE.Mesh(
    new THREE.BoxGeometry(3.26, 0.45, 8.66),
    new THREE.MeshLambertMaterial({ color: 0xfbbf24 })
  );
  busStripe.position.set(0, 1.2, 0);
  busGroup.add(busStripe);

  const busGlass = new THREE.Mesh(
    new THREE.BoxGeometry(2.9, 1.0, 0.15),
    new THREE.MeshLambertMaterial({ color: 0xbae6fd })
  );
  busGlass.position.set(0, 2.1, -4.32);
  busGroup.add(busGlass);

  const headLightL = new THREE.Mesh(
    new THREE.BoxGeometry(0.45, 0.28, 0.1),
    new THREE.MeshBasicMaterial({ color: 0xfef08a })
  );
  headLightL.position.set(-1.05, 0.85, -4.32);
  const headLightR = headLightL.clone();
  headLightR.position.x = 1.05;
  busGroup.add(headLightL, headLightR);

  busGroup.position.set(-1.4, 0, 16);
  worldGroup.add(busGroup);

  // Warung terang di sisi kanan jalan
  const warungGroup = new THREE.Group();
  const warungFloor = new THREE.Mesh(
    new THREE.BoxGeometry(6.0, 0.25, 5.0),
    new THREE.MeshLambertMaterial({ color: 0x475569 })
  );
  warungFloor.position.set(0, 0.125, 0);
  warungGroup.add(warungFloor);

  const warungWall = new THREE.Mesh(
    new THREE.BoxGeometry(5.2, 2.9, 4.2),
    new THREE.MeshLambertMaterial({ color: 0x92400e })
  );
  warungWall.position.set(0, 1.55, 0.3);
  warungGroup.add(warungWall);

  const warungRoof = new THREE.Mesh(
    new THREE.ConeGeometry(4.5, 1.6, 4),
    new THREE.MeshLambertMaterial({ color: 0x991b1b })
  );
  warungRoof.rotation.y = Math.PI / 4;
  warungRoof.position.set(0, 3.85, 0);
  warungGroup.add(warungRoof);

  const warmLamp = new THREE.PointLight(0xffb74d, 4.2, 18);
  warmLamp.position.set(-1.6, 2.8, 2.2);
  warungGroup.add(warmLamp);

  const snackTray = new THREE.Mesh(
    new THREE.CylinderGeometry(0.7, 0.8, 0.28, 12),
    new THREE.MeshLambertMaterial({ color: 0xf59e0b })
  );
  snackTray.position.set(-1.6, 1.05, 1.8);
  warungGroup.add(snackTray);

  warungGroup.position.set(7.2, 0, 4);
  worldGroup.add(warungGroup);

  // Tiang lampu jalan & pohon low-poly
  const streetLights = [];
  const poleMat = new THREE.MeshLambertMaterial({ color: 0x475569 });
  const bulbMat = new THREE.MeshBasicMaterial({ color: 0xffd166 });
  const trunkMat = new THREE.MeshLambertMaterial({ color: 0x5c4033 });
  const leafMat = new THREE.MeshLambertMaterial({ color: 0x1e4620 });

  for (let z = 10; z >= -65; z -= 14) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 4.8, 6), poleMat);
    pole.position.set(-4.3, 2.4, z);
    worldGroup.add(pole);

    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 8), bulbMat);
    bulb.position.set(-3.9, 4.7, z);
    worldGroup.add(bulb);

    const ptLight = new THREE.PointLight(0xffc86b, 1.6, 14);
    ptLight.position.set(-3.9, 4.4, z);
    worldGroup.add(ptLight);
    streetLights.push(ptLight);

    const treeTrunk = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.4, 2.2, 6), trunkMat);
    treeTrunk.position.set(-7.5, 1.1, z - 4);
    worldGroup.add(treeTrunk);

    const treeCrown = new THREE.Mesh(new THREE.ConeGeometry(1.8, 3.6, 6), leafMat);
    treeCrown.position.set(-7.5, 3.6, z - 4);
    worldGroup.add(treeCrown);
  }

  // Penanda jalan keluar
  const exitMarker = new THREE.Mesh(
    new THREE.BoxGeometry(5.5, 0.25, 2.0),
    new THREE.MeshBasicMaterial({ color: 0x22c55e })
  );
  exitMarker.position.set(0, 0.125, -62);
  worldGroup.add(exitMarker);

  // Siluet pengintai saat pagi hari cerah
  const stalkerSilhouette = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.45, 2.0, 8),
    new THREE.MeshBasicMaterial({ color: 0x090d16 })
  );
  stalkerSilhouette.position.set(-8.5, 1.0, -56);
  stalkerSilhouette.visible = false;
  worldGroup.add(stalkerSilhouette);

  // Hantu 1
  const ghost1Group = new THREE.Group();
  const g1Body = new THREE.Mesh(
    new THREE.ConeGeometry(0.75, 2.2, 8),
    new THREE.MeshLambertMaterial({ color: 0xe2e8f0, transparent: true, opacity: 0.92 })
  );
  g1Body.position.set(0, 1.2, 0);
  const g1Head = new THREE.Mesh(
    new THREE.SphereGeometry(0.45, 8, 8),
    new THREE.MeshLambertMaterial({ color: 0xf8fafc })
  );
  g1Head.position.set(0, 2.55, 0);
  ghost1Group.add(g1Body, g1Head);
  ghost1Group.visible = false;
  worldGroup.add(ghost1Group);

  // Genderuwo
  const genderuwoGroup = new THREE.Group();
  const genBody = new THREE.Mesh(
    new THREE.BoxGeometry(1.75, 2.75, 1.15),
    new THREE.MeshLambertMaterial({ color: 0x18181b })
  );
  genBody.position.set(0, 1.45, 0);
  const genHead = new THREE.Mesh(
    new THREE.BoxGeometry(1.05, 1.05, 1.05),
    new THREE.MeshLambertMaterial({ color: 0x27272a })
  );
  genHead.position.set(0, 3.25, 0);
  const genEyeL = new THREE.Mesh(
    new THREE.SphereGeometry(0.12, 6, 6),
    new THREE.MeshBasicMaterial({ color: 0xef4444 })
  );
  genEyeL.position.set(-0.22, 3.3, 0.54);
  const genEyeR = genEyeL.clone();
  genEyeR.position.x = 0.22;
  genderuwoGroup.add(genBody, genHead, genEyeL, genEyeR);
  genderuwoGroup.position.set(0, 0, -34);
  genderuwoGroup.visible = false;
  worldGroup.add(genderuwoGroup);

  // Rekan mabar
  const partnerMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.35, 0.35, 1.6, 8),
    new THREE.MeshLambertMaterial({ color: 0x38bdf8 })
  );
  partnerMesh.position.set(1.2, 0.8, 12);
  partnerMesh.visible = false;
  worldGroup.add(partnerMesh);

  function setFoggyNightMode() {
    scene.background = new THREE.Color(0x0b0f17);
    scene.fog = new THREE.FogExp2(0x131924, 0.085);
    ambientLight.color.setHex(0x334155);
    ambientLight.intensity = 0.45;
    dirLight.intensity = 0.15;
    busGroup.visible = false;
    warmLamp.intensity = 0.35;
    streetLights.forEach((l) => {
      l.intensity = 1.9;
    });
  }

  function setBrightMorningMode() {
    scene.background = new THREE.Color(0x93c5fd);
    scene.fog = new THREE.FogExp2(0xdbeafe, 0.012);
    ambientLight.color.setHex(0xfffbeb);
    ambientLight.intensity = 1.3;
    dirLight.color.setHex(0xfef08a);
    dirLight.intensity = 1.45;
    streetLights.forEach((l) => {
      l.intensity = 0.2;
    });
    ghost1Group.visible = false;
    genderuwoGroup.visible = false;
    stalkerSilhouette.visible = true;
  }

  return {
    snackTray,
    exitMarker,
    ghost1Group,
    genderuwoGroup,
    partnerMesh,
    setFoggyNightMode,
    setBrightMorningMode,
  };
}
