/**
 * Lightbox — native EmDash plugin.
 *
 * Adds an "Open in lightbox" switch to the core image's settings panel, and
 * renders images that have it on with a full-screen overlay. The overlay's
 * arrows cycle through every such image on the page.
 *
 * The setting is stored as the image's link ("#lightbox"): EmDash has a fixed
 * set of image attributes and drops any others when content is saved.
 */
import { definePlugin } from "emdash";

const ID = "lightbox";
const DISPLAY_NAME = "Lightbox";
const VERSION = "0.1.0";
const ADMIN_ENTRY = "emdash-plugin-lightbox/admin";

const PAGES = [{ path: "/", label: DISPLAY_NAME, icon: "image" }];

// EmDash builds the settings form from this. Defaults are not saved to the
// database, so LightboxImage.astro repeats them.
const SETTINGS = {
	gallery: {
		type: "boolean",
		label: "Gallery navigation",
		description: "Step through all the lightbox images on a page.",
		default: true,
	},
	loop: {
		type: "boolean",
		label: "Loop",
		description: "Go from the last image back to the first.",
		default: true,
	},
	captions: {
		type: "boolean",
		label: "Captions",
		description: "Show each image's caption under it.",
		default: false,
	},
	counter: {
		type: "boolean",
		label: "Counter",
		description: "Show the position in the gallery, such as 2 of 5.",
		default: false,
	},
	backdrop: {
		type: "select",
		label: "Background darkness",
		options: [
			{ value: "light", label: "Light" },
			{ value: "medium", label: "Medium" },
			{ value: "dark", label: "Dark" },
		],
		default: "medium",
	},
};

/** @returns {import("emdash").PluginDescriptor} */
export function lightboxPlugin() {
	return {
		id: ID,
		displayName: DISPLAY_NAME,
		version: VERSION,
		format: "native",
		entrypoint: "emdash-plugin-lightbox",
		adminEntry: ADMIN_ENTRY,
		adminPages: PAGES,
		componentsEntry: "emdash-plugin-lightbox/astro",
	};
}

export function createPlugin() {
	return definePlugin({
		id: ID,
		displayName: DISPLAY_NAME,
		description: "Open image in lightbox modal.",
		version: VERSION,
		admin: { entry: ADMIN_ENTRY, pages: PAGES, settingsSchema: SETTINGS },
	});
}

export default createPlugin;
