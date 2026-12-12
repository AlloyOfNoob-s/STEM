// src/features/layoutTabs.ts
function resolveTargets(
	contentEl: HTMLElement | null,
	layoutItems: HTMLElement[],
): HTMLElement[] {
	if (!contentEl) return [];

	const explicitTargets = layoutItems
		.map((item) => {
			const targetId = item.dataset.target;
			return targetId ? document.getElementById(targetId) : null;
		})
		.filter((el): el is HTMLElement => el instanceof HTMLElement);

	if (
		explicitTargets.length === layoutItems.length &&
		explicitTargets.length > 0
	) {
		return explicitTargets;
	}

	const fallbackSections = Array.from(
		contentEl.querySelectorAll<HTMLElement>(
			".banner-container, .recent-events-box",
		),
	);
	return layoutItems
		.map(
			(_, idx) =>
				fallbackSections[idx] ??
				fallbackSections[fallbackSections.length - 1],
		)
		.filter((el): el is HTMLElement => Boolean(el));
}

export function initLayoutTabs(
	contentEl: HTMLElement | null,
	layoutNavEl: HTMLElement | null,
): () => void {
	if (!contentEl || !layoutNavEl) return () => {};

	const layoutItems = Array.from(
		layoutNavEl.querySelectorAll<HTMLElement>(".layout-item"),
	);
	const contentTargets = resolveTargets(contentEl, layoutItems);

	let activeLayoutIndex = Math.max(
		0,
		layoutItems.findIndex((item) => item.classList.contains("is-active")),
	);
	let isManualTabScroll = false;
	let manualScrollTimer: number | undefined;
	let syncLayoutRafId: number | null = null;
	const cleanups: Array<() => void> = [];

	function setActiveLayoutTab(index: number): void {
		if (index < 0 || index >= layoutItems.length) return;
		if (
			index === activeLayoutIndex &&
			layoutItems[index]?.classList.contains("is-active")
		) {
			return;
		}

		activeLayoutIndex = index;
		layoutItems.forEach((item, idx) => {
			const isSelected = idx === index;
			item.classList.toggle("is-active", isSelected);
			item.setAttribute("aria-current", isSelected ? "true" : "false");
		});
	}

	function getScrollTopForTarget(targetEl: HTMLElement): number {
		if (!contentEl) return 0;
		const containerRect = contentEl.getBoundingClientRect();
		const targetRect = targetEl.getBoundingClientRect();
		return targetRect.top - containerRect.top + contentEl.scrollTop;
	}

	function scrollToLayoutTab(
		index: number,
		behavior: ScrollBehavior = "smooth",
	): void {
		const targetEl = contentTargets[index];
		if (!contentEl || !targetEl) return;

		setActiveLayoutTab(index);
		isManualTabScroll = true;
		window.clearTimeout(manualScrollTimer);

		const maxScroll = Math.max(
			0,
			contentEl.scrollHeight - contentEl.clientHeight,
		);
		const desiredTop = Math.max(
			0,
			Math.min(maxScroll, getScrollTopForTarget(targetEl)),
		);

		contentEl.scrollTo({ top: desiredTop, behavior });

		manualScrollTimer = window.setTimeout(() => {
			isManualTabScroll = false;
			scheduleLayoutSync();
		}, 450);
	}

	function syncActiveTabFromScroll(): void {
		syncLayoutRafId = null;
		if (!contentEl || isManualTabScroll || contentTargets.length === 0) {
			return;
		}

		const maxScroll = Math.max(
			0,
			contentEl.scrollHeight - contentEl.clientHeight,
		);
		if (maxScroll > 0 && contentEl.scrollTop >= maxScroll - 8) {
			setActiveLayoutTab(contentTargets.length - 1);
			return;
		}

		const anchorTop = contentEl.getBoundingClientRect().top + 48;
		let bestIndex = 0;

		contentTargets.forEach((el, idx) => {
			if (el.getBoundingClientRect().top <= anchorTop) {
				bestIndex = idx;
			}
		});

		setActiveLayoutTab(bestIndex);
	}

	function scheduleLayoutSync(): void {
		if (syncLayoutRafId === null) {
			syncLayoutRafId = requestAnimationFrame(syncActiveTabFromScroll);
		}
	}

	layoutItems.forEach((item, idx) => {
		const onClick = () => scrollToLayoutTab(idx, "smooth");
		item.addEventListener("click", onClick);
		cleanups.push(() => item.removeEventListener("click", onClick));
	});

	contentEl.addEventListener("scroll", scheduleLayoutSync, { passive: true });
	cleanups.push(() =>
		contentEl.removeEventListener("scroll", scheduleLayoutSync),
	);

	setActiveLayoutTab(activeLayoutIndex);

	return () => {
		cleanups.forEach((fn) => fn());
		window.clearTimeout(manualScrollTimer);
		if (syncLayoutRafId !== null) cancelAnimationFrame(syncLayoutRafId);
	};
}