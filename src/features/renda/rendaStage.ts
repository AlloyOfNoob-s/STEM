// src/features/renda/rendaStage.ts
import * as THREE from "three";
import { attachSpringTilt } from "./springTilt";
import { createWireTextGroup, type WireTextOptions } from "./wireText";

export interface RendaStageOptions extends WireTextOptions {
	hostSelector?: string;
	canvasId?: string;
	fov?: number;
	near?: number;
	far?: number;
	cameraZ?: number;
	padding?: number;
	targetFps?: number;
}

function getSafeCameraZ(
	object: THREE.Object3D,
	fovDeg: number,
	baseZ: number,
	aspect: number,
	padding: number,
	box: THREE.Box3,
	sphere: THREE.Sphere,
): number {
	box.setFromObject(object);
	box.getBoundingSphere(sphere);
	const halfFovRad = THREE.MathUtils.degToRad(fovDeg * 0.5);
	const sinHalfFov = Math.sin(halfFovRad);

	const vertDist = (sphere.radius * padding) / sinHalfFov;
	const horizDist =
		(sphere.radius * padding) / (sinHalfFov * Math.max(aspect, 0.1));
	const neededDist = Math.max(vertDist, horizDist);

	return Math.max(baseZ, neededDist + sphere.center.z);
}

export async function mountRendaStage(
	options: RendaStageOptions = {},
): Promise<() => void> {
	const hostEl = document.querySelector<HTMLElement>(
		options.hostSelector ?? "#layout",
	);
	if (!hostEl) return () => {};

	const initialSize = Math.max(hostEl.clientWidth || 1, 1);
	const fov = options.fov ?? 90;
	const near = options.near ?? 0.1;
	const far = options.far ?? 1000;
	const baseCameraZ = options.cameraZ ?? 2.8;
	const padding = options.padding ?? 1.15;
	const targetFps = options.targetFps ?? 144;
	const frameInterval = 1000 / targetFps;

	const scene = new THREE.Scene();
	const camera = new THREE.PerspectiveCamera(fov, 1, near, far);
	camera.position.z = baseCameraZ;

	const renderer = new THREE.WebGLRenderer({
		antialias: true,
	});
	const dom = renderer.domElement;
	dom.id = options.canvasId ?? "renda";
	renderer.setSize(initialSize, initialSize, false);
	hostEl.prepend(dom);

	const { group, wordSize } = await createWireTextGroup(options);
	scene.add(group);

	// Pre-allocate objects to avoid GC pressure during resize
	const box = new THREE.Box3();
	const sphere = new THREE.Sphere();

	const tilt = attachSpringTilt({
		dom,
		camera,
		targetGroup: group,
		wordSize,
	});

	function syncSize(width: number, height: number): void {
		const w = Math.max(Math.round(width), 1);
		const h = Math.max(Math.round(height), 1);
		const aspect = w / h;

		renderer.setSize(w, h, false);
		camera.aspect = aspect;
		camera.position.z = getSafeCameraZ(
			group,
			fov,
			baseCameraZ,
			aspect,
			padding,
			box,
			sphere,
		);
		camera.updateProjectionMatrix();
		renderer.render(scene, camera);
	}

	const resizeObserver = new ResizeObserver((entries) => {
		for (const entry of entries) {
			const { width, height } = entry.contentRect;
			syncSize(width, height);
		}
	});
	resizeObserver.observe(dom);

	let lastFrameTime = 0;
	renderer.render(scene, camera);
	renderer.setAnimationLoop((now: number) => {
		const elapsed = now - lastFrameTime;
		if (elapsed < frameInterval) return;

		lastFrameTime = now - (elapsed % frameInterval);
		tilt.step(now);
		renderer.render(scene, camera);
	});

	return () => {
		renderer.setAnimationLoop(null);
		resizeObserver.disconnect();
		tilt.destroy();
		renderer.dispose();
		dom.remove();
	};
}
