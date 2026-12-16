export const SITE = {
  name: 'Siddartha Gupta',
  handle: 'awakesid',
  titleTemplate: '%s | Siddartha Gupta',
  defaultTitle: 'Siddartha Gupta | Robots, Firmware, Web Apps & Embedded Systems',
  defaultDescription:
    'Portfolio of Siddartha Gupta (awakesid)—Electronics & Communication Engineer building autonomous robots, ESP32/STM32 firmware, custom PCBs, and systems tools.',
  url: 'https://awakesid.netlify.app',
  locale: 'en_US',
  email: 'awakesid01@gmail.com',
  location: {
    city: 'Lalitpur',
    country: 'Nepal',
    coordinates: '27.67°N 85.32°E',
  },
  resumePath: '/assets/Siddartha_Gupta_Resume.pdf',
  defaultOgImage: '/og/default.png',
  socials: {
    github: 'https://github.com/awakesid',
    linkedin: 'https://www.linkedin.com/in/siddartha-gupta/',
  },
  keywords: [
    'Siddartha Gupta',
    'awakesid',
    'embedded systems engineer',
    'robotics firmware',
    'ESP32',
    'STM32',
    'ROS 2',
    'micromouse',
    'PCB design',
    'Nepal robotics engineer',
  ],
} as const;

/**
 * Resolve an internal route or asset path into an absolute canonical URL.
 * Page routes keep a trailing slash matching `trailingSlash: "always"`.
 */
export function canonicalUrl(path: string): string {
  if (path.startsWith('http://') || path.startsWith('https://')) {
    return path;
  }
  const clean = path.startsWith('/') ? path : `/${path}`;
  if (clean === '/') {
    return `${SITE.url}/`;
  }
  const hasExt = /\.[a-z0-9]+$/i.test(clean);
  if (hasExt || clean.endsWith('/')) {
    return `${SITE.url}${clean}`;
  }
  return `${SITE.url}${clean}/`;
}
