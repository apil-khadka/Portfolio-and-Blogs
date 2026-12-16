---
title: "Deskbot - First Iteration, More to Come"
seoTitle: "Deskbot v1: Custom PCB, IPS LCD & FreeCAD"
description: "First hardware prototype of Deskbot featuring a custom ESP32 PCB, 1.3-inch IPS LCD, 32MB flash for frame storage, rotary encoder input, and a FreeCAD enclosure."
publishedAt: "2026-12-03"
updatedAt: "2026-12-16"
category: "Hardware & CAD"
tags: ["ESP32", "PCB Design", "FreeCAD", "Embedded Systems", "Deskbot", "CAD"]
coverImage: "/images/blog/deskbot/cover.webp"
coverAlt: "Deskbot v1 hardware prototype desk companion cover card"
ogImage: "/og/blog-deskbot.png"
tldr:
  - "Deskbot evolved from a DAC + SD card design into a compact custom PCB using a 1.3-inch IPS LCD, rotary encoder, two buttons, and 32MB onboard flash."
  - "Melody playback uses my custom buzz-midi C parser instead of an external 16-bit audio DAC to save board space and power."
  - "The first FreeCAD-designed 3D-printed enclosure suffered a 1 mm display pocket misalignment that cracked the screen during assembly, prompting a v2 housing redesign."
faqs:
  - question: "What hardware components power Deskbot iteration one?"
    answer: "The redesigned PCB includes a 1.3-inch IPS LCD, 32MB of onboard flash memory for storing animation frames, a rotary encoder, and two tactile push buttons."
  - question: "Why was the external DAC and SD card removed from Deskbot?"
    answer: "Instead of driving a speaker through an external DAC and SD card, Deskbot relies on lightweight extracted MIDI note sequences from buzz-midi, shrinking the PCB footprint and complexity."
  - question: "What happened to the first FreeCAD enclosure prototype?"
    answer: "The display pocket was misaligned by roughly 1 mm in the first FreeCAD casing, which cracked the LCD glass when screwing the housing shut. A revised casing and replacement display are currently in progress."
---

Well, it's been a while since I said I wanted to build a deskbot. The whole [Buzz-MIDI buzzer parser](/blog/buzzmidi/) project came up because of it. After graduating from college and starting a job, it took me some time to catch my breath and get used to the new place. Anyway, after a long break, I put my laziness to rest and got back to working on the deskbot.

<figure>
  <img src="/images/blog/deskbot/v1-concept.webp" alt="Early Deskbot hardware architecture diagram showing old display, DAC speaker output, and SD card storage" />
  <figcaption>Initial Deskbot concept using an older display, DAC audio output, and SD card slot.</figcaption>
</figure>

The previous version included an old display and a DAC to support full speaker output, along with an SD card slot to store animation frames and songs. Because I mainly wanted to play clean chiptune melodies without heavy audio libraries, I ended up writing [buzz-midi](/blog/buzzmidi/).

<figure>
  <img src="/images/blog/deskbot/v1-board.webp" alt="Deskbot updated custom PCB schematic and layout with 1.3-inch IPS LCD, 32MB flash memory, and rotary encoder" />
  <figcaption>Revised Deskbot custom PCB adding a 1.3-inch IPS display, 32MB flash chip, rotary encoder, and two push buttons.</figcaption>
</figure>

The new version has a completely different PCB. I wanted an enhanced visual experience, so I upgraded to a 1.3" IPS LCD. I removed the DAC and added an encoder and two buttons for user interaction. I also added 32MB of flash memory so that I can store animation frames directly onboard without needing a separate SD card slot.

<figure>
  <img src="/images/blog/deskbot/cad-casing.webp" alt="3D FreeCAD enclosure model designed for the Deskbot v1 PCB and 1.3-inch IPS screen" />
  <figcaption>First-pass Deskbot enclosure designed in FreeCAD.</figcaption>
</figure>

My main purpose in building this bot is to gain hands-on experience in mechanical CAD for an actual physical product. So I invested time into developing a custom casing for my deskbot. I watched a bunch of FreeCAD tutorials and finally modeled my first enclosure, keeping the geometry as simple as I could while learning the tooling.

The casing didn't turn out quite perfect—the screw bosses and walls were slightly misaligned. Worst of all, the pocket for the display was off by 1 mm, and while I was screwing the case together, the pressure ended up cracking the LCD glass. It was kind of heartbreaking.

I showed the prototype to my senior, and he gave me practical feedback on tolerances and mounting clearances to improve the casing. I am currently working on the revised housing and have ordered a replacement display. Below are clips and photos of the first prototype in action:

<figure>
  <video autoplay loop muted playsinline width="478" height="850" poster="/images/blog/deskbot/prototype-poster.webp" aria-label="Deskbot first hardware prototype playing screen animations on the desk">
    <source src="/videos/deskbot-prototype.mp4" type="video/mp4" />
    <source src="/videos/deskbot-prototype.webm" type="video/webm" />
  </video>
  <figcaption>Deskbot first prototype running live animation playback on the 1.3-inch IPS display.</figcaption>
</figure>

<figure>
  <img src="/images/blog/deskbot/proto-1.webp" alt="Front view of the assembled Deskbot v1 enclosure showing the 1.3-inch IPS display pocket" />
  <figcaption>Assembled Deskbot v1 front view with the 1.3-inch IPS screen seated inside the printed shell.</figcaption>
</figure>

<figure>
  <img src="/images/blog/deskbot/proto-2.webp" alt="Side angle of Deskbot v1 prototype showing the rotary encoder and tactile control buttons" />
  <figcaption>Side profile highlighting the rotary encoder and user input buttons.</figcaption>
</figure>

<figure>
  <img src="/images/blog/deskbot/proto-3.webp" alt="Internal PCB fit check inside the 3D-printed FreeCAD Deskbot enclosure" />
  <figcaption>Internal PCB clearance test inside the first FreeCAD housing print.</figcaption>
</figure>

<figure>
  <img src="/images/blog/deskbot/proto-4.webp" alt="Deskbot v1 prototype sitting on a workbench next to electronics tools" />
  <figcaption>First physical prototype on the bench prior to the v2 casing revision.</figcaption>
</figure>

I am currently working on the firmware for the UI. Once the replacement display arrives and the v2 enclosure comes off the printer, I will share the next update.
