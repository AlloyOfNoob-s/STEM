import * as THREE from "three";

export interface SpringTiltController {
	step: (nowMs: number) => void;
	destroy: () => void;
}

export interface SpringTiltOptions {
	dom: HTMLCanvasElement;
	camera: THREE.PerspectiveCamera;
	targetGroup: THREE.Group;
	wordSize: THREE.Vector3;
	defaultRotation?: THREE.Euler;
	maxTiltX?: number;
	maxTiltY?: number;
	slowdownZone?: number;
	springStiffness?: number;
	springDamping?: number;
	idleSpeed?: number;
	idleRadiusX?: number;
	idleRadiusY?: number;
}

function applySoftLimitDelta(
	current: number,
	delta: number,
	limit: number,
	slowdownZone: number,
	center = 0,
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

export function attachSpringTilt(
	options: SpringTiltOptions,
): SpringTiltController {
	const {
		dom,
		camera,
		targetGroup,
		wordSize,
		defaultRotation = new THREE.Euler(0.2, 0.2, 0),
		maxTiltX = Math.PI / 10,
		maxTiltY = Math.PI / 10,
		slowdownZone = 0.5,
		springStiffness = 0.09,
		springDamping = 0.78,
		idleSpeed = 0.0012,
		idleRadiusX = 0.045,
		idleRadiusY = 0.065,
	} = options;

	const objCenterWorld = new THREE.Vector3();
	const objCenterScreen = new THREE.Vector2();

	let velX = 0;
	let velY = 0;
	let velZ = 0;
	let isDragging = false;
	let prevX = 0;
	let prevY = 0;
	let grabOffsetX = 0;
	let grabOffsetY = 0;

	targetGroup.rotation.copy(defaultRotation);
	dom.style.touchAction = "none";
	dom.style.cursor = "grab";

	function updateObjectScreenMetrics(): void {
		targetGroup.updateWorldMatrix(true, false);
		targetGroup.getWorldPosition(objCenterWorld);

		const projected = objCenterWorld.clone().project(camera);
		const rect = dom.getBoundingClientRect();
		objCenterScreen.set(
			((projected.x + 1) * 0.5) * rect.width + rect.left,
			((-projected.y + 1) * 0.5) * rect.height + rect.top,
		);
	}

	function getRadiansPerPixel(): number {
		const rect = dom.getBoundingClientRect();
		const distance = Math.max(camera.position.z - objCenterWorld.z, 0.1);
		const visibleHeight =
			2 * Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5)) * distance;
		return visibleHeight / Math.max(rect.height, 1);
	}

	const onPointerDown = (e: PointerEvent) => {
		updateObjectScreenMetrics();
		isDragging = true;
		velX = 0;
		velY = 0;
		velZ = 0;
		prevX = e.clientX;
		prevY = e.clientY;

		const halfSpan = Math.max(wordSize.x, wordSize.y, 0.5) * 80;
		grabOffsetX = THREE.MathUtils.clamp(
			(e.clientX - objCenterScreen.x) / halfSpan,
			-1,
			1,
		);
		grabOffsetY = THREE.MathUtils.clamp(
			(e.clientY - objCenterScreen.y) / halfSpan,
			-1,
			1,
		);

		dom.setPointerCapture(e.pointerId);
		dom.style.cursor = "grabbing";
	};

	const onPointerMove = (e: PointerEvent) => {
		if (!isDragging) return;

		updateObjectScreenMetrics();

		const dx = e.clientX - prevX;
		const dy = e.clientY - prevY;
		prevX = e.clientX;
		prevY = e.clientY;

		const radPerPx = getRadiansPerPixel();
		const leverageX = 1 + Math.abs(grabOffsetY) * 0.35;
		const leverageY = 1 + Math.abs(grabOffsetX) * 0.35;

		const deltaY = dx * radPerPx * leverageY;
		const deltaX = dy * radPerPx * leverageX;
		const deltaZ = -dx * radPerPx * grabOffsetY * 0.4;

		targetGroup.rotation.y = applySoftLimitDelta(
			targetGroup.rotation.y,
			deltaY,
			maxTiltY,
			slowdownZone,
			defaultRotation.y,
		);
		targetGroup.rotation.x = applySoftLimitDelta(
			targetGroup.rotation.x,
			deltaX,
			maxTiltX,
			slowdownZone,
			defaultRotation.x,
		);
		targetGroup.rotation.z = applySoftLimitDelta(
			targetGroup.rotation.z,
			deltaZ,
			Math.PI / 6,
			slowdownZone,
			defaultRotation.z,
		);
	};

	const endDrag = (e: PointerEvent) => {
		if (!isDragging) return;
		isDragging = false;
		if (dom.hasPointerCapture(e.pointerId)) {
			dom.releasePointerCapture(e.pointerId);
		}
		dom.style.cursor = "grab";
	};

	dom.addEventListener("pointerdown", onPointerDown);
	dom.addEventListener("pointermove", onPointerMove);
	dom.addEventListener("pointerup", endDrag);
	dom.addEventListener("pointercancel", endDrag);

	function step(nowMs: number): void {
		if (isDragging) return;

		const t = nowMs * idleSpeed;
		const targetX = defaultRotation.x + Math.sin(t) * idleRadiusX;
		const targetY = defaultRotation.y + Math.cos(t) * idleRadiusY;
		const targetZ = defaultRotation.z + Math.sin(t * 0.7) * 0.02;

		const rx = targetGroup.rotation.x;
		const ry = targetGroup.rotation.y;
		const rz = targetGroup.rotation.z;

		velX = (velX + (targetX - rx) * springStiffness) * springDamping;
		velY = (velY + (targetY - ry) * springStiffness) * springDamping;
		velZ = (velZ + (targetZ - rz) * springStiffness) * springDamping;

		targetGroup.rotation.x = rx + velX;
		targetGroup.rotation.y = ry + velY;
		targetGroup.rotation.z = rz + velZ;
	}

	return {
		step,
		destroy: () => {
			dom.removeEventListener("pointerdown", onPointerDown);
			dom.removeEventListener("pointermove", onPointerMove);
			dom.removeEventListener("pointerup", endDrag);
			dom.removeEventListener("pointercancel", endDrag);
		},
	};
}