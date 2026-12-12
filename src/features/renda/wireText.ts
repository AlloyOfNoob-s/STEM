import * as THREE from "three";
import { Font, FontLoader } from "three/addons/loaders/FontLoader.js";
import { TextGeometry } from "three/addons/geometries/TextGeometry.js";

export interface WireTextOptions {
	text?: string;
	fontUrl?: string;
	fontSize?: number;
	depth?: number;
	colors?: readonly number[];
	frontOpacity?: number;
	backOpacity?: number;
}

const DEFAULT_COLORS = [0x1982c4, 0x8ac926, 0xffca3a, 0xff595e] as const;

const vA = new THREE.Vector3();
const vB = new THREE.Vector3();
const vC = new THREE.Vector3();
const cb = new THREE.Vector3();
const ab = new THREE.Vector3();

function keyOf(v: THREE.Vector3): string {
	return `${Math.round(v.x * 1000)},${Math.round(v.y * 1000)},${Math.round(v.z * 1000)}`;
}

function buildLetterEdges(
	char: string,
	font: Font,
	letterColor: number,
	size: number,
	depth: number,
	frontOpacity: number,
	backOpacity: number,
): THREE.LineSegments {
	const charGeo = new TextGeometry(char, {
		font,
		size,
		depth,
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

export async function createWireTextGroup(
	options: WireTextOptions = {},
): Promise<{ group: THREE.Group; wordSize: THREE.Vector3 }> {
	const text = options.text ?? "STEM";
	const fontUrl = options.fontUrl ?? "fonts/Gugi-Regular.json";
	const fontSize = options.fontSize ?? 1;
	const depth = options.depth ?? 0.2;
	const colors = options.colors ?? DEFAULT_COLORS;
	const frontOpacity = options.frontOpacity ?? 1.0;
	const backOpacity = options.backOpacity ?? 0.5;

	const fontLoader = new FontLoader();
	const font = await fontLoader.loadAsync(fontUrl);

	const scale = fontSize / (font.data.resolution || 1000);
	let cursorX = 0;

	const group = new THREE.Group();
	const combinedBox = new THREE.Box3();
	const charBox = new THREE.Box3();

	[...text].forEach((char, idx) => {
		const glyph = font.data.glyphs[char];
		const advance = glyph ? glyph.ha * scale : fontSize * 0.5;

		if (char.trim() !== "") {
			const letterColor = colors[idx % colors.length] ?? 0xffffff;
			const segment = buildLetterEdges(
				char,
				font,
				letterColor,
				fontSize,
				depth,
				frontOpacity,
				backOpacity,
			);
			segment.position.x = cursorX;
			group.add(segment);

			charBox.setFromObject(segment);
			combinedBox.union(charBox);
		}

		cursorX += advance;
	});

	const centerOffset = new THREE.Vector3();
	combinedBox.getCenter(centerOffset);
	for (const child of group.children) {
		child.position.sub(centerOffset);
	}

	const wordBox = new THREE.Box3().setFromObject(group);
	const wordSize = new THREE.Vector3();
	wordBox.getSize(wordSize);

	return { group, wordSize };
}