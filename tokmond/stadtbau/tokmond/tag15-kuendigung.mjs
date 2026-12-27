// Tokmond Tag 15 (27.12., 7724031030168014102): Bolzen holds up the notice KÜNDIGUNG for Kometzki, the field for the comment is still empty (LIVE-32).
// Taken over from the film films/tokmond-tag15: tag15.mjs, notice() (canvas 1240 x 1040, sheet 0.62 x 0.52 on a thin board), without the blinking cursor.
// It hangs on Bolzen's figure (`manni` in the page), like Kometzki's ??? sign hangs on his. The vote FEUERN / BLEIBEN is state data.
export function add({ THREE, manni }) {
  if (!manni) throw new Error('Bolzen (manni) missing');
  const cv = document.createElement('canvas'); cv.width = 1240; cv.height = 1040; const c = cv.getContext('2d');
  c.fillStyle = '#fffdf4'; c.fillRect(0, 0, 1240, 1040); c.lineWidth = 26; c.strokeStyle = '#b3262a'; c.strokeRect(24, 24, 1192, 992); c.textAlign = 'center';
  const line = (s, y, size, col, w = 900) => { c.font = `${w} ${size}px system-ui`; c.fillStyle = col; c.fillText(s, 620, y, 1120); };
  line('KÜNDIGUNG', 235, 192, '#b3262a'); line('Kommandant Kometzki', 385, 104, '#1a2040', 800); line('Grund: 1 Kommentar', 520, 104, '#1a2040', 800);
  c.fillStyle = '#eef1f8'; c.strokeStyle = '#2f7de1'; c.lineWidth = 16; c.beginPath(); c.roundRect(110, 610, 1020, 300, 60); c.fill(); c.stroke();
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
  const blatt = new THREE.Group();
  const brett = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.52, 0.01), new THREE.MeshLambertMaterial({ color: 0xe9e4d2 })); brett.castShadow = true;
  const bild = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.52), new THREE.MeshLambertMaterial({ map: tx, emissive: 0xffffff, emissiveMap: tx, emissiveIntensity: 0.35 })); bild.position.z = 0.008;
  blatt.add(brett, bild);
  blatt.scale.setScalar(0.55); blatt.position.set(0.3, 0.62, 0.12); blatt.rotation.set(-0.1, -0.35, 0.04);   // held up at his right side, readable from the front
  manni.add(blatt);
}
