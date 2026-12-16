import { getMediaDimensions } from './media';

export interface ProjectItem {
  id: string;
  title: string;
  summary: string;
  category: 'robotics' | 'embedded' | 'systems';
  categoryLabel: string;
  tags: string[];
  mediaType: 'video' | 'image';
  videoMp4?: string;
  videoWebm?: string;
  image: string;
  width: number;
  height: number;
  alt: string;
  link: string;
  linkLabel: string;
  isExternal: boolean;
  blogSlug?: string;
  highlight?: string;
  featured?: boolean;
}

export interface ExperienceItem {
  role: string;
  organization: string;
  location: string;
  period: string;
  highlights: string[];
  proofUrl?: string;
  proofLabel?: string;
}

export interface AwardItem {
  year: string;
  title: string;
  scope: 'International' | 'Domestic';
  location: string;
  image?: string;
  imageWidth?: number;
  imageHeight?: number;
  imageAlt?: string;
  pdfUrl?: string;
  pdfLabel?: string;
}

interface RawProjectSeed extends Omit<ProjectItem, 'width' | 'height'> {}

function createProject(seed: RawProjectSeed): ProjectItem {
  const { width, height } = getMediaDimensions(seed.image);
  return { ...seed, width, height };
}

interface RawAwardSeed extends Omit<AwardItem, 'imageWidth' | 'imageHeight'> {}

function createAward(seed: RawAwardSeed): AwardItem {
  if (!seed.image) return seed;
  const { width, height } = getMediaDimensions(seed.image);
  return { ...seed, imageWidth: width, imageHeight: height };
}

export const PROJECTS: ProjectItem[] = [
  createProject({
    id: 'mars',
    title: 'MARS',
    summary:
      'Multi-agent autonomous robot system for warehouse automation using ESP32 nodes, micro-ROS / ROS 2 task scheduling, and closed-loop motion control.',
    category: 'robotics',
    categoryLabel: 'Robotics',
    tags: ['ESP32', 'ROS 2', 'micro-ROS', 'C++'],
    mediaType: 'video',
    videoMp4: '/videos/project-mars.mp4',
    videoWebm: '/videos/project-mars.webm',
    image: '/images/projects/mars-poster.webp',
    alt: 'MARS multi-agent warehouse robot system demonstration',
    link: 'https://github.com/awakesid/MARS---Multi-agent-Robot-for-Warehouse-Automation',
    linkLabel: 'GitHub Repository',
    isExternal: true,
    highlight: 'Multi-robot coordination research & hardware platform',
    featured: true,
  }),
  createProject({
    id: 'micromouse',
    title: 'Micromouse (Meshmerize)',
    summary:
      'High-speed autonomous line-following and maze-solving robot featuring wireless PID tuning, custom PCB layout, and sharp-turn power regulation.',
    category: 'robotics',
    categoryLabel: 'Robotics',
    tags: ['ESP32', 'PID Control', 'PCB Design', 'C++'],
    mediaType: 'video',
    videoMp4: '/videos/project-micromouse.mp4',
    videoWebm: '/videos/project-micromouse.webm',
    image: '/images/projects/micromouse-poster.webp',
    alt: 'Meshmerize autonomous line-following and maze-solving micromouse robot',
    link: 'https://github.com/awakesid/Meshmerize',
    linkLabel: 'GitHub Repository',
    isExternal: true,
    highlight: '5th at IIT TechFest 2025, 2× LOCUS Winner (2024, 2025)',
    featured: true,
  }),
  createProject({
    id: 'loranet',
    title: 'LoraNet',
    summary:
      'Off-grid communication bridge using twin ESP32 + LoRa SPI nodes and BLE for walkie-talkie chat, remote LLM prompts, and emergency email.',
    category: 'embedded',
    categoryLabel: 'Embedded & Firmware',
    tags: ['LoRa', 'ESP32', 'BLE', 'C++'],
    mediaType: 'image',
    image: '/images/projects/loranet.webp',
    alt: 'LoraNet off-grid LoRa and ESP32 hardware hackathon project banner',
    link: 'https://github.com/awakesid/LoraNet',
    linkLabel: 'GitHub Repository',
    isExternal: true,
    blogSlug: 'loranet',
    highlight: '24-hour Vector Hardware Hackathon build',
    featured: true,
  }),
  createProject({
    id: 'buzz-midi',
    title: 'Buzz-MIDI',
    summary:
      'Pure C binary MIDI Format 0 parser extracting note frequencies, VLQ delta timings, and trimmed monophonic arrays for Arduino and ESP32 buzzers.',
    category: 'embedded',
    categoryLabel: 'Embedded & Firmware',
    tags: ['C', 'MIDI Parsing', 'ESP32', 'Arduino'],
    mediaType: 'image',
    image: '/images/projects/buzzmidi.webp',
    alt: 'Buzz-MIDI C parser project banner for passive buzzer melody playback',
    link: 'https://github.com/awakesid/buzz-midi',
    linkLabel: 'GitHub Repository',
    isExternal: true,
    blogSlug: 'buzzmidi',
    highlight: 'Zero-DAC melody playback for Deskbot',
    featured: true,
  }),
  createProject({
    id: 'foldit',
    title: 'Foldit',
    summary:
      'Lightweight command-line utility that parses JSON blueprints to scaffold nested directory and file structures cleanly on Linux.',
    category: 'systems',
    categoryLabel: 'Systems & CLI',
    tags: ['CLI', 'Linux', 'JSON'],
    mediaType: 'image',
    image: '/images/projects/foldit.webp',
    alt: 'Foldit Linux CLI tool banner for JSON-driven directory scaffolding',
    link: 'https://github.com/awakesid/foldit',
    linkLabel: 'GitHub Repository',
    isExternal: true,
  }),
  createProject({
    id: 'bittorrent',
    title: 'BitTorrent Client',
    summary:
      'Minimal C++ implementation of the BitTorrent peer wire protocol from CodeCrafters handling bencode parsing, tracker handshakes, and piece verification.',
    category: 'systems',
    categoryLabel: 'Systems & CLI',
    tags: ['C++', 'Networking', 'TCP/IP'],
    mediaType: 'image',
    image: '/images/projects/bittorrent.webp',
    alt: 'BitTorrent peer wire protocol C++ implementation banner',
    link: 'https://github.com/awakesid/CN_LAB_BEI/tree/main/BitTorrent/codecrafters-bittorrent-cpp',
    linkLabel: 'View Source',
    isExternal: true,
  }),
  createProject({
    id: 'esp-csi',
    title: 'ESP-CSI',
    summary:
      'Wi-Fi Channel State Information (CSI) based contactless human movement detection built on ESP32 subcarrier amplitude analysis.',
    category: 'embedded',
    categoryLabel: 'Embedded & Firmware',
    tags: ['ESP32', 'Wi-Fi CSI', 'RF Sensing'],
    mediaType: 'image',
    image: '/images/projects/esp-csi.webp',
    alt: 'ESP32 Wi-Fi Channel State Information human presence detection project banner',
    link: '/esp_csi.pdf',
    linkLabel: 'Read Research PDF',
    isExternal: false,
  }),
  createProject({
    id: 'display-driver',
    title: 'ST7365 Display Driver',
    summary:
      'Low-level C++ panel initialization and SPI display driver for the ST7365 LCD controller written for the LovyanGFX graphics library.',
    category: 'embedded',
    categoryLabel: 'Embedded & Firmware',
    tags: ['C++', 'LovyanGFX', 'SPI LCD'],
    mediaType: 'image',
    image: '/images/projects/display-driver.webp',
    alt: 'ST7365 LCD panel C++ driver header project banner for LovyanGFX',
    link: 'https://github.com/awakesid/LovyanGFX/blob/master/src/lgfx/v1/panel/Panel_ST7365.hpp',
    linkLabel: 'View Header Code',
    isExternal: true,
  }),
  createProject({
    id: 'ascii-video',
    title: 'ASCII Video Renderer',
    summary:
      'Terminal graphics utility that converts video frames into live ASCII art playback in the console.',
    category: 'systems',
    categoryLabel: 'Systems & CLI',
    tags: ['C++', 'Terminal', 'Rendering'],
    mediaType: 'image',
    image: '/images/projects/ascii-video.webp',
    alt: 'ASCII Video terminal renderer banner playing Bad Apple animation',
    link: 'https://github.com/awakesid/Rendering-Video-in-terminal-badapple-',
    linkLabel: 'GitHub Repository',
    isExternal: true,
  }),
];

export const EXPERIENCE: ExperienceItem[] = [
  {
    role: 'Freelancer (Embedded Linux)',
    organization: 'Upwork',
    location: 'Remote',
    period: 'Aug 2025 – Present',
    highlights: [
      'Delivered an embedded Linux project researching Odroid hardware for GPIO control.',
      'Built practical embedded Linux development workflows and configured QEMU emulation for repeatable firmware testing.',
    ],
  },
  {
    role: 'Executive Member',
    organization: 'Robotics Club, WRC',
    location: 'Pokhara, Nepal',
    period: 'Apr 2022 – Apr 2026',
    highlights: [
      'Engineered competitive robotics platforms including Micromouse, Quadruped Bot, and Computer Vision prototypes.',
      'Designed and implemented a competition arena automation system and taught robotics fundamentals to junior cohorts.',
      'Managed and maintained the club website and online presence.',
    ],
  },
  {
    role: 'Electronics Engineer Intern',
    organization: 'Yarsa Tech Pvt. Ltd.',
    location: 'Pokhara, Nepal',
    period: 'Sep 2024 – Dec 2024',
    highlights: [
      'Designed and implemented RTOS-backed IoT solutions across production embedded projects.',
      'Developed and tested firmware for commercial hardware including a mini Audio QR payment notification device.',
      'Built and configured dedicated camera testing hardware for production QA workflows.',
    ],
    proofUrl: '/certificate_intern.pdf',
    proofLabel: 'Internship Certificate (PDF)',
  },
];

export const EDUCATION = {
  degree: 'Bachelor of Engineering in Electronics, Communication and Information',
  institution: 'Tribhuvan University, IOE, Pashchimanchal Campus (WRC)',
  location: 'Pokhara, Nepal',
  period: 'Apr 2022 – Apr 2026',
};

export const AWARDS: AwardItem[] = [
  createAward({
    year: '2025',
    title: '5th Place, IIT TechFest Meshmerize Final',
    scope: 'International',
    location: 'Mumbai, India',
    image: '/images/awards/iit-meshmerize.webp',
    imageAlt: 'Siddartha Gupta competing at IIT Bombay TechFest Meshmerize 2025 Finals',
  }),
  createAward({
    year: '2024',
    title: 'Winner, PCB-Prodigy (organized by COTS)',
    scope: 'Domestic',
    location: 'Pokhara, Nepal',
    image: '/images/awards/pcb-prodigy.webp',
    imageAlt: 'PCB-Prodigy hardware design winner certificate and board at WRC Pokhara',
  }),
  createAward({
    year: '2024–2025',
    title: 'Winner, LOCUS Robo-Line Dash (Line-Following Micromouse)',
    scope: 'Domestic',
    location: 'Pulchowk, Lalitpur',
    pdfUrl: '/roboline-dash.pdf',
    pdfLabel: 'View Certificate (PDF)',
  }),
  createAward({
    year: '2023',
    title: 'Winner, Battle for Speed — Robotics Club WRC (Finalist in 2022)',
    scope: 'Domestic',
    location: 'Pokhara, Nepal',
  }),
  createAward({
    year: '2023',
    title: 'Participant, LOCUS Robotics Arm Demonstration',
    scope: 'Domestic',
    location: 'Pulchowk, Lalitpur',
  }),
  createAward({
    year: '2020',
    title: 'Participant, Japan Super Science Fair (Climate & Agriculture Research)',
    scope: 'International',
    location: 'Kyoto, Japan',
    pdfUrl: '/jssf.pdf',
    pdfLabel: 'View JSSF Certificate (PDF)',
  }),
];

export const SKILLS = [
  {
    group: 'Firmware & Embedded',
    items: ['C / C++', 'ESP32 / STM32', 'RTOS', 'PlatformIO', 'Embedded Linux', 'QEMU', 'ROS 2'],
  },
  {
    group: 'Hardware & CAD',
    items: ['PCB Design', 'FreeCAD', 'SPI / I2C / UART', 'BLE & LoRa RF', 'Sensors & Actuators'],
  },
  {
    group: 'Systems & Web',
    items: ['Python', 'Linux & Bash', 'Wireshark', 'Packet Tracer', 'Docker', 'Astro & TypeScript'],
  },
  {
    group: 'Design & Visuals',
    items: ['Figma', 'Illustrator', 'Photoshop', 'After Effects'],
  },
];

export const UPCOMING_POST = {
  title: 'My First Terminal Tool: Foldit',
  description:
    'Notes from building my first Linux CLI tool for JSON-based directory generation.',
  status: 'Drafting — coming soon',
};
