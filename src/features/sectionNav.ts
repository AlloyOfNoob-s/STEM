import { isPageId, type PageId } from "../types/navigation";

export interface SectionNavigator {
	getCurrentPage: () => PageId;
	changePage: (targetRaw: string) => void;
	changeView: (target: PageId, behavior?: ScrollBehavior) => Promise<void>;
	destroy: () => void;
}

function getExactScrollTarget(
	container: HTMLElement,
	target: HTMLElement,
	axis: "top" | "left",
): number {
	const cRect = container.getBoundingClientRect();
	const tRect = target.getBoundingClientRect();
	return axis === "top"
		? Math.round(tRect.top - cRect.top + container.scrollTop)
		: Math.round(tRect.left - cRect.left + container.scrollLeft);
}

function getDistanceDurationMs(
	distancePx: number,
	pxPerMs = 1.8,
	minMs = 280,
	maxMs = 1200,
): number {
	return Math.max(minMs, Math.min(maxMs, Math.abs(distancePx) / pxPerMs));
}

function easeOutQuint(t: number): number {
	return 1 - Math.pow(1 - t, 5);
}

export function initSectionNav(
	initialPage: PageId = "home",
	containerId = "main",
): SectionNavigator {
	let currentPage: PageId = initialPage;
	let navAnimationId = 0;
	const cleanups: Array<() => void> = [];

	function animateScrollAxis(
		container: HTMLElement,
		axis: "top" | "left",
		getTarget: () => number,
		runId: number,
		pxPerMs = 1.8,
	): Promise<void> {
		return new Promise((resolve) => {
			const prop = axis === "top" ? "scrollTop" : "scrollLeft";
			const startValue = container[prop];
			const targetValue = getTarget();
			const delta = targetValue - startValue;

			if (Math.abs(delta) < 1) {
				container[prop] = targetValue;
				container.style.setProperty("--motion-blur", "0px");
				resolve();
				return;
			}

			const durationMs = getDistanceDurationMs(delta, pxPerMs);
			const startTime = performance.now();
			let prevPos = startValue;
			let prevTime = startTime;

			function step(now: number) {
				if (runId !== navAnimationId) {
					container.style.setProperty("--motion-blur", "0px");
					resolve();
					return;
				}

				const elapsed = now - startTime;
				const t = Math.min(1, elapsed / durationMs);
				const nextPos = startValue + delta * easeOutQuint(t);
				container[prop] = nextPos;

				const dt = Math.max(now - prevTime, 8);
				const pxPerMsActual = Math.abs(nextPos - prevPos) / dt;
				const blurPx = Math.min(1.6, pxPerMsActual * 1.0);
				container.style.setProperty(
					"--motion-blur",
					`${blurPx.toFixed(2)}px`,
				);

				prevPos = nextPos;
				prevTime = now;

				if (t < 1) {
					requestAnimationFrame(step);
				} else {
					container[prop] = Math.round(getTarget());
					container.style.setProperty("--motion-blur", "0px");
					resolve();
				}
			}

			requestAnimationFrame(step);
		});
	}

	async function changeView(
		target: PageId,
		behavior: ScrollBehavior = "smooth",
	): Promise<void> {
		const containerObj = document.getElementById(containerId);
		const sectionObj = document.getElementById(target);
		if (!containerObj || !sectionObj) return;

		const runId = ++navAnimationId;

		if (behavior === "instant" || behavior === "auto") {
			containerObj.scrollTop = getExactScrollTarget(
				containerObj,
				sectionObj,
				"top",
			);
			containerObj.scrollLeft = getExactScrollTarget(
				containerObj,
				sectionObj,
				"left",
			);
			return;
		}

		await animateScrollAxis(
			containerObj,
			"top",
			() => getExactScrollTarget(containerObj, sectionObj, "top"),
			runId,
			1.8,
		);
		if (runId !== navAnimationId) return;

		await animateScrollAxis(
			containerObj,
			"left",
			() => getExactScrollTarget(containerObj, sectionObj, "left"),
			runId,
			1.8,
		);
	}

	function changePage(targetRaw: string): void {
		if (!isPageId(targetRaw)) return;
		const previous = currentPage;
		currentPage = targetRaw;

		document.getElementById(`${previous}-btn`)?.classList.remove("pressed");
		document.getElementById(`${currentPage}-btn`)?.classList.add("pressed");
		void changeView(currentPage, "smooth");
	}

	const mapNodeBtns = Array.from(
		document.querySelectorAll<HTMLButtonElement>(".map-node[data-target]"),
	);

	mapNodeBtns.forEach((btn) => {
		const onMouseDown = () => {
			if (btn.dataset.target) {
				changePage(btn.dataset.target);
			}
		};
		btn.addEventListener("mousedown", onMouseDown);
		cleanups.push(() => btn.removeEventListener("mousedown", onMouseDown));
	});

	const onResize = () => {
		void changeView(currentPage, "instant");
	};
	window.addEventListener("resize", onResize, { passive: true });
	cleanups.push(() => window.removeEventListener("resize", onResize));

	return {
		getCurrentPage: () => currentPage,
		changePage,
		changeView,
		destroy: () => {
			navAnimationId++;
			cleanups.forEach((fn) => fn());
		},
	};
}