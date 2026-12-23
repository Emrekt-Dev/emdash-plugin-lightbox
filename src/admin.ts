/**
 * EmDash has no extension point for the core image settings, so this watches the
 * admin for that panel and adds the switch to it. The switch drives the panel's
 * own "Link URL" input, so the panel's Save button persists it as usual.
 *
 * Depends on the panel's markup: recheck after upgrading EmDash.
 */
import { LIGHTBOX_HREF } from "./marker.mjs";
import { SettingsPage } from "./settings";

const LINK_INPUT = 'input[placeholder*="https://example.com"]';
const PREVIEW = ".emdash-media-transparency-grid";

/** The panel's "Link URL" + "Open in new tab" group, only inside image settings. */
function findLinkGroup(input: HTMLInputElement): HTMLElement | null {
	const group = input.closest<HTMLElement>(".space-y-2");
	for (let el = group?.parentElement, depth = 0; el && depth < 4; el = el.parentElement, depth++) {
		if (el.querySelector(PREVIEW)) return group!;
	}
	return null;
}

/** Set a React-controlled input so that React sees the change. */
function setValue(input: HTMLInputElement, value: string) {
	Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(input, value);
	input.dispatchEvent(new Event("input", { bubbles: true }));
}

const toggles = new WeakMap<HTMLInputElement, HTMLInputElement>();

function createToggle(input: HTMLInputElement, group: HTMLElement): HTMLInputElement {
	const row = document.createElement("label");
	row.dataset.lightboxToggle = "";
	row.innerHTML = `
		<span><strong>Open in lightbox</strong><small>Visitors can click the image to view it full screen. Replaces the link.</small></span>
		<input type="checkbox" role="switch">`;
	const toggle = row.querySelector("input")!;
	let previousLink = "";
	toggle.addEventListener("change", () => {
		if (toggle.checked) previousLink = input.value;
		setValue(input, toggle.checked ? LIGHTBOX_HREF : previousLink);
		sync(input);
	});
	group.before(row);
	toggles.set(input, toggle);
	return toggle;
}

function sync(input: HTMLInputElement) {
	const group = findLinkGroup(input);
	if (!group) return;
	let toggle = toggles.get(input);
	if (!toggle?.isConnected) toggle = createToggle(input, group);
	const on = input.value === LIGHTBOX_HREF;
	if (toggle.checked !== on) toggle.checked = on;
	if (group.hidden !== on) group.hidden = on;
}

const STYLES = `
[data-lightbox-toggle] { display: flex; align-items: center; justify-content: space-between; gap: 12px; cursor: pointer; }
[data-lightbox-toggle] strong { display: block; font-size: 14px; font-weight: 500; }
[data-lightbox-toggle] small { display: block; font-size: 12px; opacity: .65; }
[data-lightbox-toggle] input { appearance: none; flex: none; width: 36px; height: 20px; border-radius: 10px; background: #8886; position: relative; cursor: pointer; transition: background .15s; }
[data-lightbox-toggle] input::after { content: ""; position: absolute; top: 2px; left: 2px; width: 16px; height: 16px; border-radius: 50%; background: #fff; transition: transform .15s; }
[data-lightbox-toggle] input:checked { background: #2563eb; }
[data-lightbox-toggle] input:checked::after { transform: translateX(16px); }
[data-lightbox-toggle] input:focus-visible { outline: 2px solid #2563eb; outline-offset: 2px; }
`;

if (typeof document !== "undefined" && !document.getElementById("lightbox-admin-styles")) {
	const style = document.createElement("style");
	style.id = "lightbox-admin-styles";
	style.textContent = STYLES;
	document.head.append(style);

	const scan = () => document.querySelectorAll<HTMLInputElement>(LINK_INPUT).forEach(sync);
	// `value` covers React refilling the panel when another image is selected.
	new MutationObserver(scan).observe(document.documentElement, {
		subtree: true,
		childList: true,
		attributes: true,
		attributeFilter: ["value"],
	});
	scan();
}

export const pages = { "/": SettingsPage };
