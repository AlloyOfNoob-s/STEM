export interface BootController {
	setProgress: (percent: number, message?: string) => void;
	pulseGlitch: (durationMs?: number) => void;
	finish: () => Promise<void>;
	destroy: () => void;
}

export function initBootScreen(minDurationMs = 550): BootController {
	const screenEl = document.getElementById("boot-screen");
	const logEl = document.getElementById("boot-log");
	const percentEl = document.getElementById("boot-percent");
	const fillEl = document.getElementById("boot-bar-fill") as HTMLElement | null;

	const startTime = performance.now();
	let glitchTimer: number | undefined;
	let pulseInterval: number | undefined;
	let removeTimer: number | undefined;
	let finished = false;

	function pulseGlitch(durationMs = 220): void {
		if (!screenEl || finished) return;
		screenEl.classList.remove("is-glitching");
		void screenEl.offsetWidth;
		screenEl.classList.add("is-glitching");

		window.clearTimeout(glitchTimer);
		glitchTimer = window.setTimeout(() => {
			screenEl.classList.remove("is-glitching");
		}, durationMs);
	}

	function setProgress(percent: number, message?: string): void {
		const clamped = Math.max(0, Math.min(100, Math.round(percent)));
		if (percentEl) percentEl.textContent = `${clamped}%`;
		if (fillEl) fillEl.style.width = `${clamped}%`;

		if (message && logEl) {
			const line = document.createElement("div");
			const isReady = clamped === 100;
			line.className = isReady ? "is-ok" : "is-muted";
			line.textContent = `> ${message}`;
			logEl.appendChild(line);
			if (logEl.children.length > 4) {
				logEl.firstElementChild?.remove();
			}
		}

		if (clamped > 0 && clamped < 100) {
			pulseGlitch(180);
		}
	}

	pulseInterval = window.setInterval(() => {
		if (finished) return;
		pulseGlitch(160);
	}, 750);

	async function finish(): Promise<void> {
		if (finished) return;
		finished = true;
		window.clearInterval(pulseInterval);

		const elapsed = performance.now() - startTime;
		const remaining = Math.max(0, minDurationMs - elapsed);
		if (remaining > 0) {
			await new Promise<void>((resolve) => {
				window.setTimeout(resolve, remaining);
			});
		}

		setProgress(100, "SIGNAL_LOCKED // SYSTEM_READY");
		screenEl?.classList.add("is-locking");
		pulseGlitch(220);

		await new Promise<void>((resolve) => {
			window.setTimeout(resolve, 240);
		});

		document.body.classList.remove("is-booting");
		if (!screenEl) return;
		screenEl.classList.remove("is-glitching");
		screenEl.classList.add("is-done");

		if (!screenEl) return;
		screenEl.classList.remove("is-glitching");
		screenEl.classList.add("is-done");
		removeTimer = window.setTimeout(() => {
			screenEl.remove();
		}, 400);
	}

	setProgress(20, "LOADING_VIEW_SLOTS");
    
	return {
		setProgress,
		pulseGlitch,
		finish,
		destroy: () => {
			window.clearInterval(pulseInterval);
			window.clearTimeout(glitchTimer);
			window.clearTimeout(removeTimer);
			screenEl?.remove();
		},
	};
}