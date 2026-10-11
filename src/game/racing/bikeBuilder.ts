import * as THREE from 'three';
import { BikeModel, RiderAvatar } from '../../types/racing';

export interface BuiltBikeObject {
  root: THREE.Group;
  leanGroup: THREE.Group;
  steeringGroup: THREE.Group;
  frontWheel: THREE.Group;
  rearWheel: THREE.Group;
  handlebars: THREE.Group;
  leftKnee: THREE.Group;
  rightKnee: THREE.Group;
  taillightMaterial: THREE.MeshStandardMaterial;
  headlightMaterial: THREE.MeshStandardMaterial;
  riderMesh: THREE.Group;
}

// Helper to create procedural tire texture with tread grooves
function createTireTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#18181b';
  ctx.fillRect(0, 0, 512, 512);

  // Tire grain & tread grooves
  ctx.strokeStyle = '#09090b';
  ctx.lineWidth = 6;
  for (let y = 0; y < 512; y += 32) {
    ctx.beginPath();
    ctx.moveTo(80, y);
    ctx.lineTo(240, y + 16);
    ctx.lineTo(80, y + 32);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(432, y);
    ctx.lineTo(272, y + 16);
    ctx.lineTo(432, y + 32);
    ctx.stroke();
  }

  // Sidewall branding & lettering simulation
  ctx.fillStyle = '#3f3f46';
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText('LEARNQUEST RACING RADIAL', 110, 260);

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  return texture;
}

// Helper to create rider back graphic (SPORT / RACING livery like Image 1)
function createRiderSuitTexture(baseColorHex: string, accentHex: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = baseColorHex;
  ctx.fillRect(0, 0, 512, 512);

  // Racing stripes across back
  ctx.fillStyle = accentHex;
  ctx.fillRect(60, 100, 392, 40);
  ctx.fillRect(100, 160, 312, 24);

  // "SPORT" text emblem as in Image 1
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 80px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SPORT', 256, 320);

  ctx.font = 'bold 36px sans-serif';
  ctx.fillStyle = '#facc15';
  ctx.fillText('LEARNQUEST AI', 256, 380);

  const texture = new THREE.CanvasTexture(canvas);
  return texture;
}

export function buildMotorcycleAndRider(
  bike: BikeModel,
  rider: RiderAvatar
): BuiltBikeObject {
  const root = new THREE.Group();
  root.name = 'motorcycle_root';

  // Lean group rotates sideways (roll) when cornering
  const leanGroup = new THREE.Group();
  leanGroup.name = 'bike_lean_group';
  root.add(leanGroup);

  // Steering assembly rotates around Y axis for steering
  const steeringGroup = new THREE.Group();
  steeringGroup.name = 'steering_assembly';
  steeringGroup.position.set(0, 0.45, 1.15); // Front axle pivot
  leanGroup.add(steeringGroup);

  // ==========================================
  // SHARED HIGH-END MATERIALS (PBR)
  // ==========================================
  const tireTex = createTireTexture();
  const tireMat = new THREE.MeshStandardMaterial({
    color: 0x1c1917,
    roughness: 0.85,
    metalness: 0.15,
    bumpMap: tireTex,
    bumpScale: 0.05,
  });

  const alloyGoldMat = new THREE.MeshStandardMaterial({
    color: 0xd97706, // Racing bronze-gold alloy wheels
    metalness: 0.85,
    roughness: 0.25,
  });

  const discSteelMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    metalness: 0.95,
    roughness: 0.2,
  });

  const caliperRedMat = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    metalness: 0.6,
    roughness: 0.3,
  });

  const primaryPaintMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(bike.primaryColor),
    metalness: 0.75,
    roughness: 0.2,
  });

  const secondaryMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(bike.secondaryColor),
    metalness: 0.85,
    roughness: 0.25,
  });

  const carbonFiberMat = new THREE.MeshStandardMaterial({
    color: 0x18181b,
    roughness: 0.5,
    metalness: 0.4,
  });

  const polishedChromeMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    metalness: 0.98,
    roughness: 0.08,
  });

  const taillightMat = new THREE.MeshStandardMaterial({
    color: 0xff0000,
    emissive: 0xff1100,
    emissiveIntensity: 1.2,
    roughness: 0.1,
  });

  const headlightMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    emissive: 0xe0f2fe,
    emissiveIntensity: 1.0,
    roughness: 0.1,
  });

  // ==========================================
  // 1. REAR WHEEL ASSEMBLY (FAT RACING RADIAL)
  // ==========================================
  const rearWheel = new THREE.Group();
  rearWheel.name = 'rear_wheel_spin_group';
  rearWheel.position.set(0, 0.45, -0.95);

  // Wide rear sports tire (radius 0.45, width 0.30)
  const rearTireGeom = new THREE.CylinderGeometry(0.45, 0.45, 0.30, 28);
  rearTireGeom.rotateZ(Math.PI / 2);
  const rearTire = new THREE.Mesh(rearTireGeom, tireMat);
  rearTire.castShadow = true;
  rearWheel.add(rearTire);

  // Rear Wheel Hub & Alloy Rim
  const rimGeom = new THREE.CylinderGeometry(0.33, 0.33, 0.31, 24);
  rimGeom.rotateZ(Math.PI / 2);
  const rearRim = new THREE.Mesh(rimGeom, alloyGoldMat);
  rearWheel.add(rearRim);

  // 5 Sport Spokes
  for (let sp = 0; sp < 5; sp++) {
    const spokeGeom = new THREE.BoxGeometry(0.04, 0.32, 0.04);
    const spoke = new THREE.Mesh(spokeGeom, alloyGoldMat);
    spoke.rotation.x = (sp * Math.PI * 2) / 5;
    rearWheel.add(spoke);
  }

  // Drilled Stainless Steel Brake Rotor
  const discGeom = new THREE.CylinderGeometry(0.24, 0.24, 0.02, 20);
  discGeom.rotateZ(Math.PI / 2);
  const rearDisc = new THREE.Mesh(discGeom, discSteelMat);
  rearDisc.position.x = 0.15;
  rearWheel.add(rearDisc);

  // Rear Sprocket
  const sprocketGeom = new THREE.CylinderGeometry(0.20, 0.20, 0.02, 20);
  sprocketGeom.rotateZ(Math.PI / 2);
  const sprocket = new THREE.Mesh(sprocketGeom, carbonFiberMat);
  sprocket.position.x = -0.15;
  rearWheel.add(sprocket);

  leanGroup.add(rearWheel);

  // Rear Brake Caliper (Stationary on swingarm)
  const caliperGeom = new THREE.BoxGeometry(0.06, 0.10, 0.12);
  const rearCaliper = new THREE.Mesh(caliperGeom, caliperRedMat);
  rearCaliper.position.set(0.15, 0.58, -0.92);
  leanGroup.add(rearCaliper);

  // Rear Swingarm (Aluminum twin-sided beam)
  const swingarmGeom = new THREE.BoxGeometry(0.06, 0.08, 0.85);
  const leftSwing = new THREE.Mesh(swingarmGeom, polishedChromeMat);
  leftSwing.position.set(-0.17, 0.48, -0.55);
  const rightSwing = new THREE.Mesh(swingarmGeom, polishedChromeMat);
  rightSwing.position.set(0.17, 0.48, -0.55);
  leanGroup.add(leftSwing, rightSwing);

  // Rear Mono-shock with coiled spring
  const shockGeom = new THREE.CylinderGeometry(0.04, 0.04, 0.35, 12);
  shockGeom.rotateX(0.4);
  const shock = new THREE.Mesh(shockGeom, caliperRedMat);
  shock.position.set(0, 0.65, -0.45);
  leanGroup.add(shock);

  // Rear tire hugger / fender
  const huggerGeom = new THREE.CylinderGeometry(0.48, 0.48, 0.28, 16, 1, true, 0, Math.PI * 0.4);
  huggerGeom.rotateZ(Math.PI / 2);
  huggerGeom.rotateX(-Math.PI * 0.7);
  const hugger = new THREE.Mesh(huggerGeom, carbonFiberMat);
  hugger.position.set(0, 0.45, -0.95);
  leanGroup.add(hugger);

  // ==========================================
  // 2. FRONT WHEEL & STEERING ASSEMBLY
  // ==========================================
  // Front wheel spin group inside the steering assembly
  const frontWheel = new THREE.Group();
  frontWheel.name = 'front_wheel_spin_group';

  // Front sport tire (radius 0.42, width 0.18)
  const frontTireGeom = new THREE.CylinderGeometry(0.42, 0.42, 0.18, 28);
  frontTireGeom.rotateZ(Math.PI / 2);
  const frontTire = new THREE.Mesh(frontTireGeom, tireMat);
  frontTire.castShadow = true;
  frontWheel.add(frontTire);

  const frontRimGeom = new THREE.CylinderGeometry(0.31, 0.31, 0.19, 24);
  frontRimGeom.rotateZ(Math.PI / 2);
  const frontRim = new THREE.Mesh(frontRimGeom, alloyGoldMat);
  frontWheel.add(frontRim);

  for (let sp = 0; sp < 5; sp++) {
    const spokeGeom = new THREE.BoxGeometry(0.035, 0.30, 0.035);
    const spoke = new THREE.Mesh(spokeGeom, alloyGoldMat);
    spoke.rotation.x = (sp * Math.PI * 2) / 5;
    frontWheel.add(spoke);
  }

  // Dual Front Brake Rotors
  const fDiscGeom = new THREE.CylinderGeometry(0.26, 0.26, 0.015, 20);
  fDiscGeom.rotateZ(Math.PI / 2);
  const lFDisc = new THREE.Mesh(fDiscGeom, discSteelMat);
  lFDisc.position.x = -0.11;
  const rFDisc = new THREE.Mesh(fDiscGeom, discSteelMat);
  rFDisc.position.x = 0.11;
  frontWheel.add(lFDisc, rFDisc);

  steeringGroup.add(frontWheel);

  // Inverted Telescopic Front Forks (Gold anodized stanchions)
  const forkGeom = new THREE.CylinderGeometry(0.04, 0.04, 0.95, 12);
  const leftFork = new THREE.Mesh(forkGeom, alloyGoldMat);
  leftFork.position.set(-0.13, 0.38, -0.12);
  leftFork.rotation.x = -0.32;

  const rightFork = new THREE.Mesh(forkGeom, alloyGoldMat);
  rightFork.position.set(0.13, 0.38, -0.12);
  rightFork.rotation.x = -0.32;
  steeringGroup.add(leftFork, rightFork);

  // Dual Front Brake Calipers
  const fCaliperGeom = new THREE.BoxGeometry(0.05, 0.12, 0.08);
  const lFCaliper = new THREE.Mesh(fCaliperGeom, caliperRedMat);
  lFCaliper.position.set(-0.13, 0.12, -0.08);
  const rFCaliper = new THREE.Mesh(fCaliperGeom, caliperRedMat);
  rFCaliper.position.set(0.13, 0.12, -0.08);
  steeringGroup.add(lFCaliper, rFCaliper);

  // Front Aerodynamic Fender
  const fFenderGeom = new THREE.CylinderGeometry(0.46, 0.46, 0.22, 16, 1, true, 0, Math.PI * 0.45);
  fFenderGeom.rotateZ(Math.PI / 2);
  fFenderGeom.rotateX(-Math.PI * 0.25);
  const fFender = new THREE.Mesh(fFenderGeom, primaryPaintMat);
  fFender.position.set(0, 0, 0);
  steeringGroup.add(fFender);

  // Handlebars & Cockpit mounted to steering assembly
  const handlebars = new THREE.Group();
  handlebars.position.set(0, 0.72, -0.34);

  // Clip-on bars
  const clipOnGeom = new THREE.CylinderGeometry(0.02, 0.02, 0.72, 12);
  clipOnGeom.rotateZ(Math.PI / 2);
  const clipOnMesh = new THREE.Mesh(clipOnGeom, carbonFiberMat);
  handlebars.add(clipOnMesh);

  // Rubber Grips
  const gripGeom = new THREE.CylinderGeometry(0.028, 0.028, 0.14, 12);
  gripGeom.rotateZ(Math.PI / 2);
  const lGrip = new THREE.Mesh(gripGeom, secondaryMat);
  lGrip.position.x = -0.30;
  const rGrip = new THREE.Mesh(gripGeom, secondaryMat);
  rGrip.position.x = 0.30;
  handlebars.add(lGrip, rGrip);

  // Digital Instrument LCD Dash
  const dashGeom = new THREE.BoxGeometry(0.18, 0.10, 0.03);
  dashGeom.rotateX(0.4);
  const dashMat = new THREE.MeshBasicMaterial({ color: 0x0284c7 });
  const dash = new THREE.Mesh(dashGeom, dashMat);
  dash.position.set(0, 0.06, 0.08);
  handlebars.add(dash);

  // Dual Aerodynamic Mirrors
  const mirrorGeom = new THREE.BoxGeometry(0.10, 0.06, 0.02);
  const lMirror = new THREE.Mesh(mirrorGeom, carbonFiberMat);
  lMirror.position.set(-0.38, 0.14, 0.05);
  lMirror.rotation.y = -0.25;
  const rMirror = new THREE.Mesh(mirrorGeom, carbonFiberMat);
  rMirror.position.set(0.38, 0.14, 0.05);
  rMirror.rotation.y = 0.25;
  handlebars.add(lMirror, rMirror);

  steeringGroup.add(handlebars);

  // ==========================================
  // 3. MAIN CHASSIS, ENGINE, AND FAIRINGS
  // ==========================================
  // Twin-spar aluminum chassis frame
  const frameGeom = new THREE.BoxGeometry(0.38, 0.45, 0.95);
  const frame = new THREE.Mesh(frameGeom, carbonFiberMat);
  frame.position.set(0, 0.68, 0.05);
  leanGroup.add(frame);

  // High-performance 4-cylinder engine block with cooling fins
  const engineGeom = new THREE.BoxGeometry(0.40, 0.38, 0.45);
  const engine = new THREE.Mesh(engineGeom, secondaryMat);
  engine.position.set(0, 0.52, 0.10);
  leanGroup.add(engine);

  // Lower aerodynamic belly pan / chin spoiler
  const bellyGeom = new THREE.BoxGeometry(0.36, 0.15, 0.75);
  const belly = new THREE.Mesh(bellyGeom, primaryPaintMat);
  belly.position.set(0, 0.30, 0.15);
  leanGroup.add(belly);

  // Sculpted Fuel Tank with ergonomic knee recesses
  const tankGeom = new THREE.BoxGeometry(0.42, 0.38, 0.72);
  const tank = new THREE.Mesh(tankGeom, primaryPaintMat);
  tank.position.set(0, 0.96, 0.30);
  tank.rotation.x = -0.18;
  leanGroup.add(tank);

  // Aluminum Quick-release Gas Cap
  const capGeom = new THREE.CylinderGeometry(0.06, 0.06, 0.02, 16);
  const cap = new THREE.Mesh(capGeom, polishedChromeMat);
  cap.position.set(0, 1.16, 0.38);
  leanGroup.add(cap);

  // Aerodynamic Front Fairing & Windscreen Bubble
  const noseGeom = new THREE.ConeGeometry(0.30, 0.65, 4);
  noseGeom.rotateY(Math.PI / 4);
  noseGeom.rotateX(Math.PI / 2);
  const nose = new THREE.Mesh(noseGeom, primaryPaintMat);
  nose.position.set(0, 1.05, 0.95);
  nose.scale.set(1, 0.65, 1.25);
  leanGroup.add(nose);

  // Clear tinted windscreen bubble
  const screenGeom = new THREE.BoxGeometry(0.28, 0.30, 0.02);
  screenGeom.rotateX(0.55);
  const screenMat = new THREE.MeshStandardMaterial({
    color: 0x0284c7,
    transparent: true,
    opacity: 0.6,
    roughness: 0.1,
    metalness: 0.3,
  });
  const windscreen = new THREE.Mesh(screenGeom, screenMat);
  windscreen.position.set(0, 1.28, 0.72);
  leanGroup.add(windscreen);

  // Dual Angular Headlights
  const headlightGeom = new THREE.BoxGeometry(0.22, 0.09, 0.03);
  const headlight = new THREE.Mesh(headlightGeom, headlightMat);
  headlight.position.set(0, 0.96, 1.20);
  leanGroup.add(headlight);

  // ==========================================
  // 4. RACING SEAT & DUAL EXHAUSTS (As in Image 1 & 2!)
  // ==========================================
  // Ergonomic racing seat with non-slip texture
  const seatGeom = new THREE.BoxGeometry(0.30, 0.14, 0.58);
  const seatMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.95 });
  const seat = new THREE.Mesh(seatGeom, seatMat);
  seat.position.set(0, 0.88, -0.28);
  leanGroup.add(seat);

  // Pointy Aerodynamic Tail Cowl
  const tailCowlGeom = new THREE.ConeGeometry(0.26, 0.82, 4);
  tailCowlGeom.rotateY(Math.PI / 4);
  tailCowlGeom.rotateX(-Math.PI / 2);
  const tailCowl = new THREE.Mesh(tailCowlGeom, primaryPaintMat);
  tailCowl.position.set(0, 0.92, -0.80);
  tailCowl.scale.set(1, 0.5, 1);
  leanGroup.add(tailCowl);

  // DUAL CHROME EXHAUST MUFFLERS (Directly matching Image 1 & Image 2!)
  // Twin conical polished chrome cans under the tail
  const mufflerGeom = new THREE.CylinderGeometry(0.055, 0.07, 0.65, 16);
  mufflerGeom.rotateX(Math.PI / 2 - 0.18);

  const leftMuffler = new THREE.Mesh(mufflerGeom, polishedChromeMat);
  leftMuffler.position.set(-0.16, 0.72, -0.82);

  const rightMuffler = new THREE.Mesh(mufflerGeom, polishedChromeMat);
  rightMuffler.position.set(0.16, 0.72, -0.82);

  // Exhaust pipe tips (Dark hollow interior)
  const tipGeom = new THREE.RingGeometry(0.02, 0.065, 16);
  const tipMat = new THREE.MeshBasicMaterial({ color: 0x020202, side: THREE.DoubleSide });

  const leftTip = new THREE.Mesh(tipGeom, tipMat);
  leftTip.position.set(-0.16, 0.66, -1.13);

  const rightTip = new THREE.Mesh(tipGeom, tipMat);
  rightTip.position.set(0.16, 0.66, -1.13);

  leanGroup.add(leftMuffler, rightMuffler, leftTip, rightTip);

  // Centered LED Taillight between twin exhausts
  const taillightGeom = new THREE.BoxGeometry(0.16, 0.08, 0.03);
  const taillight = new THREE.Mesh(taillightGeom, taillightMat);
  taillight.position.set(0, 0.90, -1.12);
  leanGroup.add(taillight);

  // Rear Mudguard & License Plate Bracket (As in Image 1 & 2)
  const bracketGeom = new THREE.BoxGeometry(0.14, 0.18, 0.02);
  bracketGeom.rotateX(0.35);
  const bracket = new THREE.Mesh(bracketGeom, carbonFiberMat);
  bracket.position.set(0, 0.75, -1.16);
  leanGroup.add(bracket);

  // ==========================================
  // 5. CROUCHED RIDER (RACING TUCK & SUIT)
  // ==========================================
  const riderGroup = new THREE.Group();
  riderGroup.name = 'rider_mesh';

  const suitTex = createRiderSuitTexture(rider.suitColor, rider.accentColor || '#ffffff');
  const suitMat = new THREE.MeshStandardMaterial({
    map: suitTex,
    roughness: 0.45,
    metalness: 0.2,
  });

  const helmetMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(rider.helmetColor),
    roughness: 0.15,
    metalness: 0.7,
  });

  const visorMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(rider.visorColor),
    roughness: 0.05,
    metalness: 0.95,
  });

  const bootMat = new THREE.MeshStandardMaterial({
    color: 0x09090b,
    roughness: 0.7,
  });

  // Rider Pelvis seated firmly on the racing saddle
  const pelvisGeom = new THREE.BoxGeometry(0.34, 0.24, 0.36);
  const pelvis = new THREE.Mesh(pelvisGeom, suitMat);
  pelvis.position.set(0, 0.98, -0.24);
  riderGroup.add(pelvis);

  // Torso in aggressive racing tuck (leaning flat over the fuel tank)
  const torsoGeom = new THREE.BoxGeometry(0.38, 0.48, 0.34);
  const torso = new THREE.Mesh(torsoGeom, suitMat);
  torso.position.set(0, 1.22, 0.08);
  torso.rotation.x = 0.75; // Heavy forward tuck
  torso.castShadow = true;
  riderGroup.add(torso);

  // Aerodynamic Speed Hump on upper back (Signature racing leathers feature)
  const humpGeom = new THREE.ConeGeometry(0.12, 0.38, 8);
  humpGeom.rotateX(-0.55);
  const hump = new THREE.Mesh(humpGeom, suitMat);
  hump.position.set(0, 1.40, -0.06);
  riderGroup.add(hump);

  // Helmet & Head (Full-face racing helmet with visor and rear spoiler)
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.50, 0.36);

  const helmetGeom = new THREE.SphereGeometry(0.19, 20, 20);
  helmetGeom.scale(1, 1.15, 1.30);
  const helmet = new THREE.Mesh(helmetGeom, helmetMat);
  headGroup.add(helmet);

  // Aerodynamic rear spoiler on helmet
  const spoilerGeom = new THREE.ConeGeometry(0.08, 0.18, 4);
  spoilerGeom.rotateX(-Math.PI / 2);
  const spoiler = new THREE.Mesh(spoilerGeom, carbonFiberMat);
  spoiler.position.set(0, 0.08, -0.22);
  headGroup.add(spoiler);

  // Dark tinted visor
  const visorGeom = new THREE.BoxGeometry(0.24, 0.11, 0.08);
  const visor = new THREE.Mesh(visorGeom, visorMat);
  visor.position.set(0, 0.02, 0.18);
  headGroup.add(visor);

  riderGroup.add(headGroup);

  // Arms gripping the clip-on handlebars
  const armGeom = new THREE.CylinderGeometry(0.068, 0.055, 0.52, 12);
  armGeom.rotateX(-0.68);

  const leftArm = new THREE.Mesh(armGeom, suitMat);
  leftArm.position.set(-0.25, 1.20, 0.40);
  leftArm.rotation.z = 0.32;

  const rightArm = new THREE.Mesh(armGeom, suitMat);
  rightArm.position.set(0.25, 1.20, 0.40);
  rightArm.rotation.z = -0.32;
  riderGroup.add(leftArm, rightArm);

  // Dynamic Knee Groups (for cornering knee-out animations!)
  const leftKnee = new THREE.Group();
  leftKnee.position.set(-0.20, 0.88, -0.06);

  const rightKnee = new THREE.Group();
  rightKnee.position.set(0.20, 0.88, -0.06);

  const thighGeom = new THREE.CylinderGeometry(0.085, 0.075, 0.44, 12);
  thighGeom.rotateX(0.72);

  const leftThigh = new THREE.Mesh(thighGeom, suitMat);
  leftKnee.add(leftThigh);

  const rightThigh = new THREE.Mesh(thighGeom, suitMat);
  rightKnee.add(rightThigh);

  // Knee Pucks / Sliders (white plastic pucks that scrape the ground on corners)
  const puckGeom = new THREE.BoxGeometry(0.04, 0.09, 0.09);
  const puckMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 });

  const leftPuck = new THREE.Mesh(puckGeom, puckMat);
  leftPuck.position.set(-0.10, -0.08, 0.18);
  leftKnee.add(leftPuck);

  const rightPuck = new THREE.Mesh(puckGeom, puckMat);
  rightPuck.position.set(0.10, -0.08, 0.18);
  rightKnee.add(rightPuck);

  riderGroup.add(leftKnee, rightKnee);

  // Boots on Rearset Footpegs
  const bootGeom = new THREE.BoxGeometry(0.10, 0.14, 0.22);
  const leftBoot = new THREE.Mesh(bootGeom, bootMat);
  leftBoot.position.set(-0.22, 0.54, -0.30);

  const rightBoot = new THREE.Mesh(bootGeom, bootMat);
  rightBoot.position.set(0.22, 0.54, -0.30);
  riderGroup.add(leftBoot, rightBoot);

  leanGroup.add(riderGroup);

  return {
    root,
    leanGroup,
    steeringGroup,
    frontWheel,
    rearWheel,
    handlebars,
    leftKnee,
    rightKnee,
    taillightMaterial: taillightMat,
    headlightMaterial: headlightMat,
    riderMesh: riderGroup,
  };
}

// Spawns Competitor Bikes ahead on track (as seen in Image 1 and Image 2)
export function createCompetitorBike(primaryColor: string, suitColor: string): THREE.Group {
  const competitorBike: BikeModel = {
    id: 'ai-bike',
    name: 'Competitor',
    category: 'sport',
    primaryColor,
    secondaryColor: '#09090b',
    accentColor: '#facc15',
    specs: { topSpeed: 165, acceleration: 8, handling: 8 },
    description: '',
    badge: '',
  };

  const competitorRider: RiderAvatar = {
    id: 'ai-rider',
    name: 'Rival',
    suitColor,
    helmetColor: '#0f172a',
    visorColor: '#f59e0b',
    accentColor: '#ffffff',
    description: '',
    tagline: '',
  };

  const built = buildMotorcycleAndRider(competitorBike, competitorRider);
  return built.root;
}
