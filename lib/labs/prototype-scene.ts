import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { lerp, smooth } from "@/lib/experience/timeline";

const SCREEN = "/budai-playground-preview.webp";

/** A physical study of the real BudAI workspace: enclosure, logic board, display. */
export function createPrototypeScene(canvas: HTMLCanvasElement, onLost: () => void) {
  const lite = window.innerWidth < 768;
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: !lite, powerPreference: "low-power" });
  const gl = renderer.getContext();
  const debug = gl.getExtension("WEBGL_debug_renderer_info");
  const software = debug && /swiftshader|llvmpipe|software/i.test(String(gl.getParameter(debug.UNMASKED_RENDERER_WEBGL)));
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.24;
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2("#0a121f", 0.045);
  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 65);
  const image = new THREE.TextureLoader().load(SCREEN, () => {
    if (!disposed) render();
  });
  image.colorSpace = THREE.SRGBColorSpace;
  const display = new THREE.ShaderMaterial({
    toneMapped: false,
    uniforms: { screen: { value: image }, power: { value: 0 }, reflection: { value: 0 } },
    vertexShader: `
      varying vec2 uvOnGlass;
      void main() {
        uvOnGlass = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      varying vec2 uvOnGlass;
      uniform sampler2D screen;
      uniform float power;
      uniform float reflection;
      void main() {
        float scan = mix(1.16, -.16, power);
        float reveal = smoothstep(scan - .11, scan + .04, uvOnGlass.y);
        float distanceFromScan = abs(uvOnGlass.y - scan);
        float edge = (1.0 - smoothstep(.002, .025, distanceFromScan)) * sin(power * 3.14159);
        float streak = 1.0 - smoothstep(.02, .38, abs(uvOnGlass.x * .8 + uvOnGlass.y * .45 - .6));
        vec3 content = texture2D(screen, uvOnGlass).rgb;
        vec3 darkGlass = vec3(.005, .012, .025);
        vec3 color = mix(darkGlass, content, reveal);
        color += vec3(.18, .46, .71) * edge * .3;
        color += vec3(.09, .16, .34) * streak * reflection;
        gl_FragColor = vec4(color, 1.0);
        #include <colorspace_fragment>
      }
    `,
  });

  const wireMaterial = new THREE.LineBasicMaterial({ color: "#a7c8fa", transparent: true });
  const frameMaterial = new THREE.MeshStandardMaterial({ color: "#4b5c77", metalness: 0.54, roughness: 0.32, transparent: true });
  const boardMaterial = new THREE.MeshStandardMaterial({ color: "#1d4551", metalness: 0.34, roughness: 0.46, transparent: true });
  const chipMaterial = new THREE.MeshStandardMaterial({ color: "#142431", metalness: 0.53, roughness: 0.33, emissive: "#316a99", emissiveIntensity: 0 });
  const trimMaterial = new THREE.MeshStandardMaterial({ color: "#4b8aa3", metalness: 0.4, roughness: 0.34 });
  const traceMaterial = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { visibility: { value: 0 }, head: { value: -0.5 }, powered: { value: 0 } },
    vertexShader: `
      varying float distanceFromChip;
      void main() {
        distanceFromChip = (abs(position.x) - .53) / 1.86;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      varying float distanceFromChip;
      uniform float visibility;
      uniform float head;
      uniform float powered;
      void main() {
        float offset = distanceFromChip - head;
        float wave = exp(-offset * offset * 82.0);
        float track = (1.0 - smoothstep(head - .28, head + .02, distanceFromChip)) * powered;
        vec3 ink = mix(vec3(.18, .47, .54), vec3(.48, .94, 1.0), max(wave, track));
        gl_FragColor = vec4(ink, visibility * mix(.43, 1.0, max(wave, track)));
      }
    `,
  });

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
  const chipset = box(1.21, 0.79, 0.19, 0.07, chipMaterial);
  chipset.position.z = 0.13;
  board.add(plate, chipset);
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
  // One draw for the paired terminals, regardless of board complexity.
  const contacts = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.095, 0.055, 0.026), trimMaterial, lite ? 16 : 28
  );
  const transform = new THREE.Matrix4();
  for (let index = 0; index < contacts.count; index++) {
    const column = Math.floor(index / 2);
    contacts.setMatrixAt(index, transform.makeTranslation((index % 2 ? 1 : -1) * (0.65 + column * 0.115),
      0.88 - (column % 3) * 0.14, 0.066));
  }
  board.add(contacts);
  face.add(box(5.56, 2.94, 0.13, 0.065, frameMaterial));
  const panel = new THREE.Mesh(new THREE.PlaneGeometry(5.31, 2.51), display);
  panel.position.set(0, 0.045, 0.069);
  face.add(panel);
  const statusLight = new THREE.MeshStandardMaterial({ color: "#315368", emissive: "#74dafc", emissiveIntensity: 0 });
  const led = box(0.42, 0.032, 0.018, 0.008, statusLight);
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
  const outlineBox = new THREE.BoxGeometry(5.59, 2.97, 0.28);
  const outline = new THREE.EdgesGeometry(outlineBox);
  outlineBox.dispose();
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
  const deckBox = new THREE.BoxGeometry(2.42, 0.16, 1.49);
  const deckSketch = new THREE.LineSegments(new THREE.EdgesGeometry(deckBox), wireMaterial);
  deckBox.dispose();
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
  const rim = new THREE.PointLight("#a796fe", 54, 15);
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
  let lastOpening = -1;
  let disposed = false;
  const render = () => { if (width && height && !document.hidden) renderer.render(scene, camera); };
  const lost = (event: Event) => { event.preventDefault(); onLost(); };
  canvas.addEventListener("webglcontextlost", lost);

  return {
    update(progress: number, nextWidth: number, nextHeight: number, opening: number) {
      const resized = nextWidth !== width || nextHeight !== height;
      if (resized) {
        width = nextWidth;
        height = nextHeight;
        const pixelBudget = software ? 680_000 : lite ? 950_000 : 1_500_000;
        const density = Math.min(window.devicePixelRatio || 1, software ? 0.85 : lite ? 1.15 : 1.5, Math.sqrt(pixelBudget / (width * height)));
        renderer.setDrawingBufferSize(width, height, density);
      }
      if (resized || opening !== lastOpening) {
        camera.setViewOffset(width, height, -width * opening / 2, 0, width, height);
        lastOpening = opening;
      }
      const build = smooth((progress - 0.14) / 0.24);
      const settle = smooth((progress - 0.50) / 0.35);
      const spread = build * (1 - settle);
      const orbit = Math.sin(smooth((progress - 0.08) / 0.78) * Math.PI);
      const circuitry = smooth((progress - 0.23) / 0.16) * (1 - smooth((progress - 0.43) / 0.14));
      const glass = smooth((progress - 0.53) / 0.13) * (1 - smooth((progress - 0.70) / 0.19));
      const current = smooth((progress - 0.34) / 0.22);
      const power = smooth((progress - 0.56) / 0.20);
      const closeUp = (2.85 * circuitry + 2.82 * glass) * (lite ? 0.6 : 1);
      const angle = lerp(0.37, -0.24, settle) + orbit * (lite ? 0.43 : 0.63) + 0.21 * circuitry - 0.30 * glass;
      const fit = Math.max(9.15, 8.45 / (camera.aspect * (1 - opening)));
      const distance = fit + spread * 1.45 - closeUp + (lite ? 0.35 : -0.85) * settle;
      camera.position.set(Math.sin(angle) * distance, lerp(1.88, 1.07, settle) + circuitry * 2.14 - glass * 0.29, Math.cos(angle) * distance);
      camera.lookAt(-0.48 * circuitry + 0.21 * glass, -0.21 + 0.39 * glass, 0);
      camera.rotateZ(-0.083 * circuitry + 0.044 * glass);
      light.intensity = 3.1 + circuitry * 1.22;
      light.position.set(-5 + 7.5 * settle, 5.7 - glass, 8);
      rim.position.x = 5 * (1 - 1.7 * settle);
      fill.intensity = 0.65 + 1.12 * glass + 0.75 * settle;
      model.rotation.z = -0.09 + 0.09 * settle;
      base.position.set(-0.88 * spread, -0.32 * spread, -0.24 - 1.56 * spread);
      const boardSeat = smooth((progress - 0.44) / 0.20);
      board.position.set(0, 0.16 * spread, -0.08 + 0.24 * spread - 0.27 * boardSeat * (1 - settle));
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
      display.uniforms.power.value = power;
      display.uniforms.reflection.value = 0.1 * (1 - settle) + glass * 0.33;
      traceMaterial.uniforms.visibility.value = boardMaterial.opacity * lerp(0.91, 0.35, settle);
      traceMaterial.uniforms.head.value = lerp(-0.36, 1.22, current);
      traceMaterial.uniforms.powered.value = 0.52 * current;
      chipMaterial.emissiveIntensity = current * lerp(0.67, 0.16, settle);
      statusLight.emissiveIntensity = 1.15 * power;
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
        if (object instanceof THREE.InstancedMesh) object.dispose();
        geometries.add(object.geometry);
        for (const material of Array.isArray(object.material) ? object.material : [object.material]) materials.add(material);
      });
      materials.forEach(material => {
        if ("map" in material && material.map instanceof THREE.Texture) material.map.dispose();
        material.dispose();
      });
      geometries.forEach(geometry => geometry.dispose());
      image.dispose();
      renderer.dispose();
    },
  };
}
