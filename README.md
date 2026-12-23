# Lightbox

A plugin for [EmDash CMS](https://emdashcms.com). Open images full screen and move through them with arrows, keys or a swipe.

## Install

These are native EmDash plugins: you add them to your site's code.

```sh
pnpm add github:Emrekt-Dev/emdash-plugin-lightbox
```

Add it to `astro.config.mjs`, then restart and redeploy:

```js
import { lightboxPlugin } from "emdash-plugin-lightbox";

export default defineConfig({
	integrations: [emdash({ plugins: [lightboxPlugin()] })],
});
```

## Use

In the editor, open an image's settings and switch on **Open in lightbox**. It replaces the image's link.

Settings are under **Plugins → Lightbox**: gallery navigation, loop, captions, counter and background darkness.

The admin switch depends on the markup of EmDash's image panel, so check it after upgrading EmDash.

## License

[MIT](LICENSE)
