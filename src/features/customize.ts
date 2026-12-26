export function initCustomizePlayground(): () => void {
	const paneEl = document.querySelector<HTMLElement>(".cz-bay-pane");
	if (!paneEl) return () => {};

	const rootEl = document.documentElement;
	const tabGroupEl = paneEl.querySelector<HTMLElement>(".cz-tab-group");
	const tabButtons = Array.from(
		paneEl.querySelectorAll<HTMLButtonElement>(".cz-tab-btn[data-rack]"),
	);
	const rackPanels = Array.from(
		paneEl.querySelectorAll<HTMLElement>(".cz-rack-panel[data-rack-panel]"),
	);
	const tokenCards = Array.from(
		paneEl.querySelectorAll<HTMLElement>(".cz-token-card[data-var]"),
	);
	const flagControls = Array.from(
		paneEl.querySelectorAll<HTMLButtonElement>("[data-flag]"),
	);
	const fitButtons = Array.from(
		paneEl.querySelectorAll<HTMLButtonElement>(".cz-chip-btn[data-fit-mode]"),
	);
	const bezierPresetButtons = Array.from(
		paneEl.querySelectorAll<HTMLButtonElement>(".cz-chip-btn[data-bezier]"),
	);
	const palettePresetButtons = Array.from(
		paneEl.querySelectorAll<HTMLButtonElement>(".cz-chip-btn[data-palette-preset]"),
	);
	const slotButtons = Array.from(
		paneEl.querySelectorAll<HTMLButtonElement>(".cz-slot-btn[data-slot]"),
	);
	const breakerRows = Array.from(
		paneEl.querySelectorAll<HTMLButtonElement>(".cz-breaker-row[data-flag]"),
	);

	const holdCompareBtn = document.getElementById("cz-hold-compare");
	const pingSpringBtn = document.getElementById("cz-ping-spring");
	const resetBtn = document.getElementById("cz-reset-btn");
	const copyJsonBtn = document.getElementById("cz-copy-json");
	const applyCssBtn = document.getElementById("cz-apply-css");
	const applyBezierBtn = document.getElementById("cz-apply-bezier");
	const testMotionBtn = document.getElementById("cz-test-motion");
	const testTickBtn = document.getElementById("cz-test-tick");

	const x1Input = document.getElementById("cz-x1") as HTMLInputElement | null;
	const y1Input = document.getElementById("cz-y1") as HTMLInputElement | null;
	const x2Input = document.getElementById("cz-x2") as HTMLInputElement | null;
	const y2Input = document.getElementById("cz-y2") as HTMLInputElement | null;
	const overshootInput = document.getElementById("cz-overshoot") as HTMLInputElement | null;
	const durationInput = document.getElementById("cz-duration") as HTMLInputElement | null;
	const delayInput = document.getElementById("cz-delay") as HTMLInputElement | null;
	const bezierInput = document.getElementById("cz-bezier-input") as HTMLInputElement | null;

	const scanlineInput = document.getElementById("cz-scanline") as HTMLInputElement | null;
	const glowInput = document.getElementById("cz-glow") as HTMLInputElement | null;
	const contrastInput = document.getElementById("cz-contrast") as HTMLInputElement | null;
	const satInput = document.getElementById("cz-sat") as HTMLInputElement | null;
	const scaleInput = document.getElementById("cz-scale") as HTMLInputElement | null;
	const fontScaleInput = document.getElementById("cz-font-scale") as HTMLInputElement | null;
	const radiusInput = document.getElementById("cz-radius") as HTMLInputElement | null;
	const borderInput = document.getElementById("cz-border") as HTMLInputElement | null;
	const gapInput = document.getElementById("cz-gap") as HTMLInputElement | null;
	const padInput = document.getElementById("cz-pad") as HTMLInputElement | null;
	const sfxGainInput = document.getElementById("cz-sfx-gain") as HTMLInputElement | null;

	const x1ValEl = document.getElementById("cz-x1-val");
	const y1ValEl = document.getElementById("cz-y1-val");
	const x2ValEl = document.getElementById("cz-x2-val");
	const y2ValEl = document.getElementById("cz-y2-val");
	const overshootValEl = document.getElementById("cz-overshoot-val");
	const durationValEl = document.getElementById("cz-duration-val");
	const delayValEl = document.getElementById("cz-delay-val");
	const scanlineValEl = document.getElementById("cz-scanline-val");
	const glowValEl = document.getElementById("cz-glow-val");
	const contrastValEl = document.getElementById("cz-contrast-val");
	const satValEl = document.getElementById("cz-sat-val");
	const scaleValEl = document.getElementById("cz-scale-val");
	const fontScaleValEl = document.getElementById("cz-font-scale-val");
	const radiusValEl = document.getElementById("cz-radius-val");
	const borderValEl = document.getElementById("cz-border-val");
	const gapValEl = document.getElementById("cz-gap-val");
	const padValEl = document.getElementById("cz-pad-val");
	const sfxGainValEl = document.getElementById("cz-sfx-gain-val");

	const contrastBadgeEl = document.getElementById("cz-contrast-badge");
	const fitSummaryEl = document.getElementById("cz-fit-summary");
	const geoSummaryEl = document.getElementById("cz-geo-summary");
	const diffCountEl = document.getElementById("cz-diff-count");
	const diagRackEl = document.getElementById("cz-diag-rack");
	const diagFitEl = document.getElementById("cz-diag-fit");
	const diagMotionEl = document.getElementById("cz-diag-motion");
	const diagContrastEl = document.getElementById("cz-diag-contrast");
	const diagAudioEl = document.getElementById("cz-diag-audio");
	const diagBreakersEl = document.getElementById("cz-diag-breakers");
	const bezierReadoutEl = document.getElementById("cz-bezier-readout");
	const scopePeakEl = document.getElementById("cz-scope-peak");
	const curveSvgEl = document.getElementById("cz-curve-svg") as SVGSVGElement | null;
	const curvePathEl = document.getElementById("cz-curve-path");
	const handle1LineEl = document.getElementById("cz-handle1-line");
	const handle2LineEl = document.getElementById("cz-handle2-line");
	const p1DotEl = document.getElementById("cz-p1-dot");
	const p2DotEl = document.getElementById("cz-p2-dot");
	const headerFitEl = document.getElementById("cz-header-fit");
	const breakerCountEl = document.getElementById("cz-breaker-count");
	const puckEl = document.getElementById("cz-spring-puck");
	const patchLogEl = document.getElementById("cz-patch-log-text");
	const jsonEditorEl = document.getElementById("cz-json-editor") as HTMLTextAreaElement | null;
	const cssEditorEl = document.getElementById("cz-css-editor") as HTMLTextAreaElement | null;

	let styleOverrideEl = document.getElementById("cz-live-style-override") as HTMLStyleElement | null;
	if (!styleOverrideEl) {
		styleOverrideEl = document.createElement("style");
		styleOverrideEl.id = "cz-live-style-override";
		document.head.appendChild(styleOverrideEl);
	}

	const savedRootVars: Record<string, string> = {};
	const flagMap = new Map<string, boolean>([
		["scanlines", true],
		["surge", true],
		["vignette", true],
		["springs", true],
		["flat-motion", false],
		["nav-bus", true],
		["logo-crt", true],
		["vfo-scale", true],
		["tx-guide", true],
		["high-contrast", false],
		["click-sfx", false],
		["patch-log", true],
	]);

	let activeRack = "palette";
	let activeFit = "100vh";
	let activeSlot = "SLOT-1";
	let isComparingStock = false;
	let pingTimer: number | undefined;
	let copyTimer: number | undefined;
	let logDebounceTimer: number | undefined;
	let audioCtx: AudioContext | null = null;
	let tabOverflowObserver: IntersectionObserver | null = null;

	function clamp(val: number, min: number, max: number): number {
		return Math.max(min, Math.min(max, val));
	}

	function setLog(msg: string, immediate = false): void {
		if (!patchLogEl) return;
		window.clearTimeout(logDebounceTimer);
		if (immediate) {
			patchLogEl.textContent = `> ${msg}`;
			return;
		}
		logDebounceTimer = window.setTimeout(() => {
			patchLogEl.textContent = `> ${msg}`;
		}, 120);
	}

	function parseHexToRgb(hex: string): [number, number, number] | null {
		const raw = hex.trim().replace(/^#/, "");
		if (raw.length === 3) {
			const r = parseInt(raw[0]! + raw[0]!, 16);
			const g = parseInt(raw[1]! + raw[1]!, 16);
			const b = parseInt(raw[2]! + raw[2]!, 16);
			return Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b) ? null : [r, g, b];
		}
		if (raw.length === 6 || raw.length === 8) {
			const r = parseInt(raw.slice(0, 2), 16);
			const g = parseInt(raw.slice(2, 4), 16);
			const b = parseInt(raw.slice(4, 6), 16);
			return Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b) ? null : [r, g, b];
		}
		return null;
	}

	function relativeLuminance([r, g, b]: [number, number, number]): number {
		const ch = [r, g, b].map((v) => {
			const s = v / 255;
			return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
		});
		return 0.2126 * ch[0]! + 0.7152 * ch[1]! + 0.0722 * ch[2]!;
	}

	function updateContrastBadge(): void {
		if (!contrastBadgeEl) return;
		const fgCard = tokenCards.find((c) => c.dataset.var === "--text-main");
		const bgCard = tokenCards.find((c) => c.dataset.var === "--bg-card");
		const fgHex = fgCard?.querySelector<HTMLInputElement>('input[type="text"]')?.value ?? "#ffffff";
		const bgHex = bgCard?.querySelector<HTMLInputElement>('input[type="text"]')?.value ?? "#081548";
		const fgRgb = parseHexToRgb(fgHex);
		const bgRgb = parseHexToRgb(bgHex);
		if (!fgRgb || !bgRgb) return;

		const l1 = relativeLuminance(fgRgb);
		const l2 = relativeLuminance(bgRgb);
		const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
		const grade = ratio >= 7 ? "AAA" : ratio >= 4.5 ? "AA" : ratio >= 3 ? "AA-LG" : "LOW";
		contrastBadgeEl.textContent = `${grade} · ${ratio.toFixed(1)}:1`;
		contrastBadgeEl.classList.toggle("is-aa", ratio >= 4.5 && ratio < 7);
		contrastBadgeEl.classList.toggle("is-fail", ratio < 4.5);
		if (diagContrastEl) {
			diagContrastEl.textContent = `${grade} · ${ratio.toFixed(1)}:1`;
		}
	}

	function playDetentTick(force = false): void {
		if (!force && !flagMap.get("click-sfx")) return;
		const gainPct = Number(sfxGainInput?.value ?? 25) / 100;
		if (gainPct <= 0) return;
		try {
			const Ctx =
				window.AudioContext ||
				(window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
			if (!Ctx) return;
			if (!audioCtx) audioCtx = new Ctx();
			if (audioCtx.state === "suspended") {
				void audioCtx.resume();
			}
			const osc = audioCtx.createOscillator();
			const gain = audioCtx.createGain();
			osc.type = "triangle";
			osc.frequency.setValueAtTime(640, audioCtx.currentTime);
			osc.frequency.exponentialRampToValueAtTime(180, audioCtx.currentTime + 0.025);
			gain.gain.setValueAtTime(Math.min(0.18, gainPct * 0.14), audioCtx.currentTime);
			gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.028);
			osc.connect(gain);
			gain.connect(audioCtx.destination);
			osc.start();
			osc.stop(audioCtx.currentTime + 0.03);
		} catch {
			// Ignore audio errors
		}
	}

	function setRootVar(name: string, value: string): void {
		if (!(name in savedRootVars)) {
			savedRootVars[name] = rootEl.style.getPropertyValue(name);
		}
		rootEl.style.setProperty(name, value);
	}

	function restoreRootVars(): void {
		Object.entries(savedRootVars).forEach(([name, prev]) => {
			if (prev) {
				rootEl.style.setProperty(name, prev);
			} else {
				rootEl.style.removeProperty(name);
			}
		});
	}

	function syncPressedGroup(buttons: HTMLButtonElement[], activeBtn: HTMLButtonElement | null): void {
		buttons.forEach((b) => {
			const isMatch = b === activeBtn;
			b.classList.toggle("is-active", isMatch);
			b.setAttribute("aria-pressed", String(isMatch));
		});
	}

	function syncFlagControls(): void {
		flagControls.forEach((ctrl) => {
			const flag = ctrl.dataset.flag;
			if (!flag) return;
			const isOn = Boolean(flagMap.get(flag));
			ctrl.classList.toggle("is-on", isOn);
			ctrl.setAttribute("aria-pressed", String(isOn));

			if (ctrl.classList.contains("cz-breaker-row")) {
				const strong = ctrl.querySelector("strong");
				if (strong) strong.textContent = isOn ? "ON" : "OFF";
			} else if (ctrl.classList.contains("cz-module-card")) {
				const stateEl = ctrl.querySelector(".cz-module-state");
				if (stateEl) stateEl.textContent = isOn ? "ON" : "OFF";
			} else if (ctrl.classList.contains("cz-pill-toggle")) {
				const label = ctrl.dataset.label ?? flag.toUpperCase();
				ctrl.textContent = `${label}: ${isOn ? "ON" : "OFF"}`;
			}
		});

		const onCount = breakerRows.filter((b) => b.classList.contains("is-on")).length;
		if (breakerCountEl) {
			breakerCountEl.textContent = `${onCount}/${breakerRows.length} ON`;
		}
		if (diagBreakersEl) {
			diagBreakersEl.textContent = `${onCount} / ${breakerRows.length}`;
		}
	}

	function getEffectiveBezier(): {
		x1: number;
		y1: number;
		x2: number;
		y2: number;
		str: string;
	} {
		const rawX1 = clamp(Number(x1Input?.value ?? 0.075), 0, 1);
		const rawX2 = clamp(Number(x2Input?.value ?? 0.165), 0, 1);
		const mult = Number(overshootInput?.value ?? 1);
		const baseY1 = Number(y1Input?.value ?? 0.82);
		const baseY2 = Number(y2Input?.value ?? 1.5);

		// Scale excursion relative to 1.0 baseline so overshoot multiplier shapes bounce cleanly
		const y1 = clamp(1 + (baseY1 - 1) * mult, -1.8, 3.2);
		const y2 = clamp(1 + (baseY2 - 1) * mult, -1.8, 3.2);

		return {
			x1: rawX1,
			y1,
			x2: rawX2,
			y2,
			str: `cubic-bezier(${rawX1.toFixed(3)}, ${y1.toFixed(3)}, ${rawX2.toFixed(3)}, ${y2.toFixed(3)})`,
		};
	}

	function updateBezierScope(x1: number, y1: number, x2: number, y2: number): void {
		const startX = 16;
		const endX = 164;
		const startY = 86;
		const endY = 36;
		const spanX = endX - startX;
		const unitY = startY - endY; // 50px for y = 0 -> 1

		const mapX = (t: number) => clamp(startX + clamp(t, 0, 1) * spanX, 8, 172);
		const mapY = (v: number) => clamp(startY - v * unitY, 6, 114);

		const c1x = mapX(x1);
		const c1y = mapY(y1);
		const c2x = mapX(x2);
		const c2y = mapY(y2);

		if (curvePathEl) {
			curvePathEl.setAttribute(
				"d",
				`M ${startX} ${startY} C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${endX} ${endY}`,
			);
		}
		if (handle1LineEl) {
			handle1LineEl.setAttribute("x1", String(startX));
			handle1LineEl.setAttribute("y1", String(startY));
			handle1LineEl.setAttribute("x2", c1x.toFixed(1));
			handle1LineEl.setAttribute("y2", c1y.toFixed(1));
		}
		if (handle2LineEl) {
			handle2LineEl.setAttribute("x1", String(endX));
			handle2LineEl.setAttribute("y1", String(endY));
			handle2LineEl.setAttribute("x2", c2x.toFixed(1));
			handle2LineEl.setAttribute("y2", c2y.toFixed(1));
		}
		if (p1DotEl) {
			p1DotEl.setAttribute("cx", c1x.toFixed(1));
			p1DotEl.setAttribute("cy", c1y.toFixed(1));
			p1DotEl.setAttribute("aria-valuetext", `X ${x1.toFixed(3)}, Y ${y1.toFixed(3)}`);
		}
		if (p2DotEl) {
			p2DotEl.setAttribute("cx", c2x.toFixed(1));
			p2DotEl.setAttribute("cy", c2y.toFixed(1));
			p2DotEl.setAttribute("aria-valuetext", `X ${x2.toFixed(3)}, Y ${y2.toFixed(3)}`);
		}
		if (scopePeakEl) {
			scopePeakEl.textContent = `Y2: ${y2.toFixed(2)}`;
		}
	}

	function syncJsonPreview(): void {
		if (!jsonEditorEl) return;
		const b = getEffectiveBezier();
		jsonEditorEl.value = JSON.stringify(
			{
				rack: activeRack,
				slot: activeSlot,
				fit: activeFit,
				bezier: {
					x1: b.x1,
					y1: Number(b.y1.toFixed(3)),
					x2: b.x2,
					y2: Number(b.y2.toFixed(3)),
					overshootMult: Number(overshootInput?.value ?? 1),
					durationMs: Number(durationInput?.value ?? 220),
					delayMs: Number(delayInput?.value ?? 0),
				},
				scale: Number(scaleInput?.value ?? 1),
				fontScale: Number(fontScaleInput?.value ?? 1),
				scanline: Number(scanlineInput?.value ?? 35),
				glow: Number(glowInput?.value ?? 60),
				saved: false,
			},
			null,
			2,
		);
	}

	const sliders = [
		x1Input,
		y1Input,
		x2Input,
		y2Input,
		overshootInput,
		durationInput,
		delayInput,
		scanlineInput,
		glowInput,
		contrastInput,
		satInput,
		scaleInput,
		fontScaleInput,
		radiusInput,
		borderInput,
		gapInput,
		padInput,
		sfxGainInput,
	].filter((el): el is HTMLInputElement => Boolean(el));

	function syncSliderGauge(el: HTMLInputElement): void {
		const wrap = el.closest<HTMLElement>(".cz-cli-range-wrap");
		if (!wrap) return;
		const min = Number(el.min || 0);
		const max = Number(el.max || 100);
		const val = Number(el.value || 0);
		const pct = max > min ? clamp(((val - min) / (max - min)) * 100, 0, 100) : 0;
		wrap.style.setProperty("--cz-pct", `${pct.toFixed(2)}%`);
	}

	function syncAllSliderGauges(): void {
		sliders.forEach(syncSliderGauge);
	}

	function applyLivePreview(updateTextBox = true): void {
		if (isComparingStock) return;

		const b = getEffectiveBezier();
		const overshootMult = Number(overshootInput?.value ?? 1);
		const duration = Number(durationInput?.value ?? 220);
		const delay = Number(delayInput?.value ?? 0);
		const scanline = Number(scanlineInput?.value ?? 35);
		const glow = Number(glowInput?.value ?? 60);
		const contrast = Number(contrastInput?.value ?? 100);
		const sat = Number(satInput?.value ?? 100);
		const scale = Number(scaleInput?.value ?? 1);
		const fontScale = Number(fontScaleInput?.value ?? 1);
		const radius = Number(radiusInput?.value ?? 10);
		const border = Number(borderInput?.value ?? 2);
		const gap = Number(gapInput?.value ?? 0.85);
		const pad = Number(padInput?.value ?? 0.8);
		const sfxGain = Number(sfxGainInput?.value ?? 25);

		if (x1ValEl) x1ValEl.textContent = b.x1.toFixed(3);
		if (y1ValEl) y1ValEl.textContent = b.y1.toFixed(3);
		if (x2ValEl) x2ValEl.textContent = b.x2.toFixed(3);
		if (y2ValEl) y2ValEl.textContent = b.y2.toFixed(3);
		if (overshootValEl) overshootValEl.textContent = `${overshootMult.toFixed(2)}x`;
		if (durationValEl) durationValEl.textContent = `${duration}ms`;
		if (delayValEl) delayValEl.textContent = `${delay}ms`;
		if (scanlineValEl) scanlineValEl.textContent = `${scanline}%`;
		if (glowValEl) glowValEl.textContent = `${glow}%`;
		if (contrastValEl) contrastValEl.textContent = `${contrast}%`;
		if (satValEl) satValEl.textContent = `${sat}%`;
		if (scaleValEl) scaleValEl.textContent = `${scale.toFixed(2)}x`;
		if (fontScaleValEl) fontScaleValEl.textContent = `${fontScale.toFixed(2)}x`;
		if (radiusValEl) radiusValEl.textContent = `${radius}px`;
		if (borderValEl) borderValEl.textContent = `${border}px`;
		if (gapValEl) gapValEl.textContent = `${gap.toFixed(2)}rem`;
		if (padValEl) padValEl.textContent = `${pad.toFixed(2)}rem`;
		if (sfxGainValEl) sfxGainValEl.textContent = `${sfxGain}%`;

		if (bezierReadoutEl) bezierReadoutEl.textContent = b.str;
		if (updateTextBox && bezierInput && document.activeElement !== bezierInput) {
			bezierInput.value = b.str;
		}
		updateBezierScope(b.x1, b.y1, b.x2, b.y2);

		const springsOn = Boolean(flagMap.get("springs"));
		const flatMotion = Boolean(flagMap.get("flat-motion"));
		const activeEase = flatMotion || !springsOn ? "ease-out" : b.str;
		const activeMs = flatMotion ? "60ms" : `${duration}ms`;
		const activeDelay = flatMotion ? "0ms" : `${delay}ms`;

		paneEl?.style.setProperty("--cz-scale", String(scale));
		paneEl?.style.setProperty("--cz-font-scale", String(fontScale));
		paneEl?.style.setProperty("--cz-radius", `${radius}px`);
		paneEl?.style.setProperty("--cz-border-w", `${border}px`);
		paneEl?.style.setProperty("--cz-gap", `${gap}rem`);
		paneEl?.style.setProperty("--cz-pad", `${pad}rem`);
		paneEl?.style.setProperty("--cz-scanline-alpha", String(scanline / 100));
		paneEl?.style.setProperty("--cz-glow-strength", String(glow / 100));
		paneEl?.style.setProperty("--cz-contrast", String(contrast / 100));
		paneEl?.style.setProperty("--cz-saturate", String(sat / 100));
		paneEl?.style.setProperty("--cz-spring-ease", activeEase);
		paneEl?.style.setProperty("--cz-motion-ms", activeMs);
		paneEl?.style.setProperty("--cz-motion-delay", activeDelay);

		tokenCards.forEach((card) => {
			const varName = card.dataset.var;
			const hexInput = card.querySelector<HTMLInputElement>('input[type="text"]');
			if (varName && hexInput && /^#[0-9a-fA-F]{3,8}$/.test(hexInput.value.trim())) {
				setRootVar(varName, hexInput.value.trim());
			}
		});

		paneEl?.classList.toggle("cz-fit-fluid", activeFit === "fluid");
		paneEl?.classList.toggle("cz-fit-compact", activeFit === "compact");
		paneEl?.classList.toggle("cz-fit-narrow-fit", activeFit === "narrow-fit");
		paneEl?.classList.toggle("cz-scanlines-off", !flagMap.get("scanlines"));
		paneEl?.classList.toggle("cz-surge-off", !flagMap.get("surge"));
		paneEl?.classList.toggle("cz-vignette-off", !flagMap.get("vignette"));
		paneEl?.classList.toggle("cz-high-contrast", Boolean(flagMap.get("high-contrast")));
		paneEl?.classList.toggle("cz-log-hidden", !flagMap.get("patch-log"));

		if (styleOverrideEl) {
			styleOverrideEl.textContent = cssEditorEl?.value ?? "";
		}

		if (fitSummaryEl) {
			fitSummaryEl.textContent = `${activeFit.toUpperCase()} // ${scale.toFixed(2)}× UI · ${fontScale.toFixed(2)}× TXT`;
		}
		if (geoSummaryEl) {
			geoSummaryEl.textContent = `R:${radius}px · B:${border}px · G:${gap.toFixed(2)}rem · P:${pad.toFixed(2)}rem`;
		}
		if (diagRackEl) diagRackEl.textContent = activeRack.toUpperCase();
		if (diagFitEl) diagFitEl.textContent = activeFit.toUpperCase();
		if (diagMotionEl) diagMotionEl.textContent = `${activeMs} / ${activeDelay}`;
		if (diagAudioEl) {
			diagAudioEl.textContent = `${flagMap.get("click-sfx") ? "ACTIVE" : "MUTED"} · ${sfxGain}%`;
		}

		if (diffCountEl) {
			let modified = 0;
			tokenCards.forEach((card) => {
				const def = (card.dataset.default ?? "").toLowerCase();
				const cur = (card.querySelector<HTMLInputElement>('input[type="text"]')?.value ?? "").trim().toLowerCase();
				if (def && cur && def !== cur) modified++;
			});
			const defaults: Array<[HTMLInputElement | null, number]> = [
				[x1Input, 0.075],
				[y1Input, 0.82],
				[x2Input, 0.165],
				[y2Input, 1.5],
				[overshootInput, 1],
				[durationInput, 220],
				[delayInput, 0],
				[scanlineInput, 35],
				[glowInput, 60],
				[contrastInput, 100],
				[satInput, 100],
				[scaleInput, 1],
				[fontScaleInput, 1],
				[radiusInput, 10],
				[borderInput, 2],
				[gapInput, 0.85],
				[padInput, 0.8],
				[sfxGainInput, 25],
			];
			defaults.forEach(([el, def]) => {
				if (el && Math.abs(Number(el.value) - def) > 0.0005) modified++;
			});
			if (activeFit !== "100vh") modified++;
			if ((cssEditorEl?.value ?? "").trim()) modified++;
			diffCountEl.textContent = `${modified} modified`;
		}

		updateContrastBadge();
		syncJsonPreview();
	}

	const palettePresets: Record<string, Record<string, string>> = {
		navy: {
			"--bg-main": "#030c33",
			"--bg-card": "#081548",
			"--color-primary": "#132ad4",
			"--phosphor-led": "#8ac926",
			"--text-main": "#ffffff",
			"--border-color": "#6b87ff",
		},
		amber: {
			"--bg-main": "#140e04",
			"--bg-card": "#241908",
			"--color-primary": "#c77d00",
			"--phosphor-led": "#ffca3a",
			"--text-main": "#fff4d6",
			"--border-color": "#e09f3e",
		},
		phosphor: {
			"--bg-main": "#03140b",
			"--bg-card": "#082415",
			"--color-primary": "#1e7a46",
			"--phosphor-led": "#4dff91",
			"--text-main": "#e4ffef",
			"--border-color": "#38b068",
		},
		crimson: {
			"--bg-main": "#17050b",
			"--bg-card": "#2a0a16",
			"--color-primary": "#b5174d",
			"--phosphor-led": "#ff595e",
			"--text-main": "#ffeaf0",
			"--border-color": "#ff4d6d",
		},
		mono: {
			"--bg-main": "#090b10",
			"--bg-card": "#141820",
			"--color-primary": "#4a5568",
			"--phosphor-led": "#e2e8f0",
			"--text-main": "#ffffff",
			"--border-color": "#cbd5e1",
		},
	};

	const onPalettePresetClick = (e: MouseEvent) => {
		const btn = (e.target as HTMLElement | null)?.closest<HTMLButtonElement>(".cz-chip-btn[data-palette-preset]");
		const presetKey = btn?.dataset.palettePreset;
		if (!btn || !presetKey) return;
		const map = palettePresets[presetKey];
		if (!map) return;

		tokenCards.forEach((card) => {
			const varName = card.dataset.var;
			const pinBtn = card.querySelector<HTMLButtonElement>(".cz-pin-btn");
			if (!varName || pinBtn?.classList.contains("is-pinned")) return;
			const nextHex = map[varName];
			if (!nextHex) return;
			const colorEl = card.querySelector<HTMLInputElement>('input[type="color"]');
			const textEl = card.querySelector<HTMLInputElement>('input[type="text"]');
			if (colorEl) colorEl.value = nextHex;
			if (textEl) textEl.value = nextHex.toUpperCase();
		});

		syncPressedGroup(palettePresetButtons, btn);
		playDetentTick();
		applyLivePreview();
		setLog(`PALETTE_PRESET -> ${btn.textContent?.trim() ?? presetKey.toUpperCase()}`, true);
	};

	function parseBezierString(inputStr: string): [number, number, number, number] | null {
		const match =
			inputStr.match(
				/cubic-bezier\(\s*([+-]?\d*\.?\d+)\s*,\s*([+-]?\d*\.?\d+)\s*,\s*([+-]?\d*\.?\d+)\s*,\s*([+-]?\d*\.?\d+)\s*\)/i,
			) ??
			inputStr.match(
				/^\s*([+-]?\d*\.?\d+)\s*,\s*([+-]?\d*\.?\d+)\s*,\s*([+-]?\d*\.?\d+)\s*,\s*([+-]?\d*\.?\d+)\s*$/,
			);
		if (!match) return null;
		const nums = match.slice(1, 5).map(Number);
		if (nums.some((n) => !Number.isFinite(n))) return null;
		return [
			clamp(nums[0]!, 0, 1),
			clamp(nums[1]!, -1.8, 3.2),
			clamp(nums[2]!, 0, 1),
			clamp(nums[3]!, -1.8, 3.2),
		];
	}

	const onBezierPresetClick = (e: MouseEvent) => {
		const btn = (e.target as HTMLElement | null)?.closest<HTMLButtonElement>(".cz-chip-btn[data-bezier]");
		if (!btn?.dataset.bezier) return;
		const parts = btn.dataset.bezier.split(",").map(Number);
		if (parts.length !== 4 || parts.some((n) => !Number.isFinite(n))) return;

		if (x1Input) x1Input.value = String(clamp(parts[0]!, 0, 1));
		if (y1Input) y1Input.value = String(clamp(parts[1]!, -1.5, 2.5));
		if (x2Input) x2Input.value = String(clamp(parts[2]!, 0, 1));
		if (y2Input) y2Input.value = String(clamp(parts[3]!, -1.5, 2.8));
		if (overshootInput) overshootInput.value = "1";

		syncPressedGroup(bezierPresetButtons, btn);
		syncAllSliderGauges();
		playDetentTick();
		applyLivePreview(true);
		setLog(`BEZIER_PRESET -> ${btn.textContent?.trim() ?? "CUSTOM"}`, true);
	};

	const onApplyBezier = () => {
		const parsed = parseBezierString(bezierInput?.value ?? "");
		if (!parsed) {
			setLog("[ERR] Format sai. Dùng: cubic-bezier(x1, y1, x2, y2)", true);
			return;
		}
		if (x1Input) x1Input.value = String(parsed[0]);
		if (y1Input) y1Input.value = String(parsed[1]);
		if (x2Input) x2Input.value = String(parsed[2]);
		if (y2Input) y2Input.value = String(parsed[3]);
		if (overshootInput) overshootInput.value = "1";

		syncPressedGroup(bezierPresetButtons, null);
		syncAllSliderGauges();
		playDetentTick();
		applyLivePreview(true);
		setLog(`APPLIED ${getEffectiveBezier().str}`, true);
	};

	function selectRack(rackKey: string, focusTab = false): void {
		activeRack = rackKey;
		let activeBtn: HTMLButtonElement | null = null;

		tabButtons.forEach((btn) => {
			const isMatch = btn.dataset.rack === rackKey;
			btn.classList.toggle("is-active", isMatch);
			btn.setAttribute("aria-selected", String(isMatch));
			btn.tabIndex = isMatch ? 0 : -1;
			if (isMatch) activeBtn = btn;
		});

		rackPanels.forEach((panel) => {
			const isMatch = panel.dataset.rackPanel === rackKey;
			panel.classList.toggle("is-active", isMatch);
			if (isMatch) {
				panel.hidden = false;
			} else {
				// Use hidden="until-found" for find-in-page support; falls back to boolean hidden
				(panel as HTMLElement & { hidden: boolean | "until-found" }).hidden = "until-found";
			}
		});

		if (activeBtn) {
			const targetBtn: HTMLButtonElement = activeBtn;
			targetBtn.scrollIntoView({ block: "nearest", inline: "nearest" });
			if (focusTab) targetBtn.focus();
		}

		playDetentTick();
		syncJsonPreview();
		if (diagRackEl) diagRackEl.textContent = activeRack.toUpperCase();
		setLog(`RACK // ${rackKey.toUpperCase()}`, true);
	}

	const onTabClick = (e: MouseEvent) => {
		const btn = (e.target as HTMLElement | null)?.closest<HTMLButtonElement>(".cz-tab-btn");
		if (btn?.dataset.rack) selectRack(btn.dataset.rack);
	};

	// Roving tabindex keyboard navigation (ArrowLeft/ArrowRight/Home/End) — selection follows focus
	const onTabKeyDown = (e: KeyboardEvent) => {
		if (!tabButtons.length) return;
		const currentIdx = tabButtons.findIndex((b) => b === document.activeElement);
		if (currentIdx === -1) return;

		let nextIdx = currentIdx;
		if (e.key === "ArrowRight") {
			nextIdx = (currentIdx + 1) % tabButtons.length;
		} else if (e.key === "ArrowLeft") {
			nextIdx = (currentIdx - 1 + tabButtons.length) % tabButtons.length;
		} else if (e.key === "Home") {
			nextIdx = 0;
		} else if (e.key === "End") {
			nextIdx = tabButtons.length - 1;
		} else {
			return;
		}

		e.preventDefault();
		const nextRack = tabButtons[nextIdx]?.dataset.rack;
		if (nextRack) selectRack(nextRack, true);
	};

	const onPanelBeforeMatch = (e: Event) => {
		const panel = (e.target as HTMLElement | null)?.closest<HTMLElement>(".cz-rack-panel[data-rack-panel]");
		const rackKey = panel?.dataset.rackPanel;
		if (rackKey) selectRack(rackKey, false);
	};

	const onTokenInput = (e: Event) => {
		const target = e.target as HTMLInputElement | null;
		const card = target?.closest<HTMLElement>(".cz-token-card");
		if (!target || !card) return;
		const colorEl = card.querySelector<HTMLInputElement>('input[type="color"]');
		const textEl = card.querySelector<HTMLInputElement>('input[type="text"]');
		if (!colorEl || !textEl) return;

		if (target === colorEl) {
			textEl.value = colorEl.value.toUpperCase();
		} else if (target === textEl && /^#[0-9a-fA-F]{6}$/.test(textEl.value.trim())) {
			colorEl.value = textEl.value.trim();
		}
		syncPressedGroup(palettePresetButtons, null);
		applyLivePreview();
		setLog(`TOKEN ${card.dataset.var ?? ""} -> ${textEl.value}`);
	};

	const onPinClick = (e: MouseEvent) => {
		const btn = (e.target as HTMLElement | null)?.closest<HTMLButtonElement>(".cz-pin-btn");
		if (!btn) return;
		const nextPinned = !btn.classList.contains("is-pinned");
		btn.classList.toggle("is-pinned", nextPinned);
		btn.setAttribute("aria-pressed", String(nextPinned));
		playDetentTick();
		setLog(`PIN_${nextPinned ? "LOCKED" : "RELEASED"} // ${btn.dataset.pin ?? "token"}`, true);
	};

	const onFlagClick = (e: MouseEvent) => {
		const ctrl = (e.target as HTMLElement | null)?.closest<HTMLButtonElement>("[data-flag]");
		if (!ctrl?.dataset.flag) return;
		const flag = ctrl.dataset.flag;
		const nextOn = !flagMap.get(flag);
		flagMap.set(flag, nextOn);
		syncFlagControls();
		playDetentTick();
		applyLivePreview();
		setLog(`${flag.toUpperCase()} -> ${nextOn ? "ON" : "OFF"}`, true);
	};

	const onFitClick = (e: MouseEvent) => {
		const btn = (e.target as HTMLElement | null)?.closest<HTMLButtonElement>(".cz-chip-btn[data-fit-mode]");
		if (!btn?.dataset.fitMode) return;
		activeFit = btn.dataset.fitMode;
		syncPressedGroup(fitButtons, btn);
		if (headerFitEl) headerFitEl.textContent = `FIT // ${activeFit.toUpperCase()}`;
		playDetentTick();
		applyLivePreview();
		setLog(`FIT_MODE -> ${activeFit.toUpperCase()}`, true);
	};

	const onSlotClick = (e: MouseEvent) => {
		const btn = (e.target as HTMLElement | null)?.closest<HTMLButtonElement>(".cz-slot-btn[data-slot]");
		if (!btn?.dataset.slot) return;
		activeSlot = btn.dataset.slot;
		syncPressedGroup(slotButtons, btn);
		playDetentTick();
		syncJsonPreview();
		setLog(`SESSION_SLOT // ${activeSlot} (no save)`, true);
	};

	const onPing = () => {
		if (!puckEl) return;
		const delayMs = flagMap.get("flat-motion") ? 0 : Number(delayInput?.value ?? 0);
		puckEl.classList.remove("is-pinged");
		void puckEl.offsetWidth;
		puckEl.classList.add("is-pinged");
		playDetentTick();
		window.clearTimeout(pingTimer);
		pingTimer = window.setTimeout(() => puckEl.classList.remove("is-pinged"), 480 + delayMs);
		setLog(`SPRING_PING // ${getEffectiveBezier().str}`, true);
	};

	const onReset = () => {
		tokenCards.forEach((card) => {
			const def = card.dataset.default ?? "#030c33";
			const colorEl = card.querySelector<HTMLInputElement>('input[type="color"]');
			const textEl = card.querySelector<HTMLInputElement>('input[type="text"]');
			if (colorEl) colorEl.value = def;
			if (textEl) textEl.value = def;
		});
		if (x1Input) x1Input.value = "0.075";
		if (y1Input) y1Input.value = "0.82";
		if (x2Input) x2Input.value = "0.165";
		if (y2Input) y2Input.value = "1.5";
		if (overshootInput) overshootInput.value = "1";
		if (durationInput) durationInput.value = "220";
		if (delayInput) delayInput.value = "0";
		if (scanlineInput) scanlineInput.value = "35";
		if (glowInput) glowInput.value = "60";
		if (contrastInput) contrastInput.value = "100";
		if (satInput) satInput.value = "100";
		if (scaleInput) scaleInput.value = "1";
		if (fontScaleInput) fontScaleInput.value = "1";
		if (radiusInput) radiusInput.value = "10";
		if (borderInput) borderInput.value = "2";
		if (gapInput) gapInput.value = "0.85";
		if (padInput) padInput.value = "0.8";
		if (sfxGainInput) sfxGainInput.value = "25";
		if (cssEditorEl) cssEditorEl.value = "";

		syncPressedGroup(bezierPresetButtons, bezierPresetButtons[0] ?? null);
		syncPressedGroup(palettePresetButtons, palettePresetButtons[0] ?? null);
		activeFit = "100vh";
		activeSlot = "SLOT-1";
		syncPressedGroup(
			fitButtons,
			fitButtons.find((b) => b.dataset.fitMode === "100vh") ?? null,
		);
		syncPressedGroup(
			slotButtons,
			slotButtons.find((b) => b.dataset.slot === "SLOT-1") ?? null,
		);
		if (headerFitEl) headerFitEl.textContent = "FIT // 100VH";

		flagMap.set("scanlines", true);
		flagMap.set("surge", true);
		flagMap.set("vignette", true);
		flagMap.set("springs", true);
		flagMap.set("flat-motion", false);
		flagMap.set("nav-bus", true);
		flagMap.set("logo-crt", true);
		flagMap.set("vfo-scale", true);
		flagMap.set("tx-guide", true);
		flagMap.set("high-contrast", false);
		flagMap.set("click-sfx", false);
		flagMap.set("patch-log", true);

		syncFlagControls();
		syncAllSliderGauges();
		restoreRootVars();
		applyLivePreview(true);
		setLog("RESET_PREVIEW // DEFAULTS RESTORED", true);
	};

	const onHoldStart = () => {
		if (isComparingStock) return;
		isComparingStock = true;
		holdCompareBtn?.classList.add("is-holding");
		restoreRootVars();
		if (styleOverrideEl) styleOverrideEl.textContent = "";
		paneEl.classList.remove(
			"cz-fit-fluid",
			"cz-fit-compact",
			"cz-fit-narrow-fit",
			"cz-scanlines-off",
			"cz-vignette-off",
			"cz-high-contrast",
		);
		setLog("HOLDING STOCK PREVIEW...", true);
	};

	const onHoldEnd = () => {
		if (!isComparingStock) return;
		isComparingStock = false;
		holdCompareBtn?.classList.remove("is-holding");
		applyLivePreview(false);
		setLog("RELEASED // BACK TO LIVE PREVIEW", true);
	};

	const onHoldKeyDown = (e: KeyboardEvent) => {
		if (e.key === " " || e.key === "Enter") {
			e.preventDefault();
			if (!e.repeat) onHoldStart();
		}
	};

	const onHoldKeyUp = (e: KeyboardEvent) => {
		if (e.key === " " || e.key === "Enter") {
			e.preventDefault();
			onHoldEnd();
		}
	};

	const onApplyCss = () => {
		applyLivePreview(false);
		setLog("APPLIED RAW_CSS_OVERRIDE (session only)", true);
	};

	const onSliderInput = () => {
		syncPressedGroup(bezierPresetButtons, null);
		playDetentTick();
		syncAllSliderGauges();
		applyLivePreview(true);
	};

	const onCopyJson = async () => {
		if (!jsonEditorEl || !copyJsonBtn) return;
		try {
			await navigator.clipboard?.writeText(jsonEditorEl.value);
			copyJsonBtn.innerHTML = 'COPIED<span class="cz-sr-only"> JSON state</span>';
			setLog("COPIED LIVE_STATE_JSON", true);
		} catch {
			copyJsonBtn.innerHTML = 'READY<span class="cz-sr-only"> JSON state</span>';
			setLog("[INFO] Select JSON text to copy manually", true);
		}
		window.clearTimeout(copyTimer);
		copyTimer = window.setTimeout(() => {
			copyJsonBtn.innerHTML = 'COPY<span class="cz-sr-only"> JSON state</span>';
		}, 1100);
	};

	sliders.forEach((el) => {
		if (!el.parentElement?.classList.contains("cz-cli-range-wrap")) {
			const wrap = document.createElement("div");
			wrap.className = "cz-cli-range-wrap";
			const track = document.createElement("div");
			track.className = "cz-cli-track";
			track.setAttribute("aria-hidden", "true");
			const fill = document.createElement("div");
			fill.className = "cz-cli-fill";
			const thumb = document.createElement("div");
			thumb.className = "cz-cli-thumb";
			track.append(fill, thumb);
			el.parentElement?.insertBefore(wrap, el);
			wrap.append(track, el);
		}
		syncSliderGauge(el);
		el.addEventListener("input", onSliderInput);
	});
	tokenCards.forEach((card) => card.addEventListener("input", onTokenInput));

	let activeHandle: "p1" | "p2" | null = null;

	function updateHandleFromPointer(e: PointerEvent): void {
		if (!activeHandle || !curveSvgEl) return;
		const rect = curveSvgEl.getBoundingClientRect();
		if (rect.width <= 0 || rect.height <= 0) return;

		const svgX = ((e.clientX - rect.left) / rect.width) * 180;
		const svgY = ((e.clientY - rect.top) / rect.height) * 120;

		const startX = 16;
		const endX = 164;
		const startY = 86;
		const endY = 36;
		const spanX = endX - startX;
		const unitY = startY - endY;

		const normX = clamp((svgX - startX) / spanX, 0, 1);
		const normY = (startY - svgY) / unitY;

		if (activeHandle === "p1") {
			if (x1Input) x1Input.value = normX.toFixed(3);
			if (y1Input) y1Input.value = clamp(normY, -1.5, 2.5).toFixed(3);
		} else {
			const mult = Number(overshootInput?.value ?? 1) || 1;
			if (x2Input) x2Input.value = normX.toFixed(3);
			if (y2Input) y2Input.value = clamp(1 + (normY - 1) / mult, -1.5, 2.8).toFixed(3);
		}
		syncPressedGroup(bezierPresetButtons, null);
		syncAllSliderGauges();
		applyLivePreview(true);
	}

	function onCurvePointerDown(e: PointerEvent): void {
		const target = e.target as Element | null;
		if (target === p1DotEl) {
			activeHandle = "p1";
			p1DotEl?.classList.add("is-dragging");
		} else if (target === p2DotEl) {
			activeHandle = "p2";
			p2DotEl?.classList.add("is-dragging");
		} else {
			return;
		}
		e.preventDefault();
		curveSvgEl?.setPointerCapture(e.pointerId);
		updateHandleFromPointer(e);
	}

	function onCurvePointerMove(e: PointerEvent): void {
		if (!activeHandle) return;
		updateHandleFromPointer(e);
	}

	function onCurvePointerUp(e: PointerEvent): void {
		if (!activeHandle) return;
		p1DotEl?.classList.remove("is-dragging");
		p2DotEl?.classList.remove("is-dragging");
		if (curveSvgEl?.hasPointerCapture(e.pointerId)) {
			curveSvgEl.releasePointerCapture(e.pointerId);
		}
		activeHandle = null;
		playDetentTick();
	}

	// Keyboard arrow-key nudging for Bezier control points P1 & P2
	function onCurveKeyDown(e: KeyboardEvent): void {
		const target = e.target as Element | null;
		const isP1 = target === p1DotEl;
		const isP2 = target === p2DotEl;
		if (!isP1 && !isP2) return;

		const stepX = e.shiftKey ? 0.05 : 0.01;
		const stepY = e.shiftKey ? 0.1 : 0.02;
		let dx = 0;
		let dy = 0;

		if (e.key === "ArrowLeft") dx = -stepX;
		else if (e.key === "ArrowRight") dx = stepX;
		else if (e.key === "ArrowUp") dy = stepY;
		else if (e.key === "ArrowDown") dy = -stepY;
		else return;

		e.preventDefault();
		if (isP1) {
			if (x1Input) x1Input.value = clamp(Number(x1Input.value) + dx, 0, 1).toFixed(3);
			if (y1Input) y1Input.value = clamp(Number(y1Input.value) + dy, -1.5, 2.5).toFixed(3);
		} else {
			if (x2Input) x2Input.value = clamp(Number(x2Input.value) + dx, 0, 1).toFixed(3);
			if (y2Input) y2Input.value = clamp(Number(y2Input.value) + dy, -1.5, 2.8).toFixed(3);
		}
		syncPressedGroup(bezierPresetButtons, null);
		syncAllSliderGauges();
		playDetentTick();
		applyLivePreview(true);
	}

	// Fallback edge-fade classes for browsers without scroll-driven animations
	if (tabGroupEl && !CSS.supports("animation-timeline", "scroll()")) {
		const first = tabButtons[0];
		const last = tabButtons[tabButtons.length - 1];
		if (first && last) {
			tabOverflowObserver = new IntersectionObserver(
				(entries) => {
					for (const { target, intersectionRatio } of entries) {
						tabGroupEl.classList.toggle(
							target === first ? "more-start" : "more-end",
							intersectionRatio < 1,
						);
					}
				},
				{ root: tabGroupEl, threshold: 1, rootMargin: "1px" },
			);
			tabOverflowObserver.observe(first);
			tabOverflowObserver.observe(last);
		}
	}

	const onTestTick = () => {
		playDetentTick(true);
		setLog(`AUDIO_TICK // ${Number(sfxGainInput?.value ?? 25)}%`, true);
	};

	paneEl.addEventListener("click", onTabClick);
	tabGroupEl?.addEventListener("keydown", onTabKeyDown);
	rackPanels.forEach((panel) => panel.addEventListener("beforematch", onPanelBeforeMatch));
	paneEl.addEventListener("click", onPinClick);
	paneEl.addEventListener("click", onFlagClick);
	paneEl.addEventListener("click", onFitClick);
	paneEl.addEventListener("click", onPalettePresetClick);
	paneEl.addEventListener("click", onBezierPresetClick);
	paneEl.addEventListener("click", onSlotClick);
	applyBezierBtn?.addEventListener("click", onApplyBezier);
	testMotionBtn?.addEventListener("click", onPing);
	testTickBtn?.addEventListener("click", onTestTick);
	pingSpringBtn?.addEventListener("click", onPing);
	curveSvgEl?.addEventListener("pointerdown", onCurvePointerDown);
	curveSvgEl?.addEventListener("pointermove", onCurvePointerMove);
	curveSvgEl?.addEventListener("pointerup", onCurvePointerUp);
	curveSvgEl?.addEventListener("pointercancel", onCurvePointerUp);
	curveSvgEl?.addEventListener("keydown", onCurveKeyDown);
	resetBtn?.addEventListener("click", onReset);
	holdCompareBtn?.addEventListener("pointerdown", onHoldStart);
	holdCompareBtn?.addEventListener("keydown", onHoldKeyDown);
	holdCompareBtn?.addEventListener("keyup", onHoldKeyUp);
	holdCompareBtn?.addEventListener("blur", onHoldEnd);
	window.addEventListener("pointerup", onHoldEnd);
	window.addEventListener("pointercancel", onHoldEnd);
	window.addEventListener("blur", onHoldEnd);
	applyCssBtn?.addEventListener("click", onApplyCss);
	copyJsonBtn?.addEventListener("click", onCopyJson);

	syncFlagControls();
	applyLivePreview(true);

	return () => {
		sliders.forEach((el) => el.removeEventListener("input", onSliderInput));
		tokenCards.forEach((card) => card.removeEventListener("input", onTokenInput));
		paneEl.removeEventListener("click", onTabClick);
		tabGroupEl?.removeEventListener("keydown", onTabKeyDown);
		rackPanels.forEach((panel) => panel.removeEventListener("beforematch", onPanelBeforeMatch));
		paneEl.removeEventListener("click", onPinClick);
		paneEl.removeEventListener("click", onFlagClick);
		paneEl.removeEventListener("click", onFitClick);
		paneEl.removeEventListener("click", onPalettePresetClick);
		paneEl.removeEventListener("click", onBezierPresetClick);
		paneEl.removeEventListener("click", onSlotClick);
		applyBezierBtn?.removeEventListener("click", onApplyBezier);
		testMotionBtn?.removeEventListener("click", onPing);
		testTickBtn?.removeEventListener("click", onTestTick);
		pingSpringBtn?.removeEventListener("click", onPing);
		curveSvgEl?.removeEventListener("pointerdown", onCurvePointerDown);
		curveSvgEl?.removeEventListener("pointermove", onCurvePointerMove);
		curveSvgEl?.removeEventListener("pointerup", onCurvePointerUp);
		curveSvgEl?.removeEventListener("pointercancel", onCurvePointerUp);
		curveSvgEl?.removeEventListener("keydown", onCurveKeyDown);
		resetBtn?.removeEventListener("click", onReset);
		holdCompareBtn?.removeEventListener("pointerdown", onHoldStart);
		holdCompareBtn?.removeEventListener("keydown", onHoldKeyDown);
		holdCompareBtn?.removeEventListener("keyup", onHoldKeyUp);
		holdCompareBtn?.removeEventListener("blur", onHoldEnd);
		window.removeEventListener("pointerup", onHoldEnd);
		window.removeEventListener("pointercancel", onHoldEnd);
		window.removeEventListener("blur", onHoldEnd);
		applyCssBtn?.removeEventListener("click", onApplyCss);
		copyJsonBtn?.removeEventListener("click", onCopyJson);
		tabOverflowObserver?.disconnect();
		restoreRootVars();
		window.clearTimeout(pingTimer);
		window.clearTimeout(copyTimer);
		window.clearTimeout(logDebounceTimer);
		if (audioCtx) {
			void audioCtx.close();
			audioCtx = null;
		}
	};
}
