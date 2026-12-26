import * as THREE from "three";
import moon from "../../assets/orbit/moon.webp";
import mars from "../../assets/orbit/mars.webp";
import saturn from "../../assets/orbit/saturn.webp";
import rings from "../../assets/orbit/rings.png";

// The map stays in the planet's local space while the sun stays in world space.
const vertexShader = `
  varying vec2 tex;
  varying vec3 surface;
  void main() {
    surface = normalMatrix * normal;
    tex = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
  }
`;
const fragmentShader = `
  varying vec2 tex;
  varying vec3 surface;
  uniform sampler2D terrain;
  uniform vec3 sunlight, rimColor;
  uniform float opacity, relief;
  void main() {
    vec3 rock = texture2D(terrain,tex).rgb;
    vec3 n = normalize(surface);
    float day = dot(n,sunlight);
    float horizon = pow(1.-max(n.z,0.), 3.);
    // Directional relief from the high-frequency detail in the surface maps.
    float slope = (texture2D(terrain,tex + vec2(.0006,-.001)).r - rock.r) * relief;
    float diffuse = sqrt(clamp(day + slope * smoothstep(-.18,.12,day),0.,1.));
    vec3 color = rock * (diffuse * 1.22 + vec3(.04,.05,.08));
    color += rimColor * horizon * (.10 + max(day,0.));
    gl_FragColor = vec4(color, opacity);
  }
`;

const worlds = {
  moon: {
    map: moon,
    light: [-0.82, 0.7, 0.23],
    rim: [0.24, 0.41, 0.75],
    relief: 2.6,
    spin: -1.28,
    tilt: 0.21,
  },
  mars: { map: mars, light: [-0.9, 0.7, -0.28], rim: [1, 0.31, 0.1], relief: 1, spin: 1.4, tilt: -0.25 },
  saturn: {
    map: saturn,
    light: [-0.95, 0.62, 0.3],
    rim: [0.52, 0.36, 0.21],
    relief: 0,
    spin: 0,
    tilt: 0.32,
  },
};

export function createPlanets(canvas, names, invalidate, onReady) {
  const context = canvas.getContext("webgl2", { alpha: true, antialias: true });
  if (!context) return null;
  const renderer = new THREE.WebGLRenderer({ canvas, context, alpha: true });
  const scene = new THREE.Scene();
  // Position each planet in logical pixels. The flight controller computes depth
  // and perspective, so very wide screens never distort a sphere near the edge.
  const camera = new THREE.OrthographicCamera(0, 1, 0, -1, 1, 20000);
  camera.position.z = 10000;
  const geometry = new THREE.SphereGeometry(1, 128, 88);
  const loader = new THREE.TextureLoader();
  const textures = [];
  function load(url, onLoad = () => {}) {
    const texture = loader.load(url, () => {
      onLoad();
      invalidate();
    });
    textures.push(texture);
    return texture;
  }

  const bodies = names.map((name, index) => {
    const config = worlds[name];
    const group = new THREE.Group();
    const opacity = { value: 1 };
    const surface = new THREE.Mesh(
      geometry,
      new THREE.ShaderMaterial({
        uniforms: {
          terrain: {
            value: load(config.map, () => {
              surface.visible = true;
              onReady(index);
            }),
          },
          sunlight: { value: new THREE.Vector3(...config.light).normalize() },
          rimColor: { value: config.rim },
          relief: { value: config.relief },
          opacity,
        },
        vertexShader,
        fragmentShader,
        transparent: true,
      }),
    );
    surface.visible = false;
    group.add(surface);
    group.rotation.z = config.tilt;
    if (name === "saturn") {
      group.rotation.x = 0.32;
      group.rotation.order = "ZXY";
      surface.scale.y = 0.92;
      const ringGeometry = new THREE.RingGeometry(1.15, 2.32, 256, 2);
      const { position, uv } = ringGeometry.attributes;
      for (let i = 0; i < position.count; i++) {
        const radius = Math.hypot(position.getX(i), position.getY(i));
        uv.setXY(i, (radius - 1.15) / 1.17, 0.5);
      }
      const ring = new THREE.Mesh(
        ringGeometry,
        new THREE.ShaderMaterial({
          uniforms: { terrain: { value: load(rings) }, opacity },
          vertexShader: `
          varying vec2 tex, local;
          void main() {
            tex=uv; local=position.xy;
            gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
          }`,
          fragmentShader: `
          varying vec2 tex, local;
          uniform sampler2D terrain;
          uniform float opacity;
          void main() {
            vec4 ring=texture2D(terrain, tex);
            float shade = smoothstep(-.65,.35,local.y) * smoothstep(.6,1.5,local.x);
            gl_FragColor = vec4(ring.rgb * (1.-.89*shade), ring.a * opacity);
          }`,
          transparent: true,
          side: THREE.DoubleSide,
          depthWrite: false,
        }),
      );
      ring.rotation.x = -Math.PI / 2;
      ring.renderOrder = 1;
      group.add(ring);
    }
    scene.add(group);
    return { group, surface, opacity, config };
  });
  return {
    resize(w, h, ratio) {
      renderer.setPixelRatio(ratio);
      renderer.setSize(w, h, false);
      camera.right = w;
      camera.bottom = -h;
      camera.updateProjectionMatrix();
    },
    paint(positions) {
      bodies.forEach(({ group, surface, opacity, config }, i) => {
        const { x, y, r, angle, alpha } = positions[i];
        group.visible = alpha > 0.001;
        if (!group.visible) return;
        group.position.set(x, -y, 0);
        group.scale.setScalar(r);
        surface.rotation.y = config.spin + angle;
        opacity.value = alpha;
      });
      renderer.render(scene, camera);
    },
    dispose() {
      textures.forEach((map) => map.dispose());
      scene.traverse((item) => {
        item.material?.dispose();
        if (item.geometry !== geometry) item.geometry?.dispose();
      });
      geometry.dispose();
      renderer.dispose();
    },
  };
}
