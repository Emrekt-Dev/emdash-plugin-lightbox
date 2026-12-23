import LightboxImage from "./LightboxImage.astro";

/** Overrides the core image renderer in <PortableText />. */
export const blockComponents = { image: LightboxImage };
