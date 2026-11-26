import * as THREE from "three";
import { FontLoader } from "three/addons/loaders/FontLoader.js";
import { TextGeometry } from "three/addons/geometries/TextGeometry.js";
const camera_fov = 90;
const camera_ratio = 1;
const camera_near = 0.1;
const camera_far = 1000;
const color = 0xffffff;
const text = "Renda";
const renderer_size = 500;
//Scene and camera
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(camera_fov, camera_ratio, camera_near, camera_far);
//Renderer
const renderer = new THREE.WebGLRenderer();
renderer.setSize(renderer_size, renderer_size);
document.body.appendChild(renderer.domElement);
//The object ¯\_(ツ)_/¯
const fonturl = new URL("three/examples/fonts/helvetiker_bold.typeface.json", import.meta.url).href;
const fontLoader = new FontLoader();
const font = await fontLoader.loadAsync(fonturl);
const geometry = new TextGeometry("TEST", {
    font: font,
    size: 1,
    depth: 5,
    curveSegments: 12,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.03,
    bevelSegments: 2,
});
geometry.computeBoundingBox();
geometry.center();
const material = new THREE.MeshBasicMaterial({ color: color, wireframe: true });
const wiretext = new THREE.Mesh(geometry, material);
scene.add(wiretext);
camera.position.z = 6;
function animate(time) {
    wiretext.rotation.x = time / 2000;
    wiretext.rotation.y = time / 1000;
    renderer.render(scene, camera);
}
renderer.setAnimationLoop(animate);
