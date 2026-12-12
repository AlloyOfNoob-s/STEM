export function initCustomizePlayground(): () => void {
	const paneEl = document.querySelector<HTMLElement>(".cz-bay-pane");
	if (!paneEl) return () => {};

	const rootEl = document.documentElement;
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
	let audioCtx: AudioContext | null = null;

	function clamp(val: number, min: number, max: number): number {
		return Math.max(min, Math.min(max, val));
	}

	function setLog(msg: string): void {
		if (patchLogEl) patchLogEl.textContent = `> ${msg}`;
	}

	function playDetentTick(): void {
		if (!flagMap.get("click-sfx")) return;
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
			} else if (ctrl.classList.contains("cz-pill-toggle")) {
				const label = ctrl.dataset.label ?? flag.toUpperCase();
				ctrl.textContent = `${label}: ${isOn ? "ON" : "OFF"}`;
			}
		});

		const onCount = breakerRows.filter((b) => b.classList.contains("is-on")).length;
		if (breakerCountEl) {
			breakerCountEl.textContent = `${onCount}/${breakerRows.length} ON`;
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
		}
		if (p2DotEl) {
			p2DotEl.setAttribute("cx", c2x.toFixed(1));
			p2DotEl.setAttribute("cy", c2y.toFixed(1));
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

	function applyLivePreview(updateTextBox = true): void {
		if (isComparingStock) return;

		const b = getEffectiveBezier();
		const overshootMult = Number(overshootInput?.value ?? 1);
		const duration = Number(durationInput?.value ?? 220);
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
		const delay = Number(delayInput?.value ?? 0);
		if (delayValEl) delayValEl.textContent = `${delay}ms`;
		paneEl?.style.setProperty("--cz-motion-delay", `${delay}ms`);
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

		syncJsonPreview();
	}

	function parseBezierString(inputStr: string): [number, number, number, number] | null {
		const match = inputStr.match(
			/cubic-bezier\(\s*([+-]?\d*\.?\d+)\s*,\s*([+-]?\d*\.?\d+)\s*,\s*([+-]?\d*\.?\d+)\s*,\s*([+-]?\d*\.?\d+)\s*\)/i,
		) ?? inputStr.match(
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

		bezierPresetButtons.forEach((b) => b.classList.toggle("is-active", b === btn));
		playDetentTick();
		applyLivePreview(true);
		setLog(`BEZIER_PRESET -> ${btn.textContent?.trim() ?? "CUSTOM"}`);
	};

	const onApplyBezier = () => {
		const parsed = parseBezierString(bezierInput?.value ?? "");
		if (!parsed) {
			setLog("[ERR] Format sai. Dùng: cubic-bezier(x1, y1, x2, y2)");
			return;
		}
		if (x1Input) x1Input.value = String(parsed[0]);
		if (y1Input) y1Input.value = String(parsed[1]);
		if (x2Input) x2Input.value = String(parsed[2]);
		if (y2Input) y2Input.value = String(parsed[3]);
		if (overshootInput) overshootInput.value = "1";

		bezierPresetButtons.forEach((b) => b.classList.remove("is-active"));
		playDetentTick();
		applyLivePreview(true);
		setLog(`APPLIED ${getEffectiveBezier().str}`);
	};

	function selectRack(rackKey: string): void {
		activeRack = rackKey;
		tabButtons.forEach((btn) => {
			const isMatch = btn.dataset.rack === rackKey;
			btn.classList.toggle("is-active", isMatch);
			btn.setAttribute("aria-selected", String(isMatch));
		});
		rackPanels.forEach((panel) => {
			panel.classList.toggle("is-active", panel.dataset.rackPanel === rackKey);
		});
		playDetentTick();
		syncJsonPreview();
		setLog(`RACK // ${rackKey.toUpperCase()}`);
	}

	const onTabClick = (e: MouseEvent) => {
		const btn = (e.target as HTMLElement | null)?.closest<HTMLButtonElement>(".cz-tab-btn");
		if (btn?.dataset.rack) selectRack(btn.dataset.rack);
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
		setLog(`PIN_${nextPinned ? "LOCKED" : "RELEASED"} // ${btn.dataset.pin ?? "token"}`);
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
		setLog(`${flag.toUpperCase()} -> ${nextOn ? "ON" : "OFF"}`);
	};

	const onFitClick = (e: MouseEvent) => {
		const btn = (e.target as HTMLElement | null)?.closest<HTMLButtonElement>(".cz-chip-btn[data-fit-mode]");
		if (!btn?.dataset.fitMode) return;
		activeFit = btn.dataset.fitMode;
		fitButtons.forEach((b) => b.classList.toggle("is-active", b === btn));
		if (headerFitEl) headerFitEl.textContent = `FIT // ${activeFit.toUpperCase()}`;
		playDetentTick();
		applyLivePreview();
		setLog(`FIT_MODE -> ${activeFit.toUpperCase()}`);
	};

	const onSlotClick = (e: MouseEvent) => {
		const btn = (e.target as HTMLElement | null)?.closest<HTMLButtonElement>(".cz-slot-btn[data-slot]");
		if (!btn?.dataset.slot) return;
		activeSlot = btn.dataset.slot;
		slotButtons.forEach((b) => b.classList.toggle("is-active", b === btn));
		playDetentTick();
		syncJsonPreview();
		setLog(`SESSION_SLOT // ${activeSlot} (no save)`);
	};

	const onPing = () => {
		if (!puckEl) return;
		puckEl.classList.remove("is-pinged");
		void puckEl.offsetWidth;
		puckEl.classList.add("is-pinged");
		playDetentTick();
		window.clearTimeout(pingTimer);
		pingTimer = window.setTimeout(() => puckEl.classList.remove("is-pinged"), 480);
		setLog(`SPRING_PING // ${getEffectiveBezier().str}`);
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

		bezierPresetButtons.forEach((b, idx) => b.classList.toggle("is-active", idx === 0));
		activeFit = "100vh";
		activeSlot = "SLOT-1";
		fitButtons.forEach((b) => b.classList.toggle("is-active", b.dataset.fitMode === "100vh"));
		slotButtons.forEach((b) => b.classList.toggle("is-active", b.dataset.slot === "SLOT-1"));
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
		restoreRootVars();
		applyLivePreview(true);
		setLog("RESET_PREVIEW // DEFAULTS RESTORED");
	};

	const onHoldDown = () => {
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
		setLog("HOLDING STOCK PREVIEW...");
	};

	const onHoldUp = () => {
		if (!isComparingStock) return;
		isComparingStock = false;
		holdCompareBtn?.classList.remove("is-holding");
		applyLivePreview(false);
		setLog("RELEASED // BACK TO LIVE PREVIEW");
	};

	const onApplyCss = () => {
		applyLivePreview(false);
		setLog("APPLIED RAW_CSS_OVERRIDE (session only)");
	};

	const onSliderInput = () => {
		bezierPresetButtons.forEach((b) => b.classList.remove("is-active"));
		playDetentTick();
		syncAllSliderGauges();
		applyLivePreview(true);
	};

	const onCopyJson = async () => {
		if (!jsonEditorEl || !copyJsonBtn) return;
		try {
			await navigator.clipboard?.writeText(jsonEditorEl.value);
			copyJsonBtn.textContent = "COPIED";
		} catch {
			copyJsonBtn.textContent = "READY";
		}
		window.clearTimeout(copyTimer);
		copyTimer = window.setTimeout(() => {
			copyJsonBtn.textContent = "COPY";
		}, 1100);
	};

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

	sliders.forEach((el) => {
		if (!el.parentElement?.classList.contains("cz-cli-range-wrap")) {
			const wrap = document.createElement("div");
			wrap.className = "cz-cli-range-wrap";
			const track = document.createElement("div");
			track.className = "cz-cli-track";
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
			if (y1Input) y1Input.value = clamp(normY, -0.5, 2.0).toFixed(3);
		} else {
			const mult = Number(overshootInput?.value ?? 1) || 1;
			if (x2Input) x2Input.value = normX.toFixed(3);
			if (y2Input) y2Input.value = clamp(normY / mult, -1.5, 2.8).toFixed(3);
		}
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

	paneEl.addEventListener("click", onTabClick);
	paneEl.addEventListener("click", onPinClick);
	paneEl.addEventListener("click", onFlagClick);
	paneEl.addEventListener("click", onFitClick);
	paneEl.addEventListener("click", onBezierPresetClick);
	paneEl.addEventListener("click", onSlotClick);
	applyBezierBtn?.addEventListener("click", onApplyBezier);
	testMotionBtn?.addEventListener("click", onPing);
	pingSpringBtn?.addEventListener("click", onPing);
	curveSvgEl?.addEventListener("pointerdown", onCurvePointerDown);
	curveSvgEl?.addEventListener("pointermove", onCurvePointerMove);
	curveSvgEl?.addEventListener("pointerup", onCurvePointerUp);
	curveSvgEl?.addEventListener("pointercancel", onCurvePointerUp);
	resetBtn?.addEventListener("click", onReset);
	holdCompareBtn?.addEventListener("pointerdown", onHoldDown);
	window.addEventListener("pointerup", onHoldUp);
	applyCssBtn?.addEventListener("click", onApplyCss);
	copyJsonBtn?.addEventListener("click", onCopyJson);

	syncFlagControls();
	applyLivePreview(true);

	return () => {
		sliders.forEach((el) => el.removeEventListener("input", onSliderInput));
		tokenCards.forEach((card) => card.removeEventListener("input", onTokenInput));
		paneEl.removeEventListener("click", onTabClick);
		paneEl.removeEventListener("click", onPinClick);
		paneEl.removeEventListener("click", onFlagClick);
		paneEl.removeEventListener("click", onFitClick);
		paneEl.removeEventListener("click", onBezierPresetClick);
		paneEl.removeEventListener("click", onSlotClick);
		applyBezierBtn?.removeEventListener("click", onApplyBezier);
		testMotionBtn?.removeEventListener("click", onPing);
		pingSpringBtn?.removeEventListener("click", onPing);
		curveSvgEl?.removeEventListener("pointerdown", onCurvePointerDown);
		curveSvgEl?.removeEventListener("pointermove", onCurvePointerMove);
		curveSvgEl?.removeEventListener("pointerup", onCurvePointerUp);
		curveSvgEl?.removeEventListener("pointercancel", onCurvePointerUp);
		resetBtn?.removeEventListener("click", onReset);
		holdCompareBtn?.removeEventListener("pointerdown", onHoldDown);
		window.removeEventListener("pointerup", onHoldUp);
		applyCssBtn?.removeEventListener("click", onApplyCss);
		copyJsonBtn?.removeEventListener("click", onCopyJson);
		restoreRootVars();
		window.clearTimeout(pingTimer);
		window.clearTimeout(copyTimer);
		if (audioCtx) {
			void audioCtx.close();
			audioCtx = null;
		}
	};
}