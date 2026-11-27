/**
 * Portal hero imagery.
 *
 * `landscape` is used on wide screens, `portrait` on tall/narrow screens
 * (phones). Both are rendered in grayscale regardless of the source file,
 * so a colour photograph can be dropped in directly. Set `objectPosition`
 * to keep the subject in frame when the image is cropped.
 */
export const heroImage = {
  landscape: {
    src: "/images/hero-portal.jpg",
    width: 2560,
    height: 1600,
    objectPosition: "50% 50%",
  },
  portrait: {
    src: "/images/hero-portal-portrait.jpg",
    width: 1170,
    height: 2080,
    objectPosition: "50% 50%",
  },
  alt: "A long concrete colonnade receding toward a bright portal, light falling from a slit in the ceiling",
};
