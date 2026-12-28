import "./styles/tokens.css";
import "./styles/shell.css";
import "./styles/home.css";
import "./styles/event-cli.css";
import "./styles/item.css";
import "./styles/sections.css";
import "./styles/boot.css";
import "./styles/software.css";
import "./styles/contact.css";
import "./styles/customize.css";

import sealAssetUrl from "/images/auth.png";

import { initBootScreen } from "./features/bootScreen";
import { mountViews } from "./features/mountViews";
import { initLogoStatic } from "./features/logoStatic";
import { initSectionNav } from "./features/sectionNav";
import { initSpacerGlide } from "./features/spacerGlide";
import { initLayoutTabs } from "./features/layoutTabs";
import { initAuthMenu } from "./features/authMenu";
import { initActivityCli } from "./features/activityCli";
import { initItemCrtTv } from "./features/itemCrtTv";
import { initRenda } from "./features/renda";
import { initSoftwareCartridges } from "./features/sofware";
import { initContactTransceiver } from "./features/contact";
import { initCustomizePlayground } from "./features/customize";
import { initHomeLists } from "./features/homeLists";

const EXPECTED_SEAL_HASH =
	"1FE96C238331B209CECF8C1593E77E8B20615DEF1B603293EBEBFD7D71B38E54";

async function computeDigest(buffer: ArrayBuffer): Promise<string> {
	const hashBuffer = await crypto.subtle.digest("SHA-256", buffer);
	return Array.from(new Uint8Array(hashBuffer))
		.map((b) => b.toString(16).padStart(2, "0"))
		.join("");
}

async function verifySealAsset(url: string): Promise<boolean> {
	if (!url) return false;
	try {
		const res = await fetch(url, { cache: "no-store" });
		if (!res.ok) return false;

		const bytes = await res.arrayBuffer();
		if (bytes.byteLength === 0) return false;

		const actualHash = await computeDigest(bytes);
		return actualHash === EXPECTED_SEAL_HASH.trim().toLowerCase();
	} catch {
		return false;
	}
}

function startApp() {
	let disposed = false;
	const boot = initBootScreen(450);

	mountViews();
	boot.setProgress(55, "HYDRATING_MODULES");

	const contentEl = document.querySelector<HTMLElement>(".content-container");
	const spacerEl = document.querySelector<HTMLElement>(".layout-spacer");
	const layoutNavEl = document.querySelector<HTMLElement>(".layout-nav");

	initLogoStatic(document.getElementById("logo-static-overlay"));

	const sectionNav = initSectionNav("home", "main");

	const rendaPromise = initRenda();
	const stopSpacerGlide = initSpacerGlide(contentEl, spacerEl);

	initLayoutTabs(contentEl, layoutNavEl);
	const homeLists = initHomeLists();
	initAuthMenu();
	initActivityCli({
		onNavigate: (target) => sectionNav.changePage(target),
	});
	initItemCrtTv();
	initSoftwareCartridges();
	initContactTransceiver();
	initCustomizePlayground();
	boot.setProgress(90, "FINALIZING_STAGE");

	// void verifySealAsset(sealAssetUrl).then((valid) => {
	// 	if (disposed || !valid) return;
	// 	boot.setProgress(100, "READY");
	// 	void boot.finish();
	// });
	boot.setProgress(100, "READY");
	void boot.finish();
	return () => {
		disposed = true;
		stopSpacerGlide();
		homeLists.destroy();
		void rendaPromise.then((cleanup) => cleanup());
	};
}

const teardownApp = startApp();

if (import.meta.hot) {
	import.meta.hot.dispose(() => {
		teardownApp();
	});
}
