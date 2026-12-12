interface PresetPoint {
	el: HTMLButtonElement;
	freqNum: number;
	freqStr: string;
	kind: string;
	mode: string;
	topic: string;
	needlePct: number;
	hint: string;
}

export function initContactTransceiver(): () => void {
	const paneEl = document.querySelector<HTMLElement>(".tx-bay-pane");
	const formEl = document.getElementById(
		"tx-contact-form",
	) as HTMLFormElement | null;
	const headerFreqEl = document.getElementById("tx-header-freq");
	const freqHzEl = document.getElementById("tx-freq-hz");
	const freqKindEl = document.getElementById("tx-freq-kind");
	const vfoModeEl = document.getElementById("tx-vfo-mode");
	const scaleEl =
		paneEl?.querySelector<HTMLElement>(".tx-dial-scale") ?? null;
	const needleEl = document.getElementById("tx-scale-needle");
	const prevBtn = document.getElementById("tx-freq-prev");
	const nextBtn = document.getElementById("tx-freq-next");
	const counterEl = document.getElementById("tx-char-counter");
	const messageEl = document.getElementById(
		"tx-message",
	) as HTMLTextAreaElement | null;
	const feedbackTextEl = document.getElementById("tx-feedback-text");
	const statusTagEl = document.getElementById("tx-link-status");

	if (!paneEl || !formEl) return () => {};

	const presetButtons = Array.from(
		paneEl.querySelectorAll<HTMLButtonElement>(".tx-freq-preset"),
	);
	const copyButtons = Array.from(
		paneEl.querySelectorAll<HTMLButtonElement>(".tx-copy-btn"),
	);

	const points: PresetPoint[] = presetButtons.map((btn, idx) => {
		const rawFreq = btn.dataset.freq ?? "89.0";
		const parsedFreq = Number.parseFloat(rawFreq);
		const fallbackPct =
			presetButtons.length > 1
				? (idx / (presetButtons.length - 1)) * 100
				: 50;
		const parsedNeedle = Number.parseFloat(
			(btn.dataset.needle ?? `${fallbackPct}`).replace("%", ""),
		);

		return {
			el: btn,
			freqNum: Number.isFinite(parsedFreq) ? parsedFreq : 89.0,
			freqStr: rawFreq,
			kind: btn.dataset.kind ?? "CÂU HỎI",
			mode: btn.dataset.mode ?? "MODE: QUESTION",
			topic: btn.dataset.topic ?? "Câu hỏi",
			needlePct: Number.isFinite(parsedNeedle)
				? parsedNeedle
				: fallbackPct,
			hint: btn.dataset.hint ?? "",
		};
	});

	let activeIndex = 0;
	let isDraggingNeedle = false;
	let transmitTimer: number | undefined;
	const copyTimers = new WeakMap<HTMLButtonElement, number>();

	function clampPct(pct: number): number {
		return Math.max(0, Math.min(100, pct));
	}

	function formatFreq(val: number): string {
		return val.toFixed(1);
	}

	function setNeedleVisual(pct: number): void {
		if (!needleEl) return;
		needleEl.style.left = `${clampPct(pct).toFixed(2)}%`;
	}

	function interpolateFreqFromPct(pct: number): number {
		if (points.length === 0) return 89.0;
		if (points.length === 1) return points[0]!.freqNum;

		const sorted = [...points].sort((a, b) => a.needlePct - b.needlePct);
		const first = sorted[0]!;
		const last = sorted[sorted.length - 1]!;
		const second = sorted[1]!;
		const secondLast = sorted[sorted.length - 2]!;

		if (pct <= first.needlePct) {
			const span = Math.max(0.0001, second.needlePct - first.needlePct);
			const slope = (second.freqNum - first.freqNum) / span;
			return Math.max(0, first.freqNum + slope * (pct - first.needlePct));
		}

		if (pct >= last.needlePct) {
			const span = Math.max(
				0.0001,
				last.needlePct - secondLast.needlePct,
			);
			const slope = (last.freqNum - secondLast.freqNum) / span;
			return Math.max(0, last.freqNum + slope * (pct - last.needlePct));
		}

		for (let i = 0; i < sorted.length - 1; i++) {
			const left = sorted[i]!;
			const right = sorted[i + 1]!;
			if (pct >= left.needlePct && pct <= right.needlePct) {
				const span = Math.max(0.0001, right.needlePct - left.needlePct);
				const t = (pct - left.needlePct) / span;
				return left.freqNum + (right.freqNum - left.freqNum) * t;
			}
		}

		return first.freqNum;
	}

	function findNearestPointIndex(pct: number): number {
		if (points.length === 0) return 0;
		let bestIdx = 0;
		let bestDist = Math.abs(points[0]!.needlePct - pct);

		for (let i = 1; i < points.length; i++) {
			const dist = Math.abs(points[i]!.needlePct - pct);
			if (dist < bestDist) {
				bestDist = dist;
				bestIdx = i;
			}
		}
		return bestIdx;
	}

	function updateCounter(): void {
		if (!counterEl || !messageEl) return;
		counterEl.textContent = `${messageEl.value.length} / ${messageEl.maxLength || 2000}`;
	}

	function tuneToPreset(index: number, updateHint = true): void {
		if (points.length === 0) return;
		const wrapped =
			((index % points.length) + points.length) % points.length;
		activeIndex = wrapped;

		const chosen = points[wrapped]!;
		points.forEach((pt, idx) => {
			const isSelected = idx === wrapped;
			pt.el.classList.toggle("is-active", isSelected);
			pt.el.setAttribute("aria-pressed", String(isSelected));
		});

		if (headerFreqEl) headerFreqEl.textContent = `● ${chosen.freqStr} MHz`;
		if (freqHzEl) freqHzEl.textContent = chosen.freqStr;
		if (freqKindEl) freqKindEl.textContent = chosen.kind;
		if (vfoModeEl) vfoModeEl.textContent = chosen.mode;
		setNeedleVisual(chosen.needlePct);

		if (updateHint && feedbackTextEl && chosen.hint) {
			feedbackTextEl.textContent = chosen.hint;
		}
	}

	function getPctFromClientX(clientX: number): number {
		if (!scaleEl) return 0;
		const rect = scaleEl.getBoundingClientRect();
		if (rect.width <= 0) return 0;
		return clampPct(((clientX - rect.left) / rect.width) * 100);
	}

	function applyDragPct(pct: number): void {
		setNeedleVisual(pct);
		const liveFreq = formatFreq(interpolateFreqFromPct(pct));
		if (headerFreqEl) headerFreqEl.textContent = `● ${liveFreq} MHz`;
		if (freqHzEl) freqHzEl.textContent = liveFreq;
	}

	const onScalePointerDown = (e: PointerEvent) => {
		if (!scaleEl || points.length === 0) return;
		e.preventDefault();
		isDraggingNeedle = true;
		scaleEl.classList.add("is-dragging");
		scaleEl.setPointerCapture(e.pointerId);
		applyDragPct(getPctFromClientX(e.clientX));
	};

	const onScalePointerMove = (e: PointerEvent) => {
		if (!isDraggingNeedle) return;
		applyDragPct(getPctFromClientX(e.clientX));
	};

	const finishNeedleDrag = (e: PointerEvent) => {
		if (!isDraggingNeedle) return;
		isDraggingNeedle = false;
		const finalPct = getPctFromClientX(e.clientX);
		scaleEl?.classList.remove("is-dragging");
		if (scaleEl?.hasPointerCapture(e.pointerId)) {
			scaleEl.releasePointerCapture(e.pointerId);
		}

		const nearestIdx = findNearestPointIndex(finalPct);
		tuneToPreset(nearestIdx, true);
	};

	const onPresetClick = (e: MouseEvent) => {
		const btn = (
			e.target as HTMLElement | null
		)?.closest<HTMLButtonElement>(".tx-freq-preset");
		if (!btn) return;
		const idx = presetButtons.indexOf(btn);
		if (idx !== -1) tuneToPreset(idx, true);
	};

	const onPrev = () => tuneToPreset(activeIndex - 1, true);
	const onNext = () => tuneToPreset(activeIndex + 1, true);
	const onInput = () => updateCounter();

	const onSubmit = (e: SubmitEvent) => {
		e.preventDefault();
		const data = new FormData(formEl);
		const name = String(data.get("name") || "").trim();
		const email = String(data.get("email") || "").trim();
		const message = String(data.get("message") || "").trim();

		if (!name || !email || !message) {
			if (feedbackTextEl) {
				feedbackTextEl.textContent =
					"[ERR] Vui lòng nhập đầy đủ tên, email phản hồi và nội dung tin nhắn.";
			}
			return;
		}

		const activePreset = points[activeIndex];
		const freq = activePreset?.freqStr ?? "89.0";
		const topic = activePreset?.topic ?? "Câu hỏi";

		paneEl?.classList.add("is-transmitting");
		if (statusTagEl) statusTagEl.textContent = "TX_ACTIVE";
		if (feedbackTextEl) {
			feedbackTextEl.textContent = `[TX ${freq} MHz • ${topic}] Đã ghi nhận từ ${name} (${email}). Phản hồi sẽ gửi về email của bạn.`;
		}

		formEl.reset();
		updateCounter();

		window.clearTimeout(transmitTimer);
		transmitTimer = window.setTimeout(() => {
			paneEl?.classList.remove("is-transmitting");
			if (statusTagEl) statusTagEl.textContent = "TX_STANDBY";
		}, 1200);
	};

	const copyHandlers = new Map<HTMLButtonElement, () => void>();
	copyButtons.forEach((btn) => {
		const handler = async () => {
			const val = btn.dataset.copy ?? "";
			if (!val) return;
			try {
				await navigator.clipboard?.writeText(val);
				btn.textContent = "COPIED";
			} catch {
				btn.textContent = "READY";
			}
			const prev = copyTimers.get(btn);
			if (prev) window.clearTimeout(prev);
			const nextTimer = window.setTimeout(() => {
				btn.textContent = "COPY";
			}, 1100);
			copyTimers.set(btn, nextTimer);
		};
		copyHandlers.set(btn, handler);
		btn.addEventListener("click", handler);
	});

	scaleEl?.addEventListener("pointerdown", onScalePointerDown);
	scaleEl?.addEventListener("pointermove", onScalePointerMove);
	scaleEl?.addEventListener("pointerup", finishNeedleDrag);
	scaleEl?.addEventListener("pointercancel", finishNeedleDrag);
	paneEl.addEventListener("click", onPresetClick);
	prevBtn?.addEventListener("click", onPrev);
	nextBtn?.addEventListener("click", onNext);
	messageEl?.addEventListener("input", onInput);
	formEl.addEventListener("submit", onSubmit);

	tuneToPreset(0, false);
	updateCounter();

	return () => {
		scaleEl?.removeEventListener("pointerdown", onScalePointerDown);
		scaleEl?.removeEventListener("pointermove", onScalePointerMove);
		scaleEl?.removeEventListener("pointerup", finishNeedleDrag);
		scaleEl?.removeEventListener("pointercancel", finishNeedleDrag);
		paneEl.removeEventListener("click", onPresetClick);
		prevBtn?.removeEventListener("click", onPrev);
		nextBtn?.removeEventListener("click", onNext);
		messageEl?.removeEventListener("input", onInput);
		formEl.removeEventListener("submit", onSubmit);
		copyHandlers.forEach((handler, btn) => {
			btn.removeEventListener("click", handler);
			const prev = copyTimers.get(btn);
			if (prev) window.clearTimeout(prev);
		});
		window.clearTimeout(transmitTimer);
	};
}
