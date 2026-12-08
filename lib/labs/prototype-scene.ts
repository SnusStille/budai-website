import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { lerp, smooth } from "@/lib/experience/timeline";

const SCREEN = "/budai-playground-preview.webp";

/** A physical study of the real BudAI workspace: enclosure, logic board, display. */
export function createPrototypeScene(canvas: HTMLCanvasElement, onLost: () => void) {
  const lite = window.innerWidth < 768;
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: !lite, powerPreference: "low-power" });
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.24;
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2("#0a121f", 0.045);
  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 65);
  const display = new THREE.MeshBasicMaterial({ color: "#b9d1e4", toneMapped: false, transparent: true });
  const image = new THREE.TextureLoader().load(SCREEN, () => {
    if (!disposed) render();
  });
  image.colorSpace = THREE.SRGBColorSpace;
  display.map = image;

  const wireMaterial = new THREE.LineBasicMaterial({ color: "#89cbee", transparent: true });
  const frameMaterial = new THREE.MeshStandardMaterial({ color: "#274058", metalness: 0.63, roughness: 0.28, transparent: true });
  const boardMaterial = new THREE.MeshStandardMaterial({ color: "#20515a", metalness: 0.39, roughness: 0.42, transparent: true });
  const chipMaterial = new THREE.MeshStandardMaterial({ color: "#142431", metalness: 0.53, roughness: 0.33 });
  const trimMaterial = new THREE.MeshStandardMaterial({ color: "#4b8aa3", metalness: 0.4, roughness: 0.34 });
  const traceMaterial = new THREE.LineBasicMaterial({ color: "#6dd9ce", transparent: true, opacity: 0.7 });

  function box(width: number, height: number, depth: number, radius: number, material: THREE.Material) {
    return new THREE.Mesh(new RoundedBoxGeometry(width, height, depth, lite ? 1 : 2, radius), material);
  }

  const model = new THREE.Group();
  scene.add(model);

  const base = new THREE.Group();
  const board = new THREE.Group();
  const face = new THREE.Group();
  const mount = new THREE.Group();
  model.add(base, board, face, mount);

  base.add(box(5.58, 2.96, 0.29, 0.14, frameMaterial));
  const plate = box(5.28, 2.67, 0.075, 0.06, boardMaterial);
  board.add(plate, box(1.13, 0.78, 0.16, 0.07, chipMaterial));
  for (const x of [-2.26, 2.26]) for (const y of [-1.02, 1.02]) {
    const bolt = box(0.21, 0.21, 0.13, 0.055, trimMaterial);
    bolt.position.set(x, y, 0.07);
    board.add(bolt);
  }
  const traces: THREE.Vector3[] = [];
  for (let lane = 0; lane < 7; lane += lite ? 2 : 1) {
    for (const side of [-1, 1]) {
      const y = (lane - 3) * 0.13;
      const end = y * 1.8;
      traces.push(
        new THREE.Vector3(side * 0.53, y, 0.044), new THREE.Vector3(side * 1.06, y, 0.044),
        new THREE.Vector3(side * 1.06, y, 0.044), new THREE.Vector3(side * 1.48, end, 0.044),
        new THREE.Vector3(side * 1.48, end, 0.044), new THREE.Vector3(side * 2.39, end, 0.044),
      );
    }
  }
  board.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(traces), traceMaterial));
  face.add(box(5.56, 2.94, 0.13, 0.065, frameMaterial));
  const panel = new THREE.Mesh(new THREE.PlaneGeometry(5.31, 2.51), display);
  panel.position.set(0, 0.045, 0.069);
  face.add(panel);
  const led = box(0.42, 0.032, 0.018, 0.008, trimMaterial);
  led.position.set(0, -1.32, 0.069);
  face.add(led);

  // The cradle gives the assembled object a footprint in the same scene.
  const foot = box(2.42, 0.16, 1.49, 0.075, frameMaterial);
  foot.position.set(0, -1.96, -0.22);
  const riser = box(0.7, 0.64, 0.38, 0.12, frameMaterial);
  riser.position.set(0, -1.66, -0.31);
  mount.add(foot, riser);

  const sketch = new THREE.Group();
  model.add(sketch);
  const outline = new THREE.EdgesGeometry(new THREE.BoxGeometry(5.59, 2.97, 0.28));
  for (const z of [-0.3, 0.25, 0.75]) {
    const layer = new THREE.LineSegments(outline, wireMaterial);
    layer.position.z = z;
    sketch.add(layer);
  }
  const diagonals = [
    new THREE.Vector3(-2.8, -1.49, 0.91), new THREE.Vector3(2.8, 1.49, 0.91),
    new THREE.Vector3(-2.8, 1.49, 0.91), new THREE.Vector3(2.8, -1.49, 0.91),
  ];
  sketch.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(diagonals), wireMaterial));
  const deckSketch = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(2.42, 0.16, 1.49)),
    wireMaterial
  );
  deckSketch.position.copy(foot.position);
  sketch.add(deckSketch);

  const grid = new THREE.GridHelper(34, 34, "#486c82", "#284558");
  grid.position.y = -2.02;
  grid.material.transparent = true;
  grid.material.opacity = 0.43;
  scene.add(grid, new THREE.HemisphereLight("#b5d8ff", "#142437", 2.4));
  const light = new THREE.DirectionalLight("#cce8ff", 3.1);
  light.position.set(-5, 6, 8);
  scene.add(light);
  const rim = new THREE.PointLight("#76b7f9", 46, 14);
  rim.position.set(5, 0.7, -3);
  scene.add(rim);
  const fill = new THREE.DirectionalLight("#7de5fc", 0.7);
  fill.position.set(4, -1, 4);
  scene.add(fill);

  const floorMarks: THREE.Vector3[] = [];
  for (const z of [-3.6, 3.6]) for (const x of [-4.25, 4.25]) {
    floorMarks.push(
      new THREE.Vector3(x, -2, z), new THREE.Vector3(x * 0.8, -2, z),
      new THREE.Vector3(x, -2, z), new THREE.Vector3(x, -2, z * 0.76)
    );
  }
  const floorMaterial = new THREE.LineBasicMaterial({ color: "#6d9fc6", transparent: true, opacity: 0.54 });
  scene.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(floorMarks), floorMaterial));

  const shadowCanvas = document.createElement("canvas");
  shadowCanvas.width = shadowCanvas.height = 64;
  const context = shadowCanvas.getContext("2d");
  if (context) {
    const gradient = context.createRadialGradient(32, 32, 0, 32, 32, 32);
    gradient.addColorStop(0, "#000c");
    gradient.addColorStop(1, "#0000");
    context.fillStyle = gradient;
    context.fillRect(0, 0, 64, 64);
  }
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(8, 5), new THREE.MeshBasicMaterial({
    map: new THREE.CanvasTexture(shadowCanvas), transparent: true, depthWrite: false,
  }));
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = -2.01;
  scene.add(shadow);

  let width = 0;
  let height = 0;
  let disposed = false;
  const render = () => { if (width && height && !document.hidden) renderer.render(scene, camera); };
  const lost = (event: Event) => { event.preventDefault(); onLost(); };
  canvas.addEventListener("webglcontextlost", lost);

  return {
    update(progress: number, nextWidth: number, nextHeight: number) {
      if (nextWidth !== width || nextHeight !== height) {
        width = nextWidth;
        height = nextHeight;
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, width < 500 ? 1 : 1.4));
        renderer.setSize(width, height, false);
        camera.aspect = width / Math.max(1, height);
        camera.updateProjectionMatrix();
      }
      const build = smooth((progress - 0.14) / 0.24);
      const settle = smooth((progress - 0.50) / 0.35);
      const spread = build * (1 - settle);
      const orbit = Math.sin(smooth((progress - 0.08) / 0.78) * Math.PI);
      const circuitry = smooth((progress - 0.26) / 0.13) * (1 - smooth((progress - 0.42) / 0.14));
      const glass = smooth((progress - 0.53) / 0.13) * (1 - smooth((progress - 0.68) / 0.18));
      const closeUp = (2.35 * circuitry + 2.0 * glass) * (lite ? 0.61 : 1);
      const angle = lerp(0.28, -0.19, settle) + orbit * (lite ? 0.51 : 0.74) - glass * 0.22;
      const distance = Math.max(9.5, 8.65 / camera.aspect) + spread * 1.2 - closeUp + 0.55 * settle;
      camera.position.set(Math.sin(angle) * distance, lerp(2.18, 1.18, settle) + orbit * 1.65 - glass * 0.52, Math.cos(angle) * distance);
      camera.lookAt(-0.38 * circuitry + 0.15 * glass, -0.28 + 0.42 * glass, 0);
      camera.rotateZ(-0.06 * circuitry + 0.039 * glass);
      light.intensity = 3.25 + circuitry * 1.28;
      light.position.set(-5 + 6.5 * settle, 6 - glass, 8);
      fill.intensity = 0.75 + 0.62 * glass + 0.42 * settle;
      model.rotation.z = -0.09 + 0.09 * settle;
      base.position.set(-0.88 * spread, -0.32 * spread, -0.24 - 1.56 * spread);
      board.position.set(0, 0.16 * spread, -0.08 + 0.24 * spread);
      face.position.set(0.78 * spread, 0.52 * spread, 0.08 + 1.83 * spread);
      face.rotation.y = -0.35 * spread;
      mount.position.set(-0.37 * spread, -0.26 * spread, -0.68 * spread);
      wireMaterial.opacity = 0.82 * (1 - smooth((progress - 0.15) / 0.31));
      sketch.visible = wireMaterial.opacity > 0.005;
      frameMaterial.opacity = smooth((progress - 0.16) / 0.17);
      frameMaterial.transparent = frameMaterial.opacity < 1;
      base.visible = frameMaterial.opacity > 0.005;
      mount.visible = base.visible;
      boardMaterial.opacity = smooth((progress - 0.20) / 0.17);
      board.visible = boardMaterial.opacity > 0.04;
      face.visible = progress >= 0.245;
      base.scale.setScalar(lerp(0.83, 1, build));
      board.scale.setScalar(lerp(0.86, 1, build));
      face.scale.setScalar(lerp(0.9, 1, build));
      display.opacity = smooth((progress - 0.25) / 0.14) * lerp(0.36, 1, settle);
      traceMaterial.opacity = boardMaterial.opacity * lerp(0.88, 0.35, settle);
      grid.material.opacity = lerp(0.43, 0.19, settle);
      floorMaterial.opacity = lerp(0.54, 0.22, settle);
      render();
    },
    dispose() {
      disposed = true;
      canvas.removeEventListener("webglcontextlost", lost);
      const geometries = new Set<THREE.BufferGeometry>();
      const materials = new Set<THREE.Material>();
      scene.traverse(object => {
        if (!(object instanceof THREE.Mesh || object instanceof THREE.Line)) return;
        geometries.add(object.geometry);
        for (const material of Array.isArray(object.material) ? object.material : [object.material]) materials.add(material);
      });
      materials.forEach(material => {
        if ("map" in material && material.map instanceof THREE.Texture) material.map.dispose();
        material.dispose();
      });
      geometries.forEach(geometry => geometry.dispose());
      renderer.dispose();
    },
  };
}
