import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import day from "../../assets/orbit/daymap.jpg";
import night from "../../assets/orbit/nightmap.jpg";
import clouds from "../../assets/orbit/clouds.jpg";

export function buildGlobe(canvas, redraw) {
  const context = canvas.getContext("webgl2", { antialias: true, alpha: true });
  if (!context) return null;

  const renderer = new THREE.WebGLRenderer({ canvas, context, alpha: true });
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 20);
  camera.position.set(0, 1.8, 8);
  const controls = new OrbitControls(camera, canvas);
  controls.enablePan = false;
  controls.minZoom = 0.8;
  controls.maxZoom = 1.8;
  controls.rotateSpeed = 0.55;

  const loader = new THREE.TextureLoader();
  const maps = [day, night, clouds].map((url) => loader.load(url, redraw));
  const earth = new THREE.Mesh(
    new THREE.SphereGeometry(1, 128, 80),
    new THREE.ShaderMaterial({
      uniforms: {
        terrain: { value: maps[0] },
        lights: { value: maps[1] },
        weather: { value: maps[2] },
      },
      vertexShader: `
        varying vec3 surface;
        varying vec2 mapUV;
        void main() {
          surface = mat3(modelMatrix) * normal;
          mapUV = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
        }
      `,
      fragmentShader: `
        varying vec3 surface;
        varying vec2 mapUV;
        uniform sampler2D terrain, lights, weather;
        void main() {
          vec3 n = normalize(surface);
          float sun = dot(n, normalize(vec3(-1., .74, -.06)));
          float daylight = smoothstep(-.18, .26, sun);
          float rim = pow(1. - max(0., dot(n, normalize(cameraPosition))), 3.);
          vec3 land = texture2D(terrain, mapUV).rgb;
          vec3 cities = texture2D(lights, mapUV).rgb;
          float cloud = texture2D(weather, mapUV).r;
          vec3 dayColor = mix(land, vec3(.98, .98, 1.), cloud * .86);
          vec3 nightColor = cities * 1.45 + land * vec3(.05, .09, .16) + cloud * .07;
          vec3 color = mix(nightColor, dayColor * sqrt(max(.12, sun)), daylight);
          color += vec3(.18, .52, .98) * (.24 + daylight) * rim;
          gl_FragColor = vec4(color, 1.);
        }
      `,
    }),
  );
  scene.add(earth);

  // A partially transparent back face creates a fine halo outside the horizon.
  const atmosphere = new THREE.Mesh(
    new THREE.SphereGeometry(1.055, 128, 80),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: `
        varying float intensity;
        void main() {
          float edge = abs(dot(normal, normalize(cameraPosition)));
          intensity = pow(edge / .32, 6.) * (.55 - normal.x * .3 + normal.y * .2);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
        }
      `,
      fragmentShader: `
        varying float intensity;
        void main() { gl_FragColor = vec4(.16, .52, 1., intensity); }
      `,
    }),
  );
  scene.add(atmosphere);

  // Keep the camera inside the star field so no stars cross in front of Earth.
  const stars = Array.from({ length: 18000 }, () =>
    new THREE.Vector3().randomDirection().multiplyScalar(10),
  );
  scene.add(
    new THREE.Points(
      new THREE.BufferGeometry().setFromPoints(stars),
      new THREE.PointsMaterial({
        color: 0xa6b3cc,
        size: 1.7,
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
      }),
    ),
  );

  // The far side of the path is dashed and only drawn where the planet occludes it.
  const track = new THREE.Group();
  const circle = new THREE.EllipseCurve(0, 0, 1, 1).getPoints(320);
  const farSide = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(circle),
    new THREE.LineDashedMaterial({
      color: 0xff9966,
      transparent: true,
      opacity: 0.55,
      dashSize: 0.022,
      gapSize: 0.02,
      depthFunc: THREE.GreaterDepth,
      depthWrite: false,
    }),
  );
  farSide.computeLineDistances();
  track.add(
    farSide,
    new THREE.Mesh(
      new THREE.TorusGeometry(1, 0.0031, 8, 320),
      new THREE.MeshBasicMaterial({ color: 0xff7032 }),
    ),
  );
  scene.add(track);

  function resize() {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(w, h, false);
    const unit = 1.43 / Math.min(w, h);
    camera.left = -(camera.right = w * unit);
    camera.bottom = -(camera.top = h * unit);
    camera.updateProjectionMatrix();
    redraw();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  controls.addEventListener("change", redraw);

  function rotate(event) {
    const angle = new THREE.Spherical().setFromVector3(camera.position);
    switch (event.key) {
      case "ArrowLeft":
        angle.theta += 0.12;
        break;
      case "ArrowRight":
        angle.theta -= 0.12;
        break;
      case "ArrowUp":
        angle.phi += 0.12;
        break;
      case "ArrowDown":
        angle.phi -= 0.12;
        break;
      case "+":
      case "=":
        camera.zoom = Math.min(controls.maxZoom, camera.zoom * 1.1);
        break;
      case "-":
        camera.zoom = Math.max(controls.minZoom, camera.zoom / 1.1);
        break;
      default:
        return;
    }
    event.preventDefault();
    camera.position.setFromSpherical(angle.makeSafe());
    camera.updateProjectionMatrix();
    controls.update();
    redraw();
  }
  canvas.addEventListener("keydown", rotate);
  return {
    draw(plane, radius, spin, position) {
      track.setRotationFromEuler(plane);
      track.scale.setScalar(radius);
      earth.rotation.y = spin;
      renderer.render(scene, camera);
      const projected = position.clone().multiplyScalar(radius).project(camera);
      const behind =
        position.dot(camera.position) < 0 &&
        position.clone().cross(camera.position).length() * radius < camera.position.length();
      return { x: (1 + projected.x) / 2, y: (1 - projected.y) / 2, behind };
    },
    reset: () => controls.reset(),
    dispose() {
      observer.disconnect();
      canvas.removeEventListener("keydown", rotate);
      controls.dispose();
      maps.forEach((map) => map.dispose());
      scene.traverse((obj) => {
        obj.geometry?.dispose();
        obj.material?.dispose();
      });
      renderer.dispose();
    },
  };
}
