// Low-poly dragon for Instad. Ported from the user's low_poly_drache_3d_interaktive_szene.html (rig, fire, animation unchanged),
// island/clouds/UI removed, Instad frost skin added. 1 unit = 1 m, feet on y=0, head toward +z.
import * as THREE from 'three';

export const SKINS = {
  instad: { name: 'Instad-Frost', primary: 0x4f7a96, secondary: 0xdfe9f1, wingMembrane: 0x2f5d8a, horn: 0xf0ece0, eye: 0xffc060, claw: 0x3a2416 },
  emerald: { name: 'Smaragd', primary: 0x059669, secondary: 0xa3e635, wingMembrane: 0x065f46, horn: 0xd6d3d1, eye: 0xfde047, claw: 0x292524 },
  ruby: { name: 'Rubin', primary: 0xb91c1c, secondary: 0xf59e0b, wingMembrane: 0x7f1d1d, horn: 0x1c1917, eye: 0xfef08a, claw: 0x1c1917 },
  obsidian: { name: 'Obsidian', primary: 0x18181b, secondary: 0xf59e0b, wingMembrane: 0x27272a, horn: 0xd97706, eye: 0xf97316, claw: 0xfbbf24 },
};

export function createDragon(scene, skinKey = 'instad', opts = {}) {
  const legs = [];
  const S = opts.scale ?? 1;   // world scale: 1 = metres, <1 for worlds where a person is smaller than 1.7 units
  let chestGroup, neckPivot, neckSegments = [], headPivot, jawPivot;
  let leftWingPivot, rightWingPivot, leftWingOuter, rightWingOuter;
  let tailSegments = [], dragonGroup;
  let isBreathingFire = false;
  const fireParticles = [];
  const mouthAnchor = new THREE.Object3D();
  const fireLight = new THREE.PointLight(0xf97316, 0, 14 * S, 1.5); scene.add(fireLight);

        const dragonMats = {
            primary: new THREE.MeshStandardMaterial({ flatShading: true, roughness: 0.72, metalness: 0.12 }),
            secondary: new THREE.MeshStandardMaterial({ flatShading: true, roughness: 0.78, metalness: 0.08 }),
            wingMembrane: new THREE.MeshStandardMaterial({ flatShading: true, roughness: 0.65, metalness: 0.05, side: THREE.DoubleSide }),
            horn: new THREE.MeshStandardMaterial({ flatShading: true, roughness: 0.45, metalness: 0.25 }),
            eye: new THREE.MeshStandardMaterial({ flatShading: true, roughness: 0.2, metalness: 0.1, emissiveIntensity: 1.4 }),
            claw: new THREE.MeshStandardMaterial({ flatShading: true, roughness: 0.4, metalness: 0.3 })
        };

        function createFlatMat(hex, roughness = 0.85, metalness = 0.05, emissiveHex = 0x000000, emissiveIntensity = 0) {
            return new THREE.MeshStandardMaterial({
                color: hex,
                roughness: roughness,
                metalness: metalness,
                flatShading: true,
                emissive: emissiveHex,
                emissiveIntensity: emissiveIntensity
            });
        }

        function buildDragon() {
            dragonGroup = new THREE.Group();
            dragonGroup.position.set(0, 0, 0);

            // --- 1. KÖRPER / BRUSTKORB (Atmungs-Pivot) ---
            chestGroup = new THREE.Group();
            chestGroup.position.set(0, 1.85, 0);
            dragonGroup.add(chestGroup);

            // Haupt-Torso (kantiger Rumpf)
            const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.72, 2.3, 6), dragonMats.primary);
            torso.rotation.x = Math.PI / 2 - 0.16;
            torso.castShadow = true;
            torso.receiveShadow = true;
            chestGroup.add(torso);

            // Hellerer Brust-/Bauchpanzer
            const belly = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.58, 1.9, 6), dragonMats.secondary);
            belly.rotation.x = Math.PI / 2 - 0.16;
            belly.position.set(0, -0.28, 0.12);
            belly.scale.set(0.85, 1, 0.72);
            chestGroup.add(belly);

            // Rückenzacken auf dem Rumpf
            for (let i = 0; i < 4; i++) {
                const spine = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.55 - i * 0.05, 4), dragonMats.horn);
                spine.position.set(0, 0.92 - i * 0.1, 0.65 - i * 0.55);
                spine.rotation.x = -0.35;
                spine.castShadow = true;
                chestGroup.add(spine);
            }

            // --- 2. GEGLIEDERTER HALS & KOPF ---
            neckPivot = new THREE.Group();
            neckPivot.position.set(0, 0.45, 0.95);
            chestGroup.add(neckPivot);

            let currentParent = neckPivot;
            for (let i = 0; i < 3; i++) {
                const segPivot = new THREE.Group();
                segPivot.position.set(0, i === 0 ? 0 : 0.68, i === 0 ? 0 : 0.36);

                const segMesh = new THREE.Mesh(
                    new THREE.CylinderGeometry(0.46 - i * 0.06, 0.56 - i * 0.06, 0.85, 6),
                    dragonMats.primary
                );
                segMesh.rotation.x = 0.42;
                segMesh.position.set(0, 0.32, 0.16);
                segMesh.castShadow = true;
                segPivot.add(segMesh);

                const nSpine = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.38, 4), dragonMats.horn);
                nSpine.position.set(0, 0.48, -0.24);
                nSpine.rotation.x = -0.55;
                segPivot.add(nSpine);

                currentParent.add(segPivot);
                neckSegments.push(segPivot);
                currentParent = segPivot;
            }

            // Kopf-Pivot am Halsende
            headPivot = new THREE.Group();
            headPivot.position.set(0, 0.72, 0.42);
            currentParent.add(headPivot);

            // Schädel
            const skull = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.68, 1.15), dragonMats.primary);
            skull.position.set(0, 0.15, 0.25);
            skull.castShadow = true;
            headPivot.add(skull);

            // Oberkiefer / Schnauze
            const snout = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.38, 1.05), dragonMats.primary);
            snout.position.set(0, 0.08, 1.1);
            snout.castShadow = true;
            headPivot.add(snout);

            // Nasenhorn
            const noseHorn = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.35, 4), dragonMats.horn);
            noseHorn.position.set(0, 0.38, 1.45);
            noseHorn.rotation.x = 0.3;
            headPivot.add(noseHorn);

            // Unterkiefer (klappt beim Feuerspeien auf)
            jawPivot = new THREE.Group();
            jawPivot.position.set(0, -0.14, 0.55);
            headPivot.add(jawPivot);

            const jaw = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.24, 1.0), dragonMats.secondary);
            jaw.position.set(0, -0.06, 0.45);
            jaw.castShadow = true;
            jawPivot.add(jaw);

            // Ankerpunkt für Feuerpartikel im Maul
            mouthAnchor.position.set(0, -0.05, 1.45);
            headPivot.add(mouthAnchor);

            // Große geschwungene Hörner (links & rechts)
            [-1, 1].forEach(side => {
                const horn1 = new THREE.Mesh(new THREE.ConeGeometry(0.15, 1.05, 5), dragonMats.horn);
                horn1.position.set(side * 0.38, 0.58, -0.15);
                horn1.rotation.x = -0.85;
                horn1.rotation.z = side * -0.25;
                horn1.castShadow = true;
                headPivot.add(horn1);

                const horn2 = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.55, 4), dragonMats.horn);
                horn2.position.set(side * 0.48, 0.28, -0.35);
                horn2.rotation.x = -1.2;
                horn2.rotation.z = side * -0.4;
                headPivot.add(horn2);

                // Leuchtende Augen
                const eye = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), dragonMats.eye);
                eye.position.set(side * 0.46, 0.24, 0.65);
                headPivot.add(eye);
            });

            // --- 3. GROSSE ANIMIERTE FLEDERMAUS-FLÜGEL ---
            function createWing(side) {
                const wingPivot = new THREE.Group();
                wingPivot.position.set(side * 0.72, 0.55, 0.3);

                // Oberarm-Knochen
                const armBone = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 1.9, 5), dragonMats.primary);
                armBone.rotation.z = side * -1.15;
                armBone.position.set(side * 0.85, 0.5, -0.1);
                armBone.castShadow = true;
                wingPivot.add(armBone);

                // Äußeres Flügelsegment (Falt-Pivot)
                const outerPivot = new THREE.Group();
                outerPivot.position.set(side * 1.7, 0.9, -0.2);
                wingPivot.add(outerPivot);

                // Flügel-Vorderkante & Finger-Knochen
                const finger1 = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.1, 2.5, 5), dragonMats.primary);
                finger1.rotation.z = side * -1.45;
                finger1.position.set(side * 1.2, 0.15, -0.1);
                finger1.castShadow = true;
                outerPivot.add(finger1);

                const finger2 = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, 2.1, 5), dragonMats.primary);
                finger2.rotation.z = side * -2.0;
                finger2.rotation.x = 0.25;
                finger2.position.set(side * 0.85, -0.65, -0.45);
                outerPivot.add(finger2);

                // Flügelhaut (Low-Poly Dreiecksflächen über BufferGeometry)
                const innerGeo = new THREE.BufferGeometry();
                const innerVerts = new Float32Array([
                    0, 0, 0,
                    side * 1.7, 0.9, -0.2,
                    side * 0.9, -0.8, -1.1,

                    0, 0, 0,
                    side * 0.9, -0.8, -1.1,
                    side * 0.0, -0.35, -1.25
                ]);
                innerGeo.setAttribute('position', new THREE.BufferAttribute(innerVerts, 3));
                innerGeo.computeVertexNormals();
                const innerMembrane = new THREE.Mesh(innerGeo, dragonMats.wingMembrane);
                innerMembrane.castShadow = true;
                wingPivot.add(innerMembrane);

                const outerGeo = new THREE.BufferGeometry();
                const outerVerts = new Float32Array([
                    0, 0, 0,
                    side * 2.4, 0.25, -0.25,
                    side * 1.6, -1.2, -0.85,

                    0, 0, 0,
                    side * 1.6, -1.2, -0.85,
                    side * -0.4, -1.45, -0.95
                ]);
                outerGeo.setAttribute('position', new THREE.BufferAttribute(outerVerts, 3));
                outerGeo.computeVertexNormals();
                const outerMembrane = new THREE.Mesh(outerGeo, dragonMats.wingMembrane);
                outerMembrane.castShadow = true;
                outerPivot.add(outerMembrane);

                return { pivot: wingPivot, outer: outerPivot };
            }

            const leftWing = createWing(-1);
            leftWingPivot = leftWing.pivot;
            leftWingOuter = leftWing.outer;
            chestGroup.add(leftWingPivot);

            const rightWing = createWing(1);
            rightWingPivot = rightWing.pivot;
            rightWingOuter = rightWing.outer;
            chestGroup.add(rightWingPivot);

            // --- 4. VIER KRALLENBEINE ---
            const legPositions = [
                { x: -0.78, y: 1.45, z: 0.72, isBack: false },
                { x: 0.78, y: 1.45, z: 0.72, isBack: false },
                { x: -0.76, y: 1.38, z: -0.95, isBack: true },
                { x: 0.76, y: 1.38, z: -0.95, isBack: true }
            ];

            legPositions.forEach(lp => {
                const leg = new THREE.Group();
                leg.position.set(lp.x, lp.y, lp.z);

                const thigh = new THREE.Mesh(
                    new THREE.CylinderGeometry(lp.isBack ? 0.34 : 0.28, 0.24, 0.95, 6),
                    dragonMats.primary
                );
                thigh.position.set(0, -0.32, 0);
                thigh.rotation.x = lp.isBack ? -0.25 : 0.15;
                thigh.castShadow = true;
                leg.add(thigh);

                const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.18, 0.95, 6), dragonMats.primary);
                shin.position.set(0, -0.95, lp.isBack ? -0.15 : 0.1);
                shin.castShadow = true;
                leg.add(shin);

                // Pfote + 3 Krallen
                const foot = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.2, 0.56), dragonMats.primary);
                foot.position.set(0, -1.36, 0.18);
                foot.castShadow = true;
                leg.add(foot);

                [-0.14, 0, 0.14].forEach(cx => {
                    const claw = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.28, 4), dragonMats.claw);
                    claw.rotation.x = Math.PI / 2;
                    claw.position.set(cx, -1.39, 0.52);
                    leg.add(claw);
                });

                dragonGroup.add(leg); legs.push(leg);
            });

            // --- 5. GEGLIEDERTER SCHWANZ MIT PFEILSPITZE ---
            let tailParent = new THREE.Group();
            tailParent.position.set(0, 1.55, -1.05);
            dragonGroup.add(tailParent);

            for (let i = 0; i < 6; i++) {
                const segPivot = new THREE.Group();
                segPivot.position.set(0, i === 0 ? 0 : -0.1, i === 0 ? 0 : -0.78);

                const radiusTop = 0.52 - i * 0.065;
                const radiusBot = 0.44 - i * 0.065;
                const segMesh = new THREE.Mesh(
                    new THREE.CylinderGeometry(radiusTop, radiusBot, 0.9, 6),
                    dragonMats.primary
                );
                segMesh.rotation.x = Math.PI / 2 + 0.1;
                segMesh.position.set(0, -0.05, -0.4);
                segMesh.castShadow = true;
                segPivot.add(segMesh);

                // Kleine Rückenzacke pro Schwanzsegment
                const tSpine = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.34 - i * 0.03, 4), dragonMats.horn);
                tSpine.position.set(0, 0.38 - i * 0.04, -0.4);
                tSpine.rotation.x = -0.35;
                segPivot.add(tSpine);

                // Große Pfeilspitze am Ende
                if (i === 5) {
                    const blade = new THREE.Mesh(new THREE.ConeGeometry(0.45, 1.25, 4), dragonMats.secondary);
                    blade.rotation.x = -Math.PI / 2;
                    blade.scale.set(1.2, 1.0, 0.35);
                    blade.position.set(0, -0.08, -1.15);
                    blade.castShadow = true;
                    segPivot.add(blade);
                }

                tailParent.add(segPivot);
                tailSegments.push(segPivot);
                tailParent = segPivot;
            }

            scene.add(dragonGroup);
        }

        function initFireParticles() {
            const geo = new THREE.OctahedronGeometry(0.28, 0);
            for (let i = 0; i < 65; i++) {
                const mat = createFlatMat(0xfde047, 0.3, 0.0, 0xf97316, 1.4);
                const mesh = new THREE.Mesh(geo, mat);
                mesh.visible = false;
                scene.add(mesh);
                fireParticles.push({
                    mesh: mesh,
                    mat: mat,
                    vel: new THREE.Vector3(),
                    life: 0,
                    maxLife: 0.6 + Math.random() * 0.45
                });
            }
        }

        function updateFireParticles(dt) {
            const mouthWorldPos = new THREE.Vector3();
            mouthAnchor.getWorldPosition(mouthWorldPos);

            const headForward = new THREE.Vector3(0, 0, 1);
            headPivot.getWorldDirection(headForward);
            headForward.normalize();

            // Dynamisches Feuerlicht an der Maul-Position
            if (isBreathingFire) {
                fireLight.position.copy(mouthWorldPos).addScaledVector(headForward, 1.2 * S);
                fireLight.intensity = (3.2 + Math.random() * 2.2) * 25;  // three r155+ uses physical light units
            } else {
                fireLight.intensity = Math.max(0, fireLight.intensity - dt * 250);
            }

            fireParticles.forEach(p => {
                if (p.life > 0) {
                    p.life -= dt;
                    p.mesh.position.addScaledVector(p.vel, dt);
                    p.vel.y += dt * 1.4 * S; // Leichter Auftrieb heißer Luft
                    p.mesh.rotation.x += dt * 6;
                    p.mesh.rotation.y += dt * 5;

                    const t = 1 - p.life / p.maxLife;
                    const scale = 0.55 + Math.sin(t * Math.PI) * 1.7;
                    p.mesh.scale.setScalar(Math.max(0.05, scale) * S);

                    // Farbverlauf: Weiß-Gelb -> Orange -> Dunkelrot
                    if (t < 0.3) {
                        p.mat.color.setHex(0xfef08a);
                        p.mat.emissive.setHex(0xfacc15);
                    } else if (t < 0.65) {
                        p.mat.color.setHex(0xf97316);
                        p.mat.emissive.setHex(0xea580c);
                    } else {
                        p.mat.color.setHex(0xb91c1c);
                        p.mat.emissive.setHex(0x7f1d1d);
                    }

                    if (p.life <= 0) p.mesh.visible = false;
                } else if (isBreathingFire) {
                    p.life = p.maxLife;
                    p.mesh.visible = true;
                    p.mesh.position.copy(mouthWorldPos);

                    const spread = 1.6 * S;
                    const speed = (7.5 + Math.random() * 4.5) * S;
                    p.vel.copy(headForward).multiplyScalar(speed);
                    p.vel.x += (Math.random() - 0.5) * spread;
                    p.vel.y += (Math.random() - 0.5) * spread * 0.6;
                    p.vel.z += (Math.random() - 0.5) * spread;
                }
            });
        }

  function applySkin(key) {
    const skin = SKINS[key]; if (!skin) return;
    dragonMats.primary.color.setHex(skin.primary); dragonMats.secondary.color.setHex(skin.secondary);
    dragonMats.wingMembrane.color.setHex(skin.wingMembrane); dragonMats.horn.color.setHex(skin.horn);
    dragonMats.eye.color.setHex(skin.eye); dragonMats.eye.emissive.setHex(skin.eye); dragonMats.claw.color.setHex(skin.claw);
  }

  // ---- flight: flyover() = pass over the town; visit() = land at a spot, stay (nuzzle, fire puff, yawn), take off again
  let flight = null, seq = null, fl = 0, wf = 0, onDone = null, tNow = 0;
  const P = new THREE.Vector3(), Q = new THREE.Vector3(), side = new THREE.Vector3();
  const lerp = (a, b, k) => a + (b - a) * k, clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), lerpAngle = (a, b, k) => a + wrap(b - a) * k;
  const hump = (e, a, b) => Math.sin(Math.PI * clamp((e - a) / (b - a), 0, 1));   // 0 -> 1 -> 0 between a and b
  function pathAt(u, out) {
    out.lerpVectors(flight.a, flight.b, u);
    const w = Math.sin(u * Math.PI * 2 * flight.waves + flight.phase) * flight.weave * Math.sin(Math.PI * u);
    out.addScaledVector(side, w);
    if (flight.mode === 'land') out.y = flight.b.y + (flight.a.y - flight.b.y) * (1 - u) ** 2.2;           // long glide, flat at the end
    else if (flight.mode === 'exit') out.y = flight.a.y + (flight.b.y - flight.a.y) * u ** 0.6;           // steep climb first
    else out.y += Math.sin(u * Math.PI) * flight.arc;
    return out;
  }
  function startFlight(from, to, o) {
    flight = { mode: 'fly', a: from.clone(), b: to.clone(), speed: 15, len: from.distanceTo(to), s: 0, weave: 7, waves: 1.25, phase: Math.random() * 6, arc: 3, fire: true, burning: false, yaw0: null, ...o };
    flight.len = from.distanceTo(to);
    side.set(to.z - from.z, 0, from.x - to.x).normalize();
    dragonGroup.visible = true;
  }
  function flyover(from, to, o = {}) {
    startFlight(from, to, { speed: o.speed ?? 15, weave: o.weave ?? 7, waves: o.waves ?? 1.25, arc: o.arc ?? 3, fire: o.fire ?? true });
    return new Promise(res => { onDone = res; });
  }
  // visit({ from, spot, face, exit, speed, stay }): glide in, land on `spot` facing `face`, stay `stay` s, climb out to `exit`
  function visit(o) {
    const faceYaw = Math.atan2(o.face.x - o.spot.x, o.face.z - o.spot.z);
    seq = { phase: 'land', spot: o.spot.clone(), exit: o.exit.clone(), faceYaw, stay: o.stay ?? 11, speed: o.speed ?? 7, t0: 0 };
    startFlight(o.from, o.spot, { mode: 'land', speed: seq.speed, weave: 1.5, waves: 0.8, fire: false });
    return new Promise(res => { onDone = res; });
  }
  const finish = () => { flight = null; seq = null; isBreathingFire = false; dragonGroup.visible = false; onDone?.(); onDone = null; };

  function update(t, dt) {
    tNow = t;
    const landing = flight?.mode === 'land', exiting = flight?.mode === 'exit';
    const uF = flight ? flight.s / flight.len : 0;
    const flTarget = !flight ? 0 : landing ? clamp((0.78 - uF) * 6, 0, 1) : exiting ? clamp(flight.s / 5, 0, 1) : 1;   // legs/neck/tail "flying pose"
    fl += (flTarget - fl) * Math.min(1, dt * 3);
    wf += ((flight ? 1 : 0) - wf) * Math.min(1, dt * 4);                                                             // wings in flight mode
    const e = seq?.phase === 'stay' ? t - seq.t0 : -1;                                                                // seconds since landing
    const nuz = e < 0 ? 0 : hump(e, 1.0, 4.0), puff = e < 0 ? 0 : hump(e, 4.8, 6.0), yawn = e < 0 ? 0 : hump(e, 7.2, 9.4);

    const breath = Math.sin(t * 1.9);
    const flap = Math.sin(t * (landing || exiting ? 4.2 : 5.2)), glide = (landing || exiting) ? 0 : clamp((Math.sin(t * 0.8) - 0.35) * 3, 0, 1);
    const amp = lerp(landing ? 0.78 : 0.62, 0.06, glide), beat = flap * amp;

    chestGroup.position.y = 1.85 + breath * 0.055 + wf * flap * 0.1 * (1 - glide);
    chestGroup.scale.set(1 + breath * 0.025, 1 + breath * 0.03, 1);

    const wingSpeed = isBreathingFire && !flight ? 3.8 : 1.7, wingWave = Math.sin(t * wingSpeed);
    const lIdle = 0.25 + wingWave * 0.28 + puff * -0.3, oIdle = -0.18 + Math.sin(t * wingSpeed - 0.8) * 0.2;
    const lFly = -0.12 + beat, oFly = -0.08 + Math.sin(t * 5.2 - 0.9) * 0.3 * (1 - glide * 0.8);
    leftWingPivot.rotation.z = lerp(lIdle, lFly, wf);   rightWingPivot.rotation.z = -leftWingPivot.rotation.z;
    leftWingOuter.rotation.z = lerp(oIdle, oFly, wf);   rightWingOuter.rotation.z = -leftWingOuter.rotation.z;

    neckSegments.forEach((seg, i) => { seg.rotation.y = Math.sin(t * 1.1 - i * 0.4) * 0.06; seg.rotation.x = Math.sin(t * 1.9 - i * 0.3) * 0.04 + fl * 0.26 + nuz * 0.22 - puff * 0.12; });
    headPivot.rotation.y = Math.sin(t * 0.9) * 0.16 * (1 - fl) * (1 - nuz) + Math.sin(t * 2.4) * 0.05 * nuz;          // nuzzle: little head shakes
    headPivot.rotation.x = (isBreathingFire ? -0.12 : 0.02) + Math.cos(t * 1.5) * 0.06 - fl * 0.55 + nuz * 0.45 - puff * 0.5;
    const targetJawRot = isBreathingFire ? 0.58 : yawn * 0.62 + 0.04 + Math.max(0, breath) * 0.05;
    jawPivot.rotation.x += (targetJawRot - jawPivot.rotation.x) * 0.14;
    tailSegments.forEach((seg, i) => { seg.rotation.y = Math.sin(t * (1.8 + fl * 1.2 + nuz * 2.2) - i * 0.55) * (0.1 + i * 0.025) * (1 - fl * 0.35) * (1 + nuz * 0.9); seg.rotation.x = Math.cos(t * 1.2 - i * 0.4) * 0.03 - fl * 0.04; });
    legs.forEach(l => { l.rotation.x = fl * 1.0; });

    if (flight) {
      const u0 = flight.s / flight.len;
      const sf = flight.mode === 'land' ? clamp(0.22 + (1 - u0) * 1.6, 0.22, 1) : flight.mode === 'exit' ? clamp(0.3 + flight.s / (6 * S), 0.3, 1) : 1;
      flight.s += flight.speed * sf * dt;
      const u = flight.s / flight.len;
      if (u >= 1) {
        if (flight.mode === 'land') {          // touch down: stay put, face the tamer
          dragonGroup.position.copy(seq.spot); dragonGroup.rotation.set(0, seq.faceYaw, 0, 'YXZ');
          seq.phase = 'stay'; seq.t0 = t; flight = null; isBreathingFire = false;
        } else finish();
      } else {
        pathAt(u, P); pathAt(Math.min(1, u + 0.01), Q);
        const dx = Q.x - P.x, dy = Q.y - P.y, dz = Q.z - P.z, yawP = Math.atan2(dx, dz);
        pathAt(Math.min(1, u + 0.05), Q); const yaw2 = Math.atan2(Q.x - P.x, Q.z - P.z);
        let yaw = yawP, pitch = Math.atan2(-dy, Math.hypot(dx, dz)) * 0.8;
        if (flight.mode === 'land') { yaw = lerpAngle(yawP, seq.faceYaw, clamp((u - 0.7) / 0.3, 0, 1)); pitch -= 0.5 * clamp((u - 0.8) / 0.2, 0, 1); }   // flare: nose up
        if (flight.mode === 'exit') yaw = lerpAngle(seq.faceYaw, yawP, clamp(flight.s / (5 * S), 0, 1));
        dragonGroup.position.copy(P);
        dragonGroup.rotation.set(pitch, yaw, clamp(-wrap(yaw2 - yawP) * 2.2, -0.5, 0.5), 'YXZ');
        const burn = flight.fire && u > 0.4 && u < 0.58;
        if (burn !== flight.burning) { flight.burning = burn; isBreathingFire = burn; }
      }
    } else if (seq?.phase === 'stay') {
      const burn = puff > 0.05;
      if (burn !== isBreathingFire) isBreathingFire = burn;
      if (e > seq.stay) { seq.phase = 'exit'; isBreathingFire = false; startFlight(seq.spot, seq.exit, { mode: 'exit', speed: seq.speed * 1.2, weave: 1.5, waves: 0.8, fire: false }); }
    }
    updateFireParticles(dt);
  }

  buildDragon(); initFireParticles(); applySkin(skinKey);
  dragonGroup.scale.setScalar(S);
  if (opts.hidden) dragonGroup.visible = false;
  return { group: dragonGroup, update, applySkin, flyover, visit, wings: [leftWingPivot, rightWingPivot, leftWingOuter, rightWingOuter], rig: { chestGroup, neckSegments, jawPivot, leftWingPivot, rightWingPivot, leftWingOuter, rightWingOuter }, get head() { return headPivot; }, get flying() { return !!flight || !!seq; }, get landed() { return seq?.phase === 'stay'; }, setFire(v) { isBreathingFire = v; }, get fire() { return isBreathingFire; } };
}
