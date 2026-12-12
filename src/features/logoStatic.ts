export interface LogoStaticOptions {
	width?: number;
	height?: number;
	frameCount?: number;
	intervalMs?: number;
}

export function initLogoStatic(
	overlayEl: HTMLElement | null,
	options: LogoStaticOptions = {},
): () => void {
	if (!overlayEl) return () => {};

	const width = options.width ?? 160;
	const height = options.height ?? 96;
	const frameCount = options.frameCount ?? 4;
	const intervalMs = options.intervalMs ?? 90;
	const frames: string[] = [];

	for (let f = 0; f < frameCount; f++) {
		const canvas = document.createElement("canvas");
		canvas.width = width;
		canvas.height = height;
		const ctx = canvas.getContext("2d");
		if (!ctx) return () => {};

		const imgData = ctx.createImageData(width, height);
		const data = imgData.data;

		for (let y = 0; y < height; y++) {
			const isScanGap = y % 3 === 0;
			const lineBoost = Math.random() > 0.92 ? 65 : 0;

			for (let x = 0; x < width; x++) {
				const idx = (y * width + x) * 4;
				const r = Math.random();
				const base = isScanGap
					? 25
					: r > 0.74
						? 225
						: r > 0.42
							? 125
							: 30;
				const val = Math.min(255, base + lineBoost);

				data[idx] = val;
				data[idx + 1] = Math.min(255, val + 12);
				data[idx + 2] = Math.min(255, val + 24);
				data[idx + 3] = isScanGap ? 140 : r > 0.48 ? 135 : 30;
			}
		}

		ctx.putImageData(imgData, 0, 0);
		frames.push(`url("${canvas.toDataURL("image/png")}")`);
	}

	let idx = 0;
	overlayEl.style.backgroundImage = frames[0] ?? "";
	overlayEl.style.backgroundRepeat = "repeat";
	overlayEl.style.backgroundSize = `${width}px ${height}px`;

	const timerId = window.setInterval(() => {
		idx = (idx + 1) % frames.length;
		overlayEl.style.backgroundImage = frames[idx] ?? "";
		const bgX = (idx * 37) % width;
		const bgY = (idx * 6) % height;
		overlayEl.style.backgroundPosition = `${bgX}px ${bgY}px`;
	}, intervalMs);

	return () => window.clearInterval(timerId);
}