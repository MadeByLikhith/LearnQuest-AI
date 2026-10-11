import * as THREE from 'three';

export interface TrackData {
  curve: THREE.CatmullRomCurve3;
  roadMesh: THREE.Mesh;
  curbsGroup: THREE.Group;
  barriersGroup: THREE.Group;
  environmentGroup: THREE.Group;
  checkpointMeshes: CheckpointMeshObject[];
  finishLineMesh: THREE.Group;
  trackLength: number;
}

export interface CheckpointMeshObject {
  index: number;
  progress: number;
  root: THREE.Group;
  gateBeam: THREE.Mesh;
  lightBulbs: THREE.MeshStandardMaterial[];
  archMesh: THREE.Mesh;
  open: () => void;
  close: () => void;
}

export const TOTAL_CHECKPOINTS = 15;

export function getCheckpointSplineProgress(index: number, total: number = TOTAL_CHECKPOINTS): number {
  return 0.05 + (index / (total - 1)) * 0.89;
}

// 1. IRREGULAR CLOSED GRAND PRIX RACING CIRCUIT CONTROL POINTS
// Faithfully matches the exact irregular closed track shape from Reference Image B
export const CIRCUIT_SPLINE_POINTS = [
  // A. Long Main Straightaway (West side running South to North)
  new THREE.Vector3(-300, 0, -420),   // Start/Finish straight begin
  new THREE.Vector3(-300, 0, -180),   // Main straight mid (gantries & grandstands)
  new THREE.Vector3(-300, 0, 80),     // Main straight high speed
  new THREE.Vector3(-300, 1, 340),    // Main straight braking zone
  
  // B. Turn 1 & 2: Sweeping Right Turn into Top Section
  new THREE.Vector3(-260, 2, 480),    // Turn 1 entry
  new THREE.Vector3(-140, 4, 560),    // Turn 1 apex
  new THREE.Vector3(20, 5, 580),      // Top straight sweeper
  new THREE.Vector3(200, 6, 560),     // Top sweeper mid
  new THREE.Vector3(340, 5, 500),     // Turn 2 entry (Top-Right)
  
  // C. Technical S-Chicane & City Corridor (East side)
  new THREE.Vector3(420, 4, 380),     // Descending right bend
  new THREE.Vector3(360, 2, 260),     // Inward chicane left
  new THREE.Vector3(440, 1, 140),     // Outward chicane right
  new THREE.Vector3(450, 0, -20),     // Southbound straight
  new THREE.Vector3(380, 0, -160),    // Technical inner hairpin entry
  new THREE.Vector3(260, 1, -220),    // Hairpin apex
  new THREE.Vector3(320, 2, -320),    // Hairpin exit
  
  // D. Southern Sweeper Bends rejoining Main Straight
  new THREE.Vector3(280, 3, -420),    // Southern sweeper
  new THREE.Vector3(120, 2, -480),    // South curve apex
  new THREE.Vector3(-80, 1, -490),    // Link to main straight entry
  new THREE.Vector3(-220, 0, -470),   // Final turn into main straight
];

// Generates procedural dark charcoal racing asphalt texture
function createRacingAsphaltTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;

  // Dark charcoal/black asphalt base
  ctx.fillStyle = '#1c1f24';
  ctx.fillRect(0, 0, 1024, 1024);

  // Aggregate grain & fine gravel speckle
  for (let i = 0; i < 22000; i++) {
    const shade = Math.random() > 0.5 ? '#131518' : '#262930';
    ctx.fillStyle = shade;
    ctx.fillRect(Math.random() * 1024, Math.random() * 1024, 2, 2);
  }

  // Dark rubber racing groove lines (where bike tyres grip the asphalt)
  ctx.fillStyle = 'rgba(10, 12, 16, 0.45)';
  ctx.fillRect(210, 0, 150, 1024);
  ctx.fillRect(664, 0, 150, 1024);

  // Solid White Outer Road Boundary Lines
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(24, 0, 16, 1024);
  ctx.fillRect(984, 0, 16, 1024);

  // Crisp Dashed Centerline
  ctx.fillStyle = '#ffffff';
  for (let y = 0; y < 1024; y += 128) {
    ctx.fillRect(504, y + 16, 16, 96);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(1, 60);
  texture.anisotropy = 8;
  return texture;
}

// Procedural Yellow Chevron Arrow texture for curve safety boards (matching Reference)
function createChevronTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#18181b';
  ctx.fillRect(0, 0, 512, 128);

  ctx.fillStyle = '#facc15';
  for (let x = 0; x < 512; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x + 10, 16);
    ctx.lineTo(x + 44, 64);
    ctx.lineTo(x + 10, 112);
    ctx.lineTo(x + 28, 112);
    ctx.lineTo(x + 62, 64);
    ctx.lineTo(x + 28, 16);
    ctx.closePath();
    ctx.fill();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  return texture;
}

// Procedural Sponsor Banner texture (matching "BOLE HUAN BOLE" from Reference Image B)
function createSponsorBannerTexture(text: string, bgColor = '#09090b', textColor = '#f8fafc'): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, 1024, 128);

  // Red accent edge
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(0, 0, 1024, 12);
  ctx.fillRect(0, 116, 1024, 12);

  ctx.fillStyle = textColor;
  ctx.font = '900 48px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 512, 64);

  const texture = new THREE.CanvasTexture(canvas);
  return texture;
}

// Mathematical projection of 3D Spline onto 2D SVG Box (0-100) for Minimap
export function getCircuitSvgData(curve: THREE.CatmullRomCurve3) {
  const samples: THREE.Vector3[] = [];
  let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
  const SAMPLE_COUNT = 80;

  for (let i = 0; i < SAMPLE_COUNT; i++) {
    const p = curve.getPointAt(i / SAMPLE_COUNT);
    samples.push(p);
    if (p.x < minX) minX = p.x;
    if (p.x > maxX) maxX = p.x;
    if (p.z < minZ) minZ = p.z;
    if (p.z > maxZ) maxZ = p.z;
  }

  const padding = 10;
  const mapWidth = 80;
  const mapHeight = 80;

  const projectPoint = (p: { x: number; z: number }) => {
    const sx = padding + ((p.x - minX) / (maxX - minX)) * mapWidth;
    // Invert Z so North (+Z) is at top of map (lower Y in SVG)
    const sy = padding + (1 - (p.z - minZ) / (maxZ - minZ)) * mapHeight;
    return { x: sx, y: sy };
  };

  const svgCoords = samples.map(projectPoint);
  const pathD = 'M ' + svgCoords.map(c => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' L ') + ' Z';

  return {
    pathD,
    projectProgress: (t: number) => {
      const p = curve.getPointAt(t % 1.0);
      return projectPoint(p);
    }
  };
}

export function generateRacingTrack(): TrackData {
  // 1. Create Irregular Closed Loop Curve
  const curve = new THREE.CatmullRomCurve3(CIRCUIT_SPLINE_POINTS, true, 'centripetal');
  const trackLength = curve.getLength();

  // 2. PROCEDURAL ROAD RIBBON MESH
  const ROAD_WIDTH = 17.5;
  const SEGMENTS = 750;
  const roadGeom = new THREE.BufferGeometry();
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const tangents: THREE.Vector3[] = [];
  const binormals: THREE.Vector3[] = []; // Points to the RIGHT of the track (tangent x up)

  for (let i = 0; i <= SEGMENTS; i++) {
    const t = i / SEGMENTS;
    const center = curve.getPointAt(t);
    const tangent = curve.getTangentAt(t).normalize();
    const up = new THREE.Vector3(0, 1, 0);
    const trackRight = new THREE.Vector3().crossVectors(tangent, up).normalize();

    tangents.push(tangent);
    binormals.push(trackRight);

    // Left edge (-trackRight), Right edge (+trackRight)
    const leftPoint = center.clone().add(trackRight.clone().multiplyScalar(-ROAD_WIDTH / 2));
    const rightPoint = center.clone().add(trackRight.clone().multiplyScalar(ROAD_WIDTH / 2));

    positions.push(leftPoint.x, leftPoint.y + 0.05, leftPoint.z);
    positions.push(rightPoint.x, rightPoint.y + 0.05, rightPoint.z);

    const v = t * 60;
    uvs.push(0, v);
    uvs.push(1, v);

    if (i < SEGMENTS) {
      const idx = i * 2;
      indices.push(idx, idx + 1, idx + 2);
      indices.push(idx + 1, idx + 3, idx + 2);
    }
  }

  roadGeom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  roadGeom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  roadGeom.setIndex(indices);
  roadGeom.computeVertexNormals();

  const roadTex = createRacingAsphaltTexture();
  const roadMat = new THREE.MeshStandardMaterial({
    map: roadTex,
    roughness: 0.85,
    metalness: 0.1,
  });

  const roadMesh = new THREE.Mesh(roadGeom, roadMat);
  roadMesh.name = 'racing_track_road';
  roadMesh.receiveShadow = true;

  // 3. CURBS AND SAFETY BARRIERS
  const curbsGroup = new THREE.Group();
  curbsGroup.name = 'track_curbs';

  const barriersGroup = new THREE.Group();
  barriersGroup.name = 'track_barriers';

  const curbGeom = new THREE.BoxGeometry(0.95, 0.16, 3.4);
  const redMat = new THREE.MeshStandardMaterial({ color: 0xd92d20, roughness: 0.4 });
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 });

  const chevronTex = createChevronTexture();
  const chevronMat = new THREE.MeshBasicMaterial({ map: chevronTex });
  const chevronGeom = new THREE.PlaneGeometry(6.0, 1.2);

  // Sponsor Board Texture ("BOLE HUAN BOLE" as in Reference Image B)
  const sponsorTex = createSponsorBannerTexture('BOLE  HUAN  BOLE  HUAN  BOLE  •  LEARNQUEST GP');
  const sponsorMat = new THREE.MeshBasicMaterial({ map: sponsorTex });
  const sponsorBoardGeom = new THREE.BoxGeometry(0.2, 1.15, 7.5);

  const armcoRailGeom = new THREE.BoxGeometry(0.12, 0.5, 6.0);
  const armcoRailMat = new THREE.MeshStandardMaterial({ color: 0xd1d5db, metalness: 0.85, roughness: 0.25 });
  const postGeom = new THREE.CylinderGeometry(0.08, 0.08, 1.3, 8);
  const postMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.8 });

  for (let i = 0; i < SEGMENTS; i += 3) {
    const t = i / SEGMENTS;
    const center = curve.getPointAt(t);
    const tangent = tangents[i];
    const trackRight = binormals[i];
    const angle = Math.atan2(tangent.x, tangent.z);

    const isEven = Math.floor(i / 3) % 2 === 0;
    const curbPrimary = isEven ? redMat : whiteMat;
    const curbSecondary = isEven ? whiteMat : redMat;

    // Left Curb (-trackRight)
    const leftPos = center.clone().add(trackRight.clone().multiplyScalar(-ROAD_WIDTH / 2 - 0.48));
    const leftCurb = new THREE.Mesh(curbGeom, curbPrimary);
    leftCurb.position.set(leftPos.x, leftPos.y + 0.08, leftPos.z);
    leftCurb.rotation.y = angle;
    curbsGroup.add(leftCurb);

    // Right Curb (+trackRight)
    const rightPos = center.clone().add(trackRight.clone().multiplyScalar(ROAD_WIDTH / 2 + 0.48));
    const rightCurb = new THREE.Mesh(curbGeom, curbSecondary);
    rightCurb.position.set(rightPos.x, rightPos.y + 0.08, rightPos.z);
    rightCurb.rotation.y = angle;
    curbsGroup.add(rightCurb);

    // Trackside Safety Guardrails & Continuous Sponsor Boards
    if (i % 6 === 0) {
      // Left Armco Guardrail
      const leftRailPos = center.clone().add(trackRight.clone().multiplyScalar(-ROAD_WIDTH / 2 - 1.6));
      const leftRail = new THREE.Mesh(armcoRailGeom, armcoRailMat);
      leftRail.position.set(leftRailPos.x, leftRailPos.y + 0.55, leftRailPos.z);
      leftRail.rotation.y = angle;
      const leftPost = new THREE.Mesh(postGeom, postMat);
      leftPost.position.set(leftRailPos.x, leftRailPos.y + 0.55, leftRailPos.z);
      barriersGroup.add(leftRail, leftPost);

      // Continuous Sponsor Hoardings on Left of Main Straight (Reference Image B)
      if (t < 0.22) {
        const board = new THREE.Mesh(sponsorBoardGeom, sponsorMat);
        board.position.set(leftRailPos.x, leftRailPos.y + 0.65, leftRailPos.z);
        board.rotation.y = angle;
        barriersGroup.add(board);
      }

      // Yellow Chevron Boards on Turn 1 & Turn 2 outside perimeter
      if (t > 0.22 && t < 0.45) {
        const chevPos = center.clone().add(trackRight.clone().multiplyScalar(-ROAD_WIDTH / 2 - 1.8));
        const chevMesh = new THREE.Mesh(chevronGeom, chevronMat);
        chevMesh.position.set(chevPos.x, chevPos.y + 1.2, chevPos.z);
        chevMesh.rotation.y = angle + Math.PI / 2;
        barriersGroup.add(chevMesh);
      }

      // Right Armco Guardrail
      const rightRailPos = center.clone().add(trackRight.clone().multiplyScalar(ROAD_WIDTH / 2 + 1.6));
      const rightRail = new THREE.Mesh(armcoRailGeom, armcoRailMat);
      rightRail.position.set(rightRailPos.x, rightRailPos.y + 0.55, rightRailPos.z);
      rightRail.rotation.y = angle;
      const rightPost = new THREE.Mesh(postGeom, postMat);
      rightPost.position.set(rightRailPos.x, rightRailPos.y + 0.55, rightRailPos.z);
      barriersGroup.add(rightRail, rightPost);
    }
  }

  // 4. ENVIRONMENT SCENERY (Matching Reference Image B)
  const environmentGroup = new THREE.Group();
  environmentGroup.name = 'track_scenery';

  // Grass terrain ground plane
  const grassGeom = new THREE.PlaneGeometry(3200, 3200);
  grassGeom.rotateX(-Math.PI / 2);
  const grassMat = new THREE.MeshStandardMaterial({ color: 0x2e5a27, roughness: 0.95 });
  const ground = new THREE.Mesh(grassGeom, grassMat);
  ground.position.y = -0.15;
  ground.receiveShadow = true;
  environmentGroup.add(ground);

  // A. ROLLING GREEN HILLS & PANORAMIC MOUNTAINS (Strictly offset > 50m outside track clearance)
  // Left of Main Straight: Lush green hillside sloping behind sponsor hoardings (Reference Image B)
  const hillGeom = new THREE.SphereGeometry(150, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.5);
  const hillMat = new THREE.MeshStandardMaterial({ color: 0x3b6e32, roughness: 0.9 });

  const westRidgeHill1 = new THREE.Mesh(hillGeom, hillMat);
  westRidgeHill1.position.set(-510, -15, -70);
  westRidgeHill1.scale.set(1.0, 0.45, 2.2); // Rises gracefully 38m west of sponsor hoardings
  environmentGroup.add(westRidgeHill1);

  const westRidgeHill2 = new THREE.Mesh(
    new THREE.SphereGeometry(130, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.5),
    hillMat
  );
  westRidgeHill2.position.set(-490, -15, 260);
  westRidgeHill2.scale.set(1.0, 0.42, 1.4);
  environmentGroup.add(westRidgeHill2);

  // Distant Mountain Ranges on Northern, Eastern, and Southern Horizons
  const mountainMat = new THREE.MeshStandardMaterial({ color: 0x2d5a27, roughness: 0.95 });

  const northMountainRange = new THREE.Mesh(
    new THREE.SphereGeometry(220, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.5),
    mountainMat
  );
  northMountainRange.position.set(20, -20, 880);
  northMountainRange.scale.set(1.4, 0.65, 0.7); // Majestic mountain backdrop north of Turn 1
  environmentGroup.add(northMountainRange);

  const farEastMountains = new THREE.Mesh(
    new THREE.SphereGeometry(210, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.5),
    mountainMat
  );
  farEastMountains.position.set(750, -20, 80);
  farEastMountains.scale.set(1.0, 0.5, 1.5);
  environmentGroup.add(farEastMountains);

  const southMountains = new THREE.Mesh(
    new THREE.SphereGeometry(240, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.5),
    mountainMat
  );
  southMountains.position.set(0, -20, -820);
  southMountains.scale.set(1.2, 0.5, 0.65);
  environmentGroup.add(southMountains);

  // B. STADIUM GRANDSTANDS ON RIGHT OF MAIN STRAIGHT (Reference Image B)
  const standGeom = new THREE.BoxGeometry(55, 15, 22);
  const standMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.8 });
  const seatTiersGeom = new THREE.BoxGeometry(54, 12, 18);
  const crowdMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.9 });
  const roofGeom = new THREE.BoxGeometry(60, 1.8, 28);
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.7, roughness: 0.3 });

  for (let s = 0; s < 5; s++) {
    const stand = new THREE.Group();
    const base = new THREE.Mesh(standGeom, standMat);
    const crowd = new THREE.Mesh(seatTiersGeom, crowdMat);
    crowd.position.set(0, 2, -2);
    const roof = new THREE.Mesh(roofGeom, roofMat);
    roof.position.set(0, 15, 4);
    roof.rotation.x = -0.18;
    stand.add(base, crowd, roof);
    stand.position.set(-240, 7.5, -280 + s * 75);
    stand.rotation.y = -Math.PI / 2;
    environmentGroup.add(stand);
  }

  // C. OVERHEAD TRUSS GANTRIES ("REDANG CIRCUIT" as seen in Reference Image B)
  const gantryPillarGeom = new THREE.BoxGeometry(1.4, 10, 1.4);
  const gantryPillarMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.85 });
  const gantryTrussGeom = new THREE.BoxGeometry(ROAD_WIDTH + 6, 2.0, 2.0);
  const gantryTrussMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.7 });

  const redangTex = createSponsorBannerTexture('REDANG  GRAND  PRIX  CIRCUIT', '#0f172a', '#facc15');
  const redangMat = new THREE.MeshBasicMaterial({ map: redangTex, side: THREE.DoubleSide });

  // Place 2 overhead gantries on the main straight (t=0.08 and t=0.15)
  [0.08, 0.16].forEach((gProgress) => {
    const gantry = new THREE.Group();
    const gPt = curve.getPointAt(gProgress);
    const gTan = curve.getTangentAt(gProgress).normalize();
    const gAng = Math.atan2(gTan.x, gTan.z);

    const lPil = new THREE.Mesh(gantryPillarGeom, gantryPillarMat);
    lPil.position.set(-ROAD_WIDTH / 2 - 1.8, 5, 0);
    const rPil = new THREE.Mesh(gantryPillarGeom, gantryPillarMat);
    rPil.position.set(ROAD_WIDTH / 2 + 1.8, 5, 0);
    const topTruss = new THREE.Mesh(gantryTrussGeom, gantryTrussMat);
    topTruss.position.set(0, 10, 0);

    const bannerGeom = new THREE.PlaneGeometry(ROAD_WIDTH, 2.4);
    const banner = new THREE.Mesh(bannerGeom, redangMat);
    banner.position.set(0, 8.8, 0);

    gantry.add(lPil, rPil, topTruss, banner);
    gantry.position.copy(gPt);
    gantry.rotation.y = gAng;
    environmentGroup.add(gantry);
  });

  // D. CITY BUILDINGS ON EAST SIDE (Safely offset with 50m+ track setback)
  const towerMat1 = new THREE.MeshStandardMaterial({ color: 0x1e3a8a, metalness: 0.85, roughness: 0.15 });
  const towerMat2 = new THREE.MeshStandardMaterial({ color: 0x0f766e, metalness: 0.8, roughness: 0.2 });
  const towerMat3 = new THREE.MeshStandardMaterial({ color: 0x0369a1, metalness: 0.9, roughness: 0.1 });

  const roundTowerGeom = new THREE.CylinderGeometry(20, 20, 100, 24);
  const roundTower = new THREE.Mesh(roundTowerGeom, towerMat3);
  roundTower.position.set(550, 50, 80); // Setback 96m from track centerline
  environmentGroup.add(roundTower);

  for (let b = 0; b < 12; b++) {
    const height = 65 + Math.random() * 80;
    const bGeom = new THREE.BoxGeometry(26 + Math.random() * 14, height, 24 + Math.random() * 14);
    const mat = b % 3 === 0 ? towerMat1 : b % 3 === 1 ? towerMat2 : towerMat3;
    const tower = new THREE.Mesh(bGeom, mat);
    tower.position.set(500 + (b % 4) * 40, height / 2, -60 - Math.floor(b / 4) * 50);
    environmentGroup.add(tower);
  }

  // E. PINE AND SHADE TREES ALONG CIRCUIT (Guaranteed road clearance)
  const trunkGeom = new THREE.CylinderGeometry(0.4, 0.6, 4.0, 8);
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.9 });
  const foliageGeom = new THREE.ConeGeometry(3.6, 8, 8);
  const foliageMat = new THREE.MeshStandardMaterial({ color: 0x14532d, roughness: 0.8 });

  // Function to test if a 3D position is clear of the entire track spline
  const isPosClear = (testPos: THREE.Vector3, minDist: number): boolean => {
    for (let s = 0; s < 60; s++) {
      const sp = curve.getPointAt(s / 60);
      if (Math.hypot(testPos.x - sp.x, testPos.z - sp.z) < minDist) return false;
    }
    return true;
  };

  let treesPlaced = 0;
  for (let tr = 0; tr < 150 && treesPlaced < 70; tr++) {
    const randT = Math.random();
    const p = curve.getPointAt(randT);
    const tRight = curve.getTangentAt(randT).cross(new THREE.Vector3(0, 1, 0)).normalize();
    const side = Math.random() > 0.5 ? 1 : -1;
    const offset = side * (ROAD_WIDTH / 2 + 7.5 + Math.random() * 32);
    const treePos = new THREE.Vector3(p.x + tRight.x * offset, p.y, p.z + tRight.z * offset);

    // Only place tree if guaranteed outside road boundary
    if (isPosClear(treePos, ROAD_WIDTH / 2 + 5.0)) {
      const tree = new THREE.Group();
      const trunk = new THREE.Mesh(trunkGeom, trunkMat);
      trunk.position.y = 2.0;
      const foliage = new THREE.Mesh(foliageGeom, foliageMat);
      foliage.position.y = 7.0;
      tree.add(trunk, foliage);
      tree.position.copy(treePos);
      tree.scale.setScalar(0.85 + Math.random() * 0.5);
      environmentGroup.add(tree);
      treesPlaced++;
    }
  }

  // 5. START / FINISH LINE CHECKERED GANTRY (At begin of main straight)
  const finishLineMesh = new THREE.Group();
  finishLineMesh.name = 'finish_line_gantry';

  const finishCanvas = document.createElement('canvas');
  finishCanvas.width = 512;
  finishCanvas.height = 128;
  const fCtx = finishCanvas.getContext('2d')!;
  fCtx.fillStyle = '#0f172a';
  fCtx.fillRect(0, 0, 512, 128);

  const sq = 32;
  for (let x = 0; x < 512; x += sq) {
    for (let y = 0; y < 128; y += sq) {
      if ((x / sq + y / sq) % 2 === 0) {
        fCtx.fillStyle = '#ffffff';
        fCtx.fillRect(x, y, sq, sq);
      }
    }
  }
  fCtx.fillStyle = '#10b981';
  fCtx.fillRect(80, 24, 352, 80);
  fCtx.fillStyle = '#ffffff';
  fCtx.font = 'bold 44px sans-serif';
  fCtx.textAlign = 'center';
  fCtx.textBaseline = 'middle';
  fCtx.fillText('START / FINISH', 256, 64);

  const finishTex = new THREE.CanvasTexture(finishCanvas);
  const finishBannerGeom = new THREE.PlaneGeometry(ROAD_WIDTH - 1, 2.8);
  const finishBannerMat = new THREE.MeshBasicMaterial({ map: finishTex, side: THREE.DoubleSide });

  const fLPillar = new THREE.Mesh(gantryPillarGeom, gantryPillarMat);
  fLPillar.position.set(-ROAD_WIDTH / 2 - 1.8, 5, 0);
  const fRPillar = new THREE.Mesh(gantryPillarGeom, gantryPillarMat);
  fRPillar.position.set(ROAD_WIDTH / 2 + 1.8, 5, 0);
  const fTop = new THREE.Mesh(gantryTrussGeom, gantryTrussMat);
  fTop.position.set(0, 10, 0);
  const fBanner = new THREE.Mesh(finishBannerGeom, finishBannerMat);
  fBanner.position.set(0, 8.6, 0);

  finishLineMesh.add(fLPillar, fRPillar, fTop, fBanner);
  const finishPoint = curve.getPointAt(0.995);
  const finishTangent = curve.getTangentAt(0.995).normalize();
  finishLineMesh.position.copy(finishPoint);
  finishLineMesh.rotation.y = Math.atan2(finishTangent.x, finishTangent.z);
  environmentGroup.add(finishLineMesh);

  // 6. 15 CHECKPOINT BARRIER STRUCTURES
  const checkpointMeshes: CheckpointMeshObject[] = [];

  for (let k = 0; k < TOTAL_CHECKPOINTS; k++) {
    const progress = getCheckpointSplineProgress(k, TOTAL_CHECKPOINTS);
    const chkCenter = curve.getPointAt(progress);
    const chkTangent = curve.getTangentAt(progress).normalize();
    const chkAngle = Math.atan2(chkTangent.x, chkTangent.z);

    const gateGroup = new THREE.Group();
    gateGroup.position.copy(chkCenter);
    gateGroup.rotation.y = chkAngle;

    // Archway Structure
    const archPillarGeom = new THREE.BoxGeometry(1.2, 8.5, 1.2);
    const archPillarMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      metalness: 0.85,
      roughness: 0.25,
    });
    const archTopGeom = new THREE.BoxGeometry(ROAD_WIDTH + 2.5, 1.8, 1.8);
    const archTopMat = new THREE.MeshStandardMaterial({
      color: 0x0284c7,
      emissive: 0x0369a1,
      emissiveIntensity: 0.5,
      metalness: 0.7,
    });

    const lPillar = new THREE.Mesh(archPillarGeom, archPillarMat);
    lPillar.position.set(-ROAD_WIDTH / 2 - 1.0, 4.25, 0);
    const rPillar = new THREE.Mesh(archPillarGeom, archPillarMat);
    rPillar.position.set(ROAD_WIDTH / 2 + 1.0, 4.25, 0);
    const tArch = new THREE.Mesh(archTopGeom, archTopMat);
    tArch.position.set(0, 8.5, 0);

    // Barrier Beam across road (glowing red laser when locked, lifts up with green glow when open)
    const beamGeom = new THREE.BoxGeometry(ROAD_WIDTH - 0.6, 0.4, 0.4);
    const beamMat = new THREE.MeshStandardMaterial({
      color: 0xef4444,
      emissive: 0xff0000,
      emissiveIntensity: 1.4,
      roughness: 0.1,
    });
    const gateBeam = new THREE.Mesh(beamGeom, beamMat);
    gateBeam.position.set(0, 1.4, 0);

    // Warning Light Bulbs on Arch
    const bulbGeom = new THREE.SphereGeometry(0.35, 16, 16);
    const bulbMatLeft = new THREE.MeshStandardMaterial({
      color: 0xef4444,
      emissive: 0xff0000,
      emissiveIntensity: 1.2,
    });
    const bulbMatRight = new THREE.MeshStandardMaterial({
      color: 0xef4444,
      emissive: 0xff0000,
      emissiveIntensity: 1.2,
    });

    const bLeft = new THREE.Mesh(bulbGeom, bulbMatLeft);
    bLeft.position.set(-4.5, 7.6, 1.0);
    const bRight = new THREE.Mesh(bulbGeom, bulbMatRight);
    bRight.position.set(4.5, 7.6, 1.0);

    // Checkpoint Sign Canvas (e.g. "CHECKPOINT 4 / 15")
    const signCanvas = document.createElement('canvas');
    signCanvas.width = 512;
    signCanvas.height = 128;
    const sCtx = signCanvas.getContext('2d')!;
    sCtx.fillStyle = '#0f172a';
    sCtx.fillRect(0, 0, 512, 128);
    sCtx.fillStyle = '#0284c7';
    sCtx.fillRect(6, 6, 500, 116);
    sCtx.fillStyle = '#ffffff';
    sCtx.font = '900 38px sans-serif';
    sCtx.textAlign = 'center';
    sCtx.textBaseline = 'middle';
    sCtx.fillText(`CHECKPOINT ${k + 1} OF 15`, 256, 64);

    const signTex = new THREE.CanvasTexture(signCanvas);
    const signGeom = new THREE.PlaneGeometry(9, 2.2);
    const signMat = new THREE.MeshBasicMaterial({ map: signTex, side: THREE.DoubleSide });
    const sign = new THREE.Mesh(signGeom, signMat);
    sign.position.set(0, 7.2, 1.0);

    gateGroup.add(lPillar, rPillar, tArch, gateBeam, bLeft, bRight, sign);
    environmentGroup.add(gateGroup);

    const chkObj: CheckpointMeshObject = {
      index: k,
      progress,
      root: gateGroup,
      gateBeam,
      lightBulbs: [bulbMatLeft, bulbMatRight],
      archMesh: tArch,
      open: () => {
        gateBeam.position.y = 7.0;
        (gateBeam.material as THREE.MeshStandardMaterial).color.setHex(0x10b981);
        (gateBeam.material as THREE.MeshStandardMaterial).emissive.setHex(0x10b981);
        bulbMatLeft.color.setHex(0x10b981);
        bulbMatLeft.emissive.setHex(0x10b981);
        bulbMatRight.color.setHex(0x10b981);
        bulbMatRight.emissive.setHex(0x10b981);
      },
      close: () => {
        gateBeam.position.y = 1.4;
        (gateBeam.material as THREE.MeshStandardMaterial).color.setHex(0xef4444);
        (gateBeam.material as THREE.MeshStandardMaterial).emissive.setHex(0xff0000);
        bulbMatLeft.color.setHex(0xef4444);
        bulbMatLeft.emissive.setHex(0xff0000);
        bulbMatRight.color.setHex(0xef4444);
        bulbMatRight.emissive.setHex(0xff0000);
      },
    };

    checkpointMeshes.push(chkObj);
  }

  return {
    curve,
    roadMesh,
    curbsGroup,
    barriersGroup,
    environmentGroup,
    checkpointMeshes,
    finishLineMesh,
    trackLength,
  };
}
