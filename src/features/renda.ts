// src/features/renda.ts
import { mountRendaStage, type RendaStageOptions } from "./renda/rendaStage";

export type { RendaStageOptions };

export function initRenda(options: RendaStageOptions = {}): Promise<() => void> {
	return mountRendaStage({
		hostSelector: "#layout",
		canvasId: "renda",
		text: "STEM",
		fontUrl: "fonts/Gugi-Regular.json",
		targetFps: 144,
		...options,
	});
}

// Auto-mount if loaded directly as a standalone script
if (document.readyState === "loading") {
	document.addEventListener("DOMContentLoaded", () => {
		void initRenda();
	});
} else {
	void initRenda();
}