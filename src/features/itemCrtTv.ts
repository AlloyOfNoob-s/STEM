export interface TvItem {
	code: string;
	ver: string;
	cat: string;
	title: string;
	desc: string;
	specs: string[];
	img: string;
}

const DEFAULT_TV_ITEMS: TvItem[] = [
	{
		code: "HW-01",
		ver: "v2.1",
		cat: "ROBOTICS",
		title: "Robot Dò Line PID V2.1",
		desc: "Khung cắt laser gọn nhẹ, điều khiển PID ổn định cho đường chạy tốc độ cao.",
		specs: ["MCU: STM32", "SENS: 8x IR Array", "CHASSIS: Acrylic 3mm"],
		img: "https://placehold.co/640x360/081548/a4c8ff?text=LINE+FOLLOWER+V2.1",
	},
	{
		code: "HW-02",
		ver: "v1.4",
		cat: "IOT",
		title: "Trạm Cảm Biến Nhiệt - Ẩm - Ánh Sáng",
		desc: "Đo môi trường lớp học và vườn thực nghiệm, gửi dữ liệu trực quan theo thời gian thực.",
		specs: ["MCU: ESP32", "SENS: DHT22 + BH1750", "LINK: Wi-Fi / MQTT"],
		img: "https://placehold.co/640x360/081548/a4c8ff?text=SMART+ENV+NODE",
	},
	{
		code: "HW-03",
		ver: "v1.2",
		cat: "ENERGY",
		title: "Đèn Bàn Tích Hợp Pin & Sạc Solar",
		desc: "Sạc năng lượng mặt trời kết hợp mạch bảo vệ pin và điều chỉnh độ sáng PWM nhiều mức.",
		specs: [
			"PWR: 5V Solar + Li-ion",
			"CTRL: PWM Dimmer",
			"SAFE: BMS Cut-off",
		],
		img: "https://placehold.co/640x360/081548/a4c8ff?text=SOLAR+DESK+LAMP",
	},
];

const DIAL_START_DEG = -110;
const DIAL_SWEEP_DEG = 220;

function normalizeAngle180(deg: number): number {
	return ((((deg + 180) % 360) + 360) % 360) - 180;
}

function getShortestTargetAngle(
	currentDeg: number,
	targetDetentDeg: number,
): number {
	const delta = normalizeAngle180(targetDetentDeg - currentDeg);
	return currentDeg + delta;
}

export function initItemCrtTv(items: TvItem[] = DEFAULT_TV_ITEMS): () => void {
	const tvScreenEl = document.getElementById("item-tv-screen");
	const tvLedEl = document.getElementById("item-tv-led");
	const tvOsdCh = document.getElementById("tv-osd-ch");
	const tvOsdCat = document.getElementById("tv-osd-cat");
	const tvImgEl = document.getElementById(
		"tv-featured-img",
	) as HTMLImageElement | null;
	const tvTitleEl = document.getElementById("tv-featured-title");
	const tvDescEl = document.getElementById("tv-featured-desc");
	const tvSpecsEl = document.getElementById("tv-featured-specs");
	const tvCatalogEl = document.getElementById("tv-catalog-list");
	const tvCountChip = document.getElementById("item-count-chip");
	const dialNotchEl = document.getElementById("item-dial-notch");

	const tuningDialEl = document.getElementById(
		"item-tuning-dial",
	) as HTMLButtonElement | null;
	const dialArrowEl =
		tuningDialEl?.querySelector<HTMLElement>(
			".tv-dial-cap, .tv-dial-notch, .dial-arrow, [data-dial-arrow]",
		) ?? tuningDialEl;
	const dialReadoutEl = document.getElementById("item-dial-readout");
	const sectionEl = document.getElementById("item");
	const prevBtn = document.getElementById("item-ch-prev");
	const nextBtn = document.getElementById("item-ch-next");
	const powerBtn = document.getElementById("item-pwr-btn");

	let visibleTvItems: TvItem[] = [...items];
	let activeTvCode = items[0]?.code ?? "HW-01";
	let dialCurrentDeg = DIAL_START_DEG;
	let lastPointerAngle: number | null = null;
	let isDialDragging = false;
	let rafId: number | null = null;
	let pulseTimer: number | undefined;
	const cleanups: Array<() => void> = [];

	if (tvScreenEl) {
		tvScreenEl.style.filter = "";
		tvScreenEl.classList.add("is-warped");
	}

	function triggerTunePulse(): void {
		if (!tvScreenEl) return;
		tvScreenEl.classList.add("is-tuning-pulse");
		window.clearTimeout(pulseTimer);
		pulseTimer = window.setTimeout(() => {
			tvScreenEl.classList.remove("is-tuning-pulse");
		}, 140);
	}

	function getDialStepDeg(total: number): number {
		if (total <= 1) return 0;
		return DIAL_SWEEP_DEG / (total - 1);
	}

	function getAngleForIndex(index: number, total: number): number {
		if (total <= 1) return 0;
		const clamped = Math.max(0, Math.min(total - 1, index));
		return DIAL_START_DEG + clamped * getDialStepDeg(total);
	}

	function setDialAngle(deg: number, smoothSnap: boolean): void {
		if (!dialArrowEl) return;
		dialCurrentDeg = deg;
		dialArrowEl.classList.toggle("is-snapping", smoothSnap);
		dialArrowEl.style.setProperty("--dial-angle", `${deg.toFixed(1)}deg`);
		tuningDialEl?.classList.remove("is-snapping");
	}

	function syncDialToIndex(
		index: number,
		total: number,
		smoothSnap: boolean,
	): void {
		const baseTargetDeg = getAngleForIndex(index, total);
		const targetDeg = smoothSnap
			? getShortestTargetAngle(dialCurrentDeg, baseTargetDeg)
			: baseTargetDeg;
		setDialAngle(targetDeg, smoothSnap);
	}

	function getPointerDeg(clientX: number, clientY: number): number {
		if (!tuningDialEl) return 0;
		const rect = tuningDialEl.getBoundingClientRect();
		const cx = rect.left + rect.width / 2;
		const cy = rect.top + rect.height / 2;
		return (Math.atan2(clientX - cx, -(clientY - cy)) * 180) / Math.PI;
	}

	function getNearestDetentFromAngle(
		deg: number,
		total: number,
	): { index: number; snappedDeg: number } {
		if (total <= 1) {
			return { index: 0, snappedDeg: getAngleForIndex(0, total) };
		}

		let bestIndex = 0;
		let bestDelta = Infinity;
		let bestDetentDeg = getAngleForIndex(0, total);

		for (let i = 0; i < total; i++) {
			const detentDeg = getAngleForIndex(i, total);
			const absDelta = Math.abs(normalizeAngle180(detentDeg - deg));
			if (absDelta < bestDelta) {
				bestDelta = absDelta;
				bestIndex = i;
				bestDetentDeg = detentDeg;
			}
		}

		return {
			index: bestIndex,
			snappedDeg: getShortestTargetAngle(deg, bestDetentDeg),
		};
	}

	function syncActiveStates(code: string, smoothSnap = true): void {
		const total = visibleTvItems.length;
		if (tuningDialEl && total > 0) {
			const rawIdx = visibleTvItems.findIndex((it) => it.code === code);
			const idx = rawIdx === -1 ? 0 : rawIdx;
			tuningDialEl.setAttribute("aria-valuemax", String(total));
			tuningDialEl.setAttribute("aria-valuenow", String(idx + 1));
			if (dialReadoutEl) {
				dialReadoutEl.textContent = `CH-${String(idx + 1).padStart(2, "0")}`;
			}
			if (!isDialDragging) {
				syncDialToIndex(idx, total, smoothSnap);
			}
		}

		tvCatalogEl
			?.querySelectorAll<HTMLElement>("[data-code]")
			.forEach((el) => {
				el.classList.toggle("is-active", el.dataset.code === code);
			});
	}

	function rebuildTvLists(list: TvItem[]): void {
		if (tvCountChip) {
			tvCountChip.textContent = `● ${String(list.length).padStart(2, "0")} / ${String(items.length).padStart(2, "0")} ITEMS`;
		}
		if (tvCatalogEl) {
			tvCatalogEl.innerHTML = list
				.map(
					(it) => `
				<button type="button" class="tv-catalog-row ${it.code === activeTvCode ? "is-active" : ""}" data-code="${it.code}">
					<span>${it.code} • ${it.title}</span>
					<span>${it.ver}</span>
				</button>
			`,
				)
				.join("");
		}
	}

	function tuneTvToCode(
		code: string,
		pulseWarp = false,
		smoothSnap = true,
	): void {
		const target =
			items.find(
				(it) => it.code.toUpperCase() === code.trim().toUpperCase(),
			) ?? items[0];
		if (!target) return;

		if (!visibleTvItems.some((it) => it.code === target.code)) {
			visibleTvItems = [...items];
			rebuildTvLists(visibleTvItems);
		}

		const changed = target.code !== activeTvCode;
		activeTvCode = target.code;

		if (changed) {
			const globalIdx = items.findIndex((it) => it.code === target.code);
			const chNum = String(Math.max(1, globalIdx + 1)).padStart(2, "0");

			if (tvOsdCh) {
				tvOsdCh.textContent = `▶ CH-${chNum} • ${target.code} [${target.ver}]`;
			}
			if (tvOsdCat) tvOsdCat.textContent = target.cat;
			if (tvImgEl && tvImgEl.src !== target.img) {
				tvImgEl.src = target.img;
			}
			if (tvImgEl) tvImgEl.alt = target.title;
			if (tvTitleEl) tvTitleEl.textContent = target.title;
			if (tvDescEl) tvDescEl.textContent = target.desc;
			if (tvSpecsEl) {
				tvSpecsEl.innerHTML = target.specs
					.map((s) => `<span>${s}</span>`)
					.join("");
			}
		}

		syncActiveStates(target.code, smoothSnap);
		if (pulseWarp) triggerTunePulse();
	}

	function stepTvChannel(delta: number): void {
		const total = visibleTvItems.length;
		if (total === 0) return;
		const currentIdx = visibleTvItems.findIndex(
			(it) => it.code === activeTvCode,
		);
		const base = currentIdx === -1 ? 0 : currentIdx;
		const nextIdx = (base + delta + total) % total;
		const chosen = visibleTvItems[nextIdx];
		if (!chosen) return;

		tuneTvToCode(chosen.code, true, true);
	}

	const onSectionClick = (e: MouseEvent) => {
		const codeBtn = (e.target as HTMLElement | null)?.closest<HTMLElement>(
			"[data-code]",
		);
		if (codeBtn?.dataset.code) {
			tuneTvToCode(codeBtn.dataset.code, true, true);
		}
	};
	sectionEl?.addEventListener("click", onSectionClick);
	cleanups.push(() =>
		sectionEl?.removeEventListener("click", onSectionClick),
	);

	const onPrev = () => stepTvChannel(-1);
	const onNext = () => stepTvChannel(1);
	prevBtn?.addEventListener("click", onPrev);
	nextBtn?.addEventListener("click", onNext);
	cleanups.push(() => {
		prevBtn?.removeEventListener("click", onPrev);
		nextBtn?.removeEventListener("click", onNext);
	});

	const onPointerDown = (e: PointerEvent) => {
		if (!tuningDialEl || visibleTvItems.length === 0) return;
		e.preventDefault();
		isDialDragging = true;
		lastPointerAngle = getPointerDeg(e.clientX, e.clientY);
		tuningDialEl.setPointerCapture(e.pointerId);
		tuningDialEl.classList.add("is-dragging");
		dialArrowEl?.classList.remove("is-snapping");
	};

	const onPointerMove = (e: PointerEvent) => {
		if (
			!isDialDragging ||
			lastPointerAngle === null ||
			visibleTvItems.length === 0
		) {
			return;
		}
		const currentPointer = getPointerDeg(e.clientX, e.clientY);
		let deltaDeg = currentPointer - lastPointerAngle;
		if (deltaDeg > 180) deltaDeg -= 360;
		if (deltaDeg < -180) deltaDeg += 360;
		lastPointerAngle = currentPointer;
		dialCurrentDeg += deltaDeg;

		if (rafId !== null) return;
		rafId = window.requestAnimationFrame(() => {
			rafId = null;
			setDialAngle(dialCurrentDeg, false);
			const { index } = getNearestDetentFromAngle(
				dialCurrentDeg,
				visibleTvItems.length,
			);
			const chosen = visibleTvItems[index];
			if (chosen && chosen.code !== activeTvCode) {
				tuneTvToCode(chosen.code, false, false);
			}
		});
	};

	const finishDialDrag = (e: PointerEvent) => {
		if (!isDialDragging) return;
		isDialDragging = false;
		lastPointerAngle = null;
		if (rafId !== null) {
			window.cancelAnimationFrame(rafId);
			rafId = null;
		}
		tuningDialEl?.classList.remove("is-dragging");
		if (tuningDialEl?.hasPointerCapture(e.pointerId)) {
			tuningDialEl.releasePointerCapture(e.pointerId);
		}

		if (visibleTvItems.length > 0) {
			const { index, snappedDeg } = getNearestDetentFromAngle(
				dialCurrentDeg,
				visibleTvItems.length,
			);
			setDialAngle(snappedDeg, true);
			const chosen = visibleTvItems[index];
			if (chosen) {
				tuneTvToCode(chosen.code, true, true);
			}
		}
	};

	const onWheel = (e: WheelEvent) => {
		e.preventDefault();
		stepTvChannel(e.deltaY > 0 ? 1 : -1);
	};

	const onDialKeyDown = (e: KeyboardEvent) => {
		if (e.key === "ArrowRight" || e.key === "ArrowUp") {
			e.preventDefault();
			stepTvChannel(1);
		} else if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
			e.preventDefault();
			stepTvChannel(-1);
		}
	};

	tuningDialEl?.addEventListener("pointerdown", onPointerDown);
	tuningDialEl?.addEventListener("pointermove", onPointerMove);
	tuningDialEl?.addEventListener("pointerup", finishDialDrag);
	tuningDialEl?.addEventListener("pointercancel", finishDialDrag);
	tuningDialEl?.addEventListener("wheel", onWheel, { passive: false });
	tuningDialEl?.addEventListener("keydown", onDialKeyDown);
	cleanups.push(() => {
		tuningDialEl?.removeEventListener("pointerdown", onPointerDown);
		tuningDialEl?.removeEventListener("pointermove", onPointerMove);
		tuningDialEl?.removeEventListener("pointerup", finishDialDrag);
		tuningDialEl?.removeEventListener("pointercancel", finishDialDrag);
		tuningDialEl?.removeEventListener("wheel", onWheel);
		tuningDialEl?.removeEventListener("keydown", onDialKeyDown);
	});

	const onPowerClick = (e: MouseEvent) => {
		const btn = e.currentTarget as HTMLButtonElement;
		const off = tvScreenEl?.classList.toggle("is-powered-off") ?? false;
		const isOn = !off;
		btn.classList.toggle("is-on", isOn);
		btn.classList.toggle("is-pushed", off);
		dialNotchEl?.classList.toggle("is-off", off);
		dialReadoutEl?.classList.toggle("is-off", off);
		btn.setAttribute("aria-pressed", String(isOn));
		tvLedEl?.classList.toggle("is-off", off);
	};
	powerBtn?.addEventListener("click", onPowerClick);
	cleanups.push(() => powerBtn?.removeEventListener("click", onPowerClick));

	rebuildTvLists(visibleTvItems);
	tuneTvToCode(activeTvCode, false, false);

	return () => {
		cleanups.forEach((fn) => fn());
		if (rafId !== null) window.cancelAnimationFrame(rafId);
		window.clearTimeout(pulseTimer);
	};
}
