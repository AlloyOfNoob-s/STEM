import * as THREE from "three";
import { FontLoader } from "three/addons/loaders/FontLoader.js";
import { TextGeometry } from "three/addons/geometries/TextGeometry.js";

const camera_fov = 90;
const camera_ratio = 1;
const camera_near = 0.1;
const camera_far = 1000;
const color = 0xffffff;
const text = "STEM";

const frontOpacity = 1.0;
const backOpacity = 0.5;

const targetFps = 144; // change to 30 if your PC still runs hot
const frameInterval = 1000 / targetFps;
let lastFrameTime = 0;

const renderer_size = document.getElementById("layout")?.clientWidth;
if (renderer_size === undefined) throw new Error("Renderer size is undefined");

//Scene and camera
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(
	camera_fov,
	camera_ratio,
	camera_near,
	camera_far,
);

camera.position.z = 2.8;

//Renderer
const renderer = new THREE.WebGLRenderer({ antialias: true});
const dom = renderer.domElement;
renderer.setSize(renderer_size, renderer_size);
renderer.domElement.id = "renda";
document.querySelector("#layout")?.prepend(renderer.domElement);

//The object ¯\_(ツ)_/¯
const fontLoader = new FontLoader();
const font = await fontLoader.loadAsync("fonts/Gugi-Regular.json");
const letterColors = [0x1982c4, 0x8ac926, 0xffca3a, 0xff595e]; // one color per character in "STEM"

const vA = new THREE.Vector3();
const vB = new THREE.Vector3();
const vC = new THREE.Vector3();
const cb = new THREE.Vector3();
const ab = new THREE.Vector3();
const keyOf = (v: THREE.Vector3) =>
	`${Math.round(v.x * 1000)},${Math.round(v.y * 1000)},${Math.round(v.z * 1000)}`;

function buildLetterEdges(
	char: string,
	letterColor: number,
	size: number,
): THREE.LineSegments {
	const charGeo = new TextGeometry(char, {
		font: font,
		size: size,
		depth: 0.2,
		curveSegments: 12,
	});

	const charPos = charGeo.getAttribute("position");
	const charIndex = charGeo.getIndex();
	const charTriCount = charIndex ? charIndex.count / 3 : charPos.count / 3;

	const localNormalZ = new Map<string, number>();

	for (let i = 0; i < charTriCount; i++) {
		const i0 = charIndex ? charIndex.getX(i * 3) : i * 3;
		const i1 = charIndex ? charIndex.getX(i * 3 + 1) : i * 3 + 1;
		const i2 = charIndex ? charIndex.getX(i * 3 + 2) : i * 3 + 2;

		vA.fromBufferAttribute(charPos, i0);
		vB.fromBufferAttribute(charPos, i1);
		vC.fromBufferAttribute(charPos, i2);

		cb.subVectors(vC, vB);
		ab.subVectors(vA, vB);
		cb.cross(ab).normalize();

		for (const pt of [vA, vB, vC]) {
			const k = keyOf(pt);
			const prev = localNormalZ.get(k);
			if (prev === undefined || Math.abs(cb.z) > Math.abs(prev)) {
				localNormalZ.set(k, cb.z);
			}
		}
	}

	const charEdges = new THREE.EdgesGeometry(charGeo, 20);
	const edgePos = charEdges.getAttribute("position");
	const alphas = new Float32Array(edgePos.count);
	const tmpPt = new THREE.Vector3();

	for (let i = 0; i < edgePos.count; i++) {
		tmpPt.fromBufferAttribute(edgePos, i);
		const nz = localNormalZ.get(keyOf(tmpPt)) ?? 0;
		const t = THREE.MathUtils.clamp((nz + 0.25) / 0.5, 0, 1);
		alphas[i] = THREE.MathUtils.lerp(backOpacity, frontOpacity, t);
	}

	charEdges.setAttribute("aAlpha", new THREE.BufferAttribute(alphas, 1));

	const mat = new THREE.LineBasicMaterial({
		color: letterColor,
		transparent: true,
		depthWrite: false,
	});

	mat.onBeforeCompile = (shader) => {
		shader.vertexShader = shader.vertexShader
			.replace(
				"#include <common>",
				`#include <common>
				attribute float aAlpha;
				varying float vAlpha;`,
			)
			.replace(
				"#include <begin_vertex>",
				`#include <begin_vertex>
				vAlpha = aAlpha;`,
			);

		shader.fragmentShader = shader.fragmentShader
			.replace(
				"#include <common>",
				`#include <common>
				varying float vAlpha;`,
			)
			.replace(
				"#include <colorspace_fragment>",
				`gl_FragColor.a *= vAlpha;
				#include <colorspace_fragment>`,
			);
	};

	charGeo.dispose();
	return new THREE.LineSegments(charEdges, mat);
}

const fontSize = 1;
const scale = fontSize / (font.data.resolution || 1000);
let cursorX = 0;

const wiretext = new THREE.Group();
const combinedBox = new THREE.Box3();
const charBox = new THREE.Box3();

[...text].forEach((char, idx) => {
	const glyph = font.data.glyphs[char];
	const advance = glyph ? glyph.ha * scale : fontSize * 0.5;

	if (char.trim() !== "") {
		const letterColor = letterColors[idx % letterColors.length] ?? color;
		const segment = buildLetterEdges(char, letterColor, fontSize);
		segment.position.x = cursorX;
		wiretext.add(segment);

		charBox.setFromObject(segment);
		combinedBox.union(charBox);
	}

	cursorX += advance;
});

// Center the whole word around (0, 0, 0) while preserving letter spacing
const centerOffset = new THREE.Vector3();
combinedBox.getCenter(centerOffset);
for (const child of wiretext.children) {
	child.position.sub(centerOffset);
}

scene.add(wiretext);

const springStiffness = 0.09; // higher = snappier pull toward defaultRotation
const springDamping = 0.78; // lower (e.g. 0.65) = more bouncy; higher (e.g. 0.9) = less bouncy

const wordBox = new THREE.Box3().setFromObject(wiretext);
const wordSize = new THREE.Vector3();
wordBox.getSize(wordSize);

const baseCameraZ = camera.position.z;
const boundingSphere = wordBox.getBoundingSphere(new THREE.Sphere());
const padding = 1.15; // small breathing room so edges don't touch the border
const halfFovRad = THREE.MathUtils.degToRad(camera.fov * 0.5);
const sinHalfFov = Math.sin(halfFovRad);
const tanHalfFov = Math.tan(halfFovRad);

function getSafeCameraZ(aspect: number): number {
	// Vertical limit + horizontal limit (accounting for aspect ratio)
	const vertDist = (boundingSphere.radius * padding) / sinHalfFov;
	const horizDist =
		(boundingSphere.radius * padding) / (sinHalfFov * Math.max(aspect, 0.1));
	const neededDist = Math.max(vertDist, horizDist);

	// Only pull back beyond baseCameraZ if needed to prevent clipping
	return Math.max(baseCameraZ, neededDist + boundingSphere.center.z);
}

const referenceSize = fontSize; // or Math.hypot(wordSize.x, wordSize.y, wordSize.z)
const sizeScale = referenceSize / Math.max(wordSize.x, 0.001);
const baseSensitivity = 0.008;
// Clamp so huge or tiny words don't hit extreme values
const sizeFactor = THREE.MathUtils.clamp(sizeScale, 0.4, 2.0);
const effectiveSensitivity = baseSensitivity * sizeFactor;

// Project object center & bounds to screen space so sensitivity & grab leverage match the mesh
const objCenterWorld = new THREE.Vector3();
const objCenterScreen = new THREE.Vector2();

let grabOffsetX = 0; // normalized (-1..1) offset from object center on pointerdown
let grabOffsetY = 0;

function updateObjectScreenMetrics() {
	wiretext.updateWorldMatrix(true, false);
	wiretext.getWorldPosition(objCenterWorld);

	const projected = objCenterWorld.clone().project(camera);
	const rect = dom.getBoundingClientRect();
	objCenterScreen.set(
		((projected.x + 1) * 0.5) * rect.width + rect.left,
		((-projected.y + 1) * 0.5) * rect.height + rect.top,
	);
}

// Radians per pixel at the object's distance from the camera
function getRadiansPerPixel(): number {
	const rect = dom.getBoundingClientRect();
	const distance = Math.max(camera.position.z - objCenterWorld.z, 0.1);
	const visibleHeight =
		2 * Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5)) * distance;
	return visibleHeight / Math.max(rect.height, 1);
}

const baseWidth = Math.max(dom.clientWidth || renderer_size, 1);
const baseHeight = Math.max(dom.clientHeight || renderer_size, 1);

function syncCanvasSize(width: number, height: number) {
	const w = Math.max(Math.round(width), 1);
	const h = Math.max(Math.round(height), 1);
	const aspect = w / h;

	renderer.setSize(w, h, false);
	camera.aspect = aspect;
	camera.position.z = getSafeCameraZ(aspect);
	camera.updateProjectionMatrix();

	updateObjectScreenMetrics();
	renderer.render(scene, camera);
}

const resizeObserver = new ResizeObserver((entries) => {
	for (const entry of entries) {
		const { width, height } = entry.contentRect;
		syncCanvasSize(width, height);
	}
});
resizeObserver.observe(dom);

let velX = 0;
let velY = 0;
let velZ = 0;
let isDragging = false;
let prevX = 0;
let prevY = 0;
const defaultRotation = new THREE.Euler(0.2, 0.2, 0);
const maxTiltX = Math.PI / 10;
const maxTiltY = Math.PI / 10;
const slowdownZone = 0.5;
const idleSpeed = 0.0012;
const idleRadiusX = 0.045;
const idleRadiusY = 0.065;
wiretext.rotation.copy(defaultRotation);

dom.style.touchAction = "none";
dom.style.cursor = "grab";

function applySoftLimitDelta(
	current: number,
	delta: number,
	limit: number,
	center: number = 0,
): number {
	const offset = current - center;
	const zoneStart = limit * (1 - slowdownZone);
	const absOffset = Math.abs(offset);

	const pushingOutward = Math.sign(delta) === Math.sign(offset);

	let resistance = 1;
	if (pushingOutward && absOffset > zoneStart) {
		const progress = THREE.MathUtils.clamp(
			(absOffset - zoneStart) / (limit - zoneStart),
			0,
			1,
		);
		resistance = THREE.MathUtils.lerp(1, 0.001, progress * progress);
	}

	const nextOffset = THREE.MathUtils.clamp(
		offset + delta * resistance,
		-limit,
		limit,
	);
	return center + nextOffset;
}

dom.addEventListener("pointerdown", (e: PointerEvent) => {
	updateObjectScreenMetrics();
	isDragging = true;
	velX = 0;
	velY = 0;
	velZ = 0;
	prevX = e.clientX;
	prevY = e.clientY;

	// How far from the object's screen center the user grabbed (clamped to -1..1)
	const halfSpan = Math.max(wordSize.x, wordSize.y, 0.5) * 80;
	grabOffsetX = THREE.MathUtils.clamp((e.clientX - objCenterScreen.x) / halfSpan, -1, 1);
	grabOffsetY = THREE.MathUtils.clamp((e.clientY - objCenterScreen.y) / halfSpan, -1, 1);

	dom.setPointerCapture(e.pointerId);
	dom.style.cursor = "grabbing";
});

dom.addEventListener("pointermove", (e: PointerEvent) => {
	if (!isDragging) return;

	updateObjectScreenMetrics();

	const dx = e.clientX - prevX;
	const dy = e.clientY - prevY;
	prevX = e.clientX;
	prevY = e.clientY;

	const radPerPx = getRadiansPerPixel();

	// Slight leverage boost when grabbing toward the top/bottom or outer edges
	const leverageX = 1 + Math.abs(grabOffsetY) * 0.35;
	const leverageY = 1 + Math.abs(grabOffsetX) * 0.35;

	// Dragging right turns positive Y; dragging down tilts positive X
	const deltaY = dx * radPerPx * leverageY;
	const deltaX = dy * radPerPx * leverageX;

	// Optional subtle roll (Z) when dragging horizontally near the top/bottom edge
	const deltaZ = -dx * radPerPx * grabOffsetY * 0.4;

	wiretext.rotation.y = applySoftLimitDelta(
		wiretext.rotation.y,
		deltaY,
		maxTiltY,
		defaultRotation.y,
	);
	wiretext.rotation.x = applySoftLimitDelta(
		wiretext.rotation.x,
		deltaX,
		maxTiltX,
		defaultRotation.x,
	);
	wiretext.rotation.z = applySoftLimitDelta(
		wiretext.rotation.z,
		deltaZ,
		Math.PI / 6,
		defaultRotation.z,
	);
});

function endDrag(e: PointerEvent) {
	if (!isDragging) return;
	isDragging = false;
	if (dom.hasPointerCapture(e.pointerId)) {
		dom.releasePointerCapture(e.pointerId);
	}
	dom.style.cursor = "grab";
}

dom.addEventListener("pointerup", endDrag);
dom.addEventListener("pointercancel", endDrag);
let counter = 0;

function animate(now: number) {
	const elapsed = now - lastFrameTime;
	if (elapsed < frameInterval) return;

	lastFrameTime = now - (elapsed % frameInterval);

	if (!isDragging) {
		const t = now * idleSpeed;
		const targetX = defaultRotation.x + Math.sin(t) * idleRadiusX;
		const targetY = defaultRotation.y + Math.cos(t) * idleRadiusY;
		const targetZ = defaultRotation.z + Math.sin(t * 0.7) * 0.02;

		const rx = wiretext.rotation.x;
		const ry = wiretext.rotation.y;
		const rz = wiretext.rotation.z;

		const dx = targetX - rx;
		const dy = targetY - ry;
		const dz = targetZ - rz;

		velX = (velX + dx * springStiffness) * springDamping;
		velY = (velY + dy * springStiffness) * springDamping;
		velZ = (velZ + dz * springStiffness) * springDamping;

		wiretext.rotation.x = rx + velX;
		wiretext.rotation.y = ry + velY;
		wiretext.rotation.z = rz + velZ;
	}

	renderer.render(scene, camera);
}

renderer.render(scene, camera);
renderer.setAnimationLoop(animate);
