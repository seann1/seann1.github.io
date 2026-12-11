import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import Lenis from '@studio-freight/lenis';

import { initVimeoSketch } from './js/videoSketch.js';

const canvasElm = document.getElementById('threeCanMain');
const renderer = new THREE.WebGLRenderer({ canvas: canvasElm, alpha: true });
import SVGComponent from './Components/SVGComponent';

import vertexShader from './shaders/snLogo/vertex.glsl?raw';
import fragmentShader from './shaders/snLogo/fragment.glsl?raw';
import particleVertexShader from './shaders/snParticles/vertex.glsl?raw';
import particleFragmentShader from './shaders/snParticles/fragment.glsl?raw';

let threeFraction = 0;
let videoFraction = 0;

initVimeoSketch().then(() => {
    videoFraction = 1;
    updateCombinedProgress();
    console.log('sketchLoaded');
});

let model;

const lenis = new Lenis({
    duration: 1.7, // Adjust the duration for smoothness
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), // Custom easing function
    smooth: true,
});

function raf(time) {
    lenis.raf(time);
    requestAnimationFrame(raf);
}

requestAnimationFrame(raf);

const camera = new THREE.PerspectiveCamera(
    60, // fov
    canvasElm.getBoundingClientRect().width /
        canvasElm.getBoundingClientRect().height, // aspect
    0.1, // near
    1000 // far
);

// Add this near the top, after your scene/camera setup
let mouse = { x: 0, y: 0 };
let targetRotation = { x: 0, y: 0 };

const isTouchDevice = window.matchMedia('(pointer: coarse)').matches;

if (!isTouchDevice) {
    // Desktop: drive tilt with mouse
    window.addEventListener('mousemove', (e) => {
        // Normalize to -1 .. 1
        mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
        mouse.y = (e.clientY / window.innerHeight) * 2 - 1;
    });
} else {
    // Mobile: drive tilt with gyroscope
    const TILT_RANGE = 30; // degrees of device tilt that map to full ±1

    const attachGyroscope = () => {
        window.addEventListener('deviceorientation', (e) => {
            // gamma = left/right tilt (-90 to 90), beta = front/back tilt (-180 to 180)
            const gamma = e.gamma ?? 0; // left/right → X axis
            const beta = e.beta ?? 0; // front/back → Y axis

            mouse.x = Math.max(-1, Math.min(1, gamma / TILT_RANGE));
            mouse.y = Math.max(-1, Math.min(1, (beta - 45) / TILT_RANGE)); // offset by 45° for natural hold angle
        });
    };

    // iOS 13+ requires a user-gesture permission request
    if (
        typeof DeviceOrientationEvent !== 'undefined' &&
        typeof DeviceOrientationEvent.requestPermission === 'function'
    ) {
        console.log('button');
        // Create a small tap-to-enable button that auto-dismisses
        const btn = document.createElement('button');
        btn.textContent = 'Enable Motion';
        btn.style.cssText = `
            position: fixed; bottom: 24px; left: 50%; transform: translateX(-50%);
            z-index: 9999; padding: 10px 22px; border-radius: 999px;
            background: rgba(0,0,0,0.7); color: #fff; border: none;
            font-size: 14px; cursor: pointer;
        `;
        document.body.appendChild(btn);

        btn.addEventListener('click', () => {
            DeviceOrientationEvent.requestPermission()
                .then((state) => {
                    if (state === 'granted') attachGyroscope();
                })
                .catch(console.error)
                .finally(() => btn.remove());
        });
    } else {
        // Android / older iOS — no permission needed
        attachGyroscope();
    }
}

window.onload = function () {
    setTimeout(() => {
        document.getElementById('loading-screen').style.display = 'none';
    }, '50');
    // renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
};

// ASCII --------------------------------------------------------

function updateSize() {
    const rect = canvasElm.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height || 1;

    renderer.setSize(width, height, false);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    camera.aspect = width / height;
    camera.updateProjectionMatrix();
}

// Initial sizing
updateSize();

const shaderMaterial = new THREE.ShaderMaterial({
    vertexShader,
    fragmentShader,
    uniforms: {
        uBaseColor: { value: new THREE.Color(0x3a3a3a) },
        uLightDir: { value: new THREE.Vector3(5, 5, 5).normalize() },
        uLightColor: { value: new THREE.Color(1, 1, 1) },
        uRimStrength: { value: 1.5 },
        uPalette: { value: 1 }, // logo color by height: 0 = rainbow, 1 = background sketch colors
        uTime: { value: 0 },
        uNoiseStrength: { value: 0.15 }, // how far the terraces push out
        uNoiseSpeed: { value: 0.15 }, // how fast the noise drifts: lower = slower (was 0.3)
        uSteps: { value: 6.0 }, // terrace levels per unit of height: higher = more, thinner steps
        uNoiseFrequency: { value: 3.5 }, // animated in animate(); see there
        uNoiseFrequency2: { value: 1.8 }, // where bumps appear: lower = bigger patches
    },
});
const ui = document.getElementById('loader-ui');
const loaderPercent = document.getElementById('loader-percent');
///////////////
function setProgress(pct) {
    ui.style.width = pct + '%';
    loaderPercent.innerText = pct + '%';
    // ui.percent.textContent = pct + '%';
}

function updateCombinedProgress() {
    const pct = Math.round(threeFraction * 50 + videoFraction * 50);
    setProgress(pct);
    if (pct >= 100) {
        setTimeout(() => {
            document.getElementById('loading-screen').style.display = 'none';
        }, 300);
    }
}
// Create a LoadingManager and wire it to the UI
const manager = new THREE.LoadingManager();
manager.onStart = (url, itemsLoaded, itemsTotal) => {
    threeFraction = itemsTotal ? itemsLoaded / itemsTotal : 0;
    updateCombinedProgress();
};
manager.onProgress = (url, itemsLoaded, itemsTotal) => {
    threeFraction = itemsTotal ? itemsLoaded / itemsTotal : 0;
    updateCombinedProgress();
};
manager.onLoad = () => {
    threeFraction = 1;
    updateCombinedProgress();
};
manager.onError = (url) => {
    console.error('Loading error:', url);
    // hide UI on fatal error to avoid blocking the app
    // hideProgressUI();
};
///////////////////

const loader = new GLTFLoader(manager);
const modelUrl = new URL('./models/sn-logo-qf.glb', import.meta.url);
let mixer; // <-- animation mixer
const target = new THREE.Vector3(0, 0, 0);
const baseCamPos = new THREE.Vector3(0, 0, 1.2); // x must be 0 or the logo sits off-center

loader.load(
    modelUrl.href,
    (gltf) => {
        model = gltf.scene;
        scene.add(model);

        mixer = new THREE.AnimationMixer(model);
        model.traverse((child) => {
            if (child.isMesh) {
                child.material = shaderMaterial;
                child.rotation.x = 0;
            }
        });
        // --- Frame the model automatically ---
        const box = new THREE.Box3().setFromObject(model);
        const size = new THREE.Vector3();
        const center = new THREE.Vector3();
        box.getSize(size);
        box.getCenter(center);

        // Compute ideal camera distance based on model size
        const maxDim = Math.max(size.x, size.y, size.z);
        const fov = camera.fov * (Math.PI / 180);
        let cameraZ = maxDim / (2 * Math.tan(fov / 2));

        // camera.position.set(baseCamPos);
        // camera.lookAt(target);
    },
    undefined,
    (error) => {
        console.error('Error loading GLB:', error);
    }
);

// const canvas = document.getElementById('threeCan');
const scene = new THREE.Scene();

// Ambient light - base illumination so nothing is pitch black
const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
scene.add(ambientLight);

// Directional light - main light source (like the sun)
const dirLight = new THREE.DirectionalLight(0xffffff, 2);
dirLight.position.set(5, 5, 5);
scene.add(dirLight);

// Optional: fill light from the opposite side to soften shadows
const fillLight = new THREE.DirectionalLight(0xffffff, 0.5);
fillLight.position.set(-5, -2, -5);
scene.add(fillLight);

// Optional: point light for a localized glow effect
const pointLight = new THREE.PointLight(0xffffff, 2, 10);
pointLight.position.set(0, 2, 2);
scene.add(pointLight);

camera.position.copy(baseCamPos); // Basic starting position
scene.add(camera);
const clock = new THREE.Clock();

// --- Firefly Particle System ---
const SHOW_PARTICLES = false; // set to true to bring the firefly particles back
const FIREFLY_COUNT = 150;

const fireflyGeo = new THREE.BufferGeometry();
const fireflyPositions = new Float32Array(FIREFLY_COUNT * 3);
const fireflySeeds = new Float32Array(FIREFLY_COUNT * 3); // random offsets per particle

for (let i = 0; i < FIREFLY_COUNT; i++) {
    // Spread particles in a volume slightly in front of the logo (z ~ 0.2 to 0.6)
    fireflyPositions[i * 3 + 0] = (Math.random() - 0.5) * 0.6; // x: ±0.4
    fireflyPositions[i * 3 + 1] = (Math.random() - 0.5) * 0.6 + 0.2; // y: ±0.3
    fireflyPositions[i * 3 + 2] = Math.random() * 0.4 + 0.15; // z: 0.15 – 0.55

    // Unique seed per particle for staggered animation
    fireflySeeds[i * 3 + 0] = Math.random() * Math.PI * 2; // phase offset
    fireflySeeds[i * 3 + 1] = 0.4 + Math.random() * 0.5; // rise speed multiplier
    fireflySeeds[i * 3 + 2] = Math.random() * Math.PI * 2; // drift phase
}

fireflyGeo.setAttribute(
    'position',
    new THREE.BufferAttribute(fireflyPositions, 3)
);
fireflyGeo.setAttribute('aSeed', new THREE.BufferAttribute(fireflySeeds, 3));

const fireflyMaterial = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    // normal (not additive) blending so the palette colors show true on the
    // gray background; additive washes yellow to white and hides dark purple
    blending: THREE.NormalBlending,
    uniforms: {
        uTime: { value: 0 },
        uSize: { value: 18.0 * window.devicePixelRatio },
        uMouse: { value: new THREE.Vector2(0, 0) },
        uLogoMatrix: { value: new THREE.Matrix4() },
    },
    vertexShader: particleVertexShader,
    fragmentShader: particleFragmentShader,
});

// Track mouse only on non-touch devices
const smoothMouse = new THREE.Vector2(0, 0);
const targetMouse = new THREE.Vector2(0, 0);

if (window.matchMedia('(pointer: fine)').matches) {
    window.addEventListener('mousemove', (e) => {
        // Convert screen coords to world-space XZ plane coords
        targetMouse.x = (e.clientX / window.innerWidth - 0.5) * 2.0;
        targetMouse.y = (e.clientY / window.innerHeight - 0.5) * -2.0;
    });
}

const fireflies = new THREE.Points(fireflyGeo, fireflyMaterial);
fireflies.visible = SHOW_PARTICLES; // hidden particles aren't drawn at all
scene.add(fireflies);
/// END FIREFLIES

window.addEventListener('resize', () => {
    updateSize();
});

// const clock = new THREE.Clock();

function animate() {
    requestAnimationFrame(animate);
    const elapsedTime = clock.getElapsedTime();
    shaderMaterial.uniforms.uTime.value = elapsedTime;
    fireflyMaterial.uniforms.uTime.value = elapsedTime;

    // Lerp for smooth lag effect
    smoothMouse.lerp(targetMouse, 0.005);
    fireflyMaterial.uniforms.uMouse.value.copy(smoothMouse);

    // Oscillate between 2 and 5 (lower = bigger, more zoomed-in spots)
    shaderMaterial.uniforms.uNoiseFrequency.value =
        3.5 + Math.sin(elapsedTime * 0.1) * 1.5;

    const delta = clock.getDelta();
    if (mixer) {
        mixer.update(delta);
    }

    // Smoothly lerp toward mouse position
    if (model) {
        const tiltStrength = 0.9; // max radians of tilt
        const lerpSpeed = 0.05; // 0 = no movement, 1 = instant

        targetRotation.x = mouse.y * tiltStrength;
        targetRotation.y = mouse.x * tiltStrength;

        // Lerp current rotation toward target
        // Keep your existing Math.PI / 2 X offset by adding to it
        model.rotation.x = THREE.MathUtils.lerp(
            model.rotation.x,
            Math.PI / 2 + targetRotation.x,
            lerpSpeed
        );
        model.rotation.y = THREE.MathUtils.lerp(
            model.rotation.y,
            targetRotation.y,
            lerpSpeed
        );
        // Keep particle spawn points locked to the logo's current orientation
        model.updateWorldMatrix(true, false);
        fireflyMaterial.uniforms.uLogoMatrix.value.copy(model.matrixWorld);
    }
    renderer.render(scene, camera);
    // effect.render(scene, camera);
}
animate();
