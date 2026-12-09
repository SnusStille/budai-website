import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { lerp, smooth } from "@/lib/experience/timeline";

/** A physical study of the real BudAI workspace: enclosure, logic board, display. */
export function createPrototypeScene(canvas: HTMLCanvasElement, onLost: () => void, onTexture: () => void, sv: boolean) {
  const lite = window.innerWidth <= 900;
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: !lite, powerPreference: "low-power" });
  const gl = renderer.getContext();
  const debug = gl.getExtension("WEBGL_debug_renderer_info");
  const software = debug && /swiftshader|llvmpipe|software/i.test(String(gl.getParameter(debug.UNMASKED_RENDERER_WEBGL)));
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.24;
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2("#112732", 0.048);
  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 65);
  const image = new THREE.TextureLoader().load(
    `/budai-playground-plan-${sv ? "sv" : "en"}.webp`,
    () => { if (!disposed) onTexture(); },
    undefined,
    () => { if (!disposed) onLost(); },
  );
  image.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), lite ? 2 : 8);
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
        vec3 content = texture2D(screen, uvOnGlass).rgb * 1.22;
        vec3 darkGlass = vec3(.005, .012, .025);
        vec3 color = mix(darkGlass, content, reveal);
        color += vec3(.18, .46, .71) * edge * .3;
        color += vec3(.09, .16, .34) * streak * reflection;
        gl_FragColor = vec4(color, 1.0);
        #include <colorspace_fragment>
      }
    `,
  });

  const wireMaterial = new THREE.LineBasicMaterial({ color: "#c5e9f4", transparent: true });
  const frameMaterial = new THREE.MeshStandardMaterial({ color: "#5c7483", metalness: 0.61, roughness: 0.29, transparent: true });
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
  const panel = new THREE.Mesh(new THREE.PlaneGeometry(5.31, 2.64), display);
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

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(56, 56), new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { sweep: { value: 0 }, glow: { value: 0 } },
    vertexShader: `
      varying vec2 roomPosition;
      void main() {
        roomPosition = position.xy;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      varying vec2 roomPosition;
      uniform float sweep;
      uniform float glow;
      void main() {
        vec2 tile = abs(fract(roomPosition + .5) - .5);
        vec2 derivative = max(fwidth(roomPosition), vec2(.001));
        vec2 lines = 1.0 - smoothstep(derivative * .2, derivative * .84, tile);
        float grid = max(lines.x, lines.y) * (1.0 - smoothstep(.16, .64, max(derivative.x, derivative.y)));
        vec2 lamp = (roomPosition + vec2(sweep, .4)) * vec2(.16, .255);
        float light = exp(-dot(lamp, lamp));
        float fade = 1.0 - smoothstep(4.0, 23.0, length(roomPosition));
        vec3 color = mix(vec3(.105, .21, .265), vec3(.38, .68, .75), light * (.14 + glow * .32) + grid * .24);
        gl_FragColor = vec4(color, fade * (.23 + light * .38 + grid * .19));
      }
    `,
  }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -2.085;
  floor.renderOrder = -2;
  scene.add(floor, new THREE.HemisphereLight("#d0e9fa", "#183c42", 1.34));
  const light = new THREE.DirectionalLight("#d1efff", 3.1);
  light.position.set(-5, 6, 8);
  scene.add(light);
  const rim = new THREE.PointLight("#79cbff", 72, 17);
  rim.position.set(5, 0.7, -3);
  scene.add(rim);
  const fill = new THREE.DirectionalLight("#98fff3", 0.7);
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

  // Three light strips set the room’s scale. The right-hand strip passes
  // behind the object on approach, while the near pair moves faster in frame.
  const architecture: THREE.Vector3[] = [];
  for (const [x, z, height] of [[-8.6, -8.7, 5.8], [7, -6.2, 4.9], [6.8, 3.8, 0.16], [-7.3, 5.2, 0.13]]) {
    architecture.push(
      new THREE.Vector3(x, -2.035 + height, z), new THREE.Vector3(x, -2.035, z),
      new THREE.Vector3(x, -2.035, z), new THREE.Vector3(x * 0.64, -2.035, z),
    );
  }
  const architectureInk = new THREE.LineBasicMaterial({ color: "#77aebd", transparent: true, depthWrite: false, opacity: 0.35 });
  scene.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(architecture), architectureInk));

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
  shadow.renderOrder = -1;
  scene.add(shadow);

  let width = 0;
  let height = 0;
  let disposed = false;
  const render = () => { if (width && height && !document.hidden) renderer.render(scene, camera); };
  const lost = (event: Event) => { event.preventDefault(); onLost(); };
  canvas.addEventListener("webglcontextlost", lost);

  return {
    update(progress: number, nextWidth: number, nextHeight: number, wide: boolean) {
      const resized = nextWidth !== width || nextHeight !== height;
      if (resized) {
        width = nextWidth;
        height = nextHeight;
        const pixelBudget = software ? 850_000 : lite ? 850_000 : 1_650_000;
        const density = Math.min(window.devicePixelRatio || 1, software ? 1 : lite ? 1.15 : 1.48, Math.sqrt(pixelBudget / (width * height)));
        renderer.setDrawingBufferSize(width, height, density);
      }
      const build = smooth((progress - 0.14) / 0.24);
      const settle = smooth((progress - 0.50) / 0.35);
      const spread = build * (1 - settle);
      const approach = smooth((progress - 0.07) / 0.35);
      const orbit = approach * (1 - smooth((progress - 0.43) / 0.48));
      const circuitry = smooth((progress - 0.21) / 0.17) * (1 - smooth((progress - 0.46) / 0.17));
      const glass = smooth((progress - 0.48) / 0.15) * (1 - smooth((progress - 0.68) / 0.19));
      const current = smooth((progress - 0.34) / 0.22);
      const power = smooth((progress - 0.58) / 0.22);
      const aspect = width / height;
      const offsetX = wide ? lerp(0.22, 0.044, approach) - settle * 0.013 : 0.024 * circuitry;
      camera.setViewOffset(width, height, -width * offsetX, height * (wide ? 0.074 : lerp(0.205, 0.07, approach)), width, height);
      const distance = wide
        ? 12.6 - 4.95 * approach + 1.75 * settle - 0.9 * glass + Math.max(0, 1.5 - aspect) * 2.7
        : Math.max(9.7, 9.48 / aspect) + 2.0 * (1 - approach) - 0.7 * circuitry + 0.32 * settle;
      const angle = lerp(0.38, -0.115, settle) + orbit * (wide ? 0.48 : 0.31) - 0.23 * glass;
      camera.position.set(Math.sin(angle) * distance, lerp(1.57, 0.64, settle) + circuitry * 2.18 - glass * 0.53, Math.cos(angle) * distance);
      camera.lookAt(-0.26 * circuitry + 0.18 * glass, -0.30 - settle * .19, 0);
      camera.rotateZ(-0.065 * circuitry + 0.028 * glass);
      light.intensity = 2.35 + circuitry * 2.55 + power * 0.85;
      light.position.set(-6 + 8.3 * settle + 2.8 * glass, 4.5 + circuitry * 2.6, 6 - circuitry * 2.5);
      rim.position.set(6 - 9 * settle, 0.7 + circuitry * 1.7, -3);
      rim.intensity = 50 + 35 * circuitry + 22 * power;
      fill.intensity = 0.53 + 0.85 * glass + 0.91 * settle;
      model.rotation.z = -0.065 + 0.065 * settle;
      base.position.set(-1.05 * spread, -0.38 * spread, -0.24 - 1.76 * spread);
      const boardSeat = smooth((progress - 0.44) / 0.20);
      board.position.set(0, 0.16 * spread, -0.08 + 0.24 * spread - 0.27 * boardSeat * (1 - settle));
      face.position.set(1.12 * spread, 0.66 * spread, 0.08 + 2.16 * spread);
      face.rotation.y = -0.45 * spread;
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
      floor.material.uniforms.sweep.value = lerp(-2.6, 0.4, approach);
      floor.material.uniforms.glow.value = Math.max(circuitry, power);
      architectureInk.opacity = .24 + .22 * circuitry;
      floorMaterial.opacity = lerp(0.5, 0.24, settle);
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
