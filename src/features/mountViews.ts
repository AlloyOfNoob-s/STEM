// src/features/mountViews.ts
import homeHtml from "../views/home.html?raw";
import eventHtml from "../views/event.html?raw";
import itemHtml from "../views/item.html?raw";
import softwareHtml from "../views/software.html?raw";
import contactHtml from "../views/contact.html?raw";
import customizeHtml from "../views/customize.html?raw";
import type { PageId } from "../types/navigation";

const VIEW_TEMPLATES: Record<PageId, string> = {
	home: homeHtml,
	event: eventHtml,
	item: itemHtml,
	software: softwareHtml,
	contact: contactHtml,
	customize: customizeHtml,
};

export function mountViews(root: ParentNode = document): void {
	const slots = root.querySelectorAll<HTMLElement>("[data-view-slot]");
	slots.forEach((slot) => {
		const key = slot.dataset.viewSlot as PageId | undefined;
		if (key && VIEW_TEMPLATES[key]) {
			slot.innerHTML = VIEW_TEMPLATES[key];
		}
	});
}