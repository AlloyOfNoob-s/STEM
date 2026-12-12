// src/features/spacerGlide.ts
export interface SpacerGlideConfig {
	minVh?: number;
	maxVh?: number;
	ease?: number;
	maxStepPx?: number;
	startAt?: number;
	endAt?: number;
}

function clamp01(value: number): number {
	return Math.max(0, Math.min(1, value));
}

function lerp(start: number, end: number, t: number): number {
	return start + (end - start) * t;
}

export function initSpacerGlide(
	contentEl: HTMLElement | null,
	spacerEl: HTMLElement | null,
	config: SpacerGlideConfig = {},
): () => void {
	if (!spacerEl) return () => {};

	const minSpacerVh = config.minVh ?? 20;
	const maxSpacerVh = config.maxVh ?? 50;
	const glideEase = config.ease ?? 0.28;
	const maxSpacerStepPx = config.maxStepPx ?? 22;
	const startAt = config.startAt ?? 0.2;
	const endAt = Math.max(config.endAt ?? 0.9, startAt + 0.05);

	let currentSpacerPx: number | null = null;
	let lastAppliedHeightStr = "";
	let cachedViewportHeight = window.innerHeight;
	let spacerRafId: number | null = null;

	function getScrollProgress(): number {
		const docScroller =
			(document.scrollingElement as HTMLElement | null) ??
			document.documentElement;

		const contentMax = contentEl
			? Math.max(contentEl.scrollHeight - contentEl.clientHeight, 0)
			: 0;
		const docMax = Math.max(
			docScroller.scrollHeight - window.innerHeight,
			0,
		);

		if (contentEl && contentMax > 0 && contentEl.scrollTop > 0) {
			return clamp01(contentEl.scrollTop / contentMax);
		}
		if (docMax > 0 && docScroller.scrollTop > 0) {
			return clamp01(docScroller.scrollTop / docMax);
		}
		if (contentEl && contentMax > 0) {
			return clamp01(contentEl.scrollTop / contentMax);
		}
		return 0;
	}

	function getTargetSpacerPx(): number {
		const rawProgress = getScrollProgress();

		let easedProgress = 0;
		if (rawProgress <= startAt) {
			easedProgress = 0;
		} else if (rawProgress >= endAt) {
			easedProgress = 1;
		} else {
			const t = (rawProgress - startAt) / (endAt - startAt);
			easedProgress = 1 - Math.pow(1 - t, 2.2);
		}

		const targetVh = lerp(minSpacerVh, maxSpacerVh, easedProgress);
		return (targetVh / 100) * cachedViewportHeight;
	}

	function applySpacerHeight(px: number): void {
		if (!spacerEl) return;
		const nextStr = `${px.toFixed(1)}px`;
		if (nextStr !== lastAppliedHeightStr) {
			spacerEl.style.height = nextStr;
			lastAppliedHeightStr = nextStr;
		}
	}

	function runSpacerStep(): void {
		spacerRafId = null;
		if (!spacerEl) return;

		const targetPx = getTargetSpacerPx();

		if (currentSpacerPx === null) {
			currentSpacerPx = targetPx;
			applySpacerHeight(currentSpacerPx);
			return;
		}

		const diff = targetPx - currentSpacerPx;
		if (Math.abs(diff) < 0.1) {
			currentSpacerPx = targetPx;
			applySpacerHeight(currentSpacerPx);
			return;
		}

		const proximityRatio = Math.min(Math.abs(diff) / 80, 1);
		const dynamicEase = glideEase * (0.45 + 0.55 * proximityRatio);
		const desiredStep = diff * dynamicEase;
		const cappedStep = Math.max(
			-maxSpacerStepPx,
			Math.min(maxSpacerStepPx, desiredStep),
		);

		currentSpacerPx += cappedStep;
		applySpacerHeight(currentSpacerPx);
		scheduleSpacerGlide();
	}

	function scheduleSpacerGlide(): void {
		if (spacerRafId === null) {
			spacerRafId = requestAnimationFrame(runSpacerStep);
		}
	}

	const onScroll = () => scheduleSpacerGlide();
	const onResize = () => {
		cachedViewportHeight = window.innerHeight;
		scheduleSpacerGlide();
	};

	contentEl?.addEventListener("scroll", onScroll, { passive: true });
	window.addEventListener("scroll", onScroll, { passive: true });
	window.addEventListener("resize", onResize, { passive: true });
	scheduleSpacerGlide();

	return () => {
		contentEl?.removeEventListener("scroll", onScroll);
		window.removeEventListener("scroll", onScroll);
		window.removeEventListener("resize", onResize);
		if (spacerRafId !== null) cancelAnimationFrame(spacerRafId);
	};
}