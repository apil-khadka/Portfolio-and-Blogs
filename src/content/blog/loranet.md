---
title: "LoraNet: Accessing the Internet Through LoRa (Hardware Hackathon)"
seoTitle: "LoraNet: Off-Grid LLM & Email Over LoRa"
description: "How a 4-person hardware hackathon team built LoraNet using ESP32, LoRa CSS modulation, BLE, and custom packet chunking to query AI and send emergency email off-grid."
publishedAt: "2026-03-11"
updatedAt: "2026-12-16"
category: "IoT & RF Systems"
tags: ["LoRa", "ESP32", "BLE", "IoT", "Embedded C++", "Hackathon"]
coverImage: "/images/blog/loranet/cover.webp"
coverAlt: "LoraNet hardware hackathon LoRa-to-internet relay banner"
ogImage: "/og/blog-loranet.png"
githubRepo: "https://github.com/awakesid/LoraNet"
tldr:
  - "LoraNet bridges a remote handheld LoRa+ESP32+BLE node (Lora_out) to a Wi-Fi-connected home LoRa+ESP32 node (Lora_home) for off-grid communication."
  - "Because LoRa hardware registers cap single payloads at 255 bytes (SF7) or ~51 bytes (SF12), firmware chunks responses into 200-byte packets with custom RITU/RITUEND headers to filter out interference from neighboring teams."
  - "Supported three modes in 24 hours: peer-to-peer walkie-talkie text chat, remote LLM queries (Simple GPT), and emergency SMTP email relay."
faqs:
  - question: "How does LoraNet handle LoRa's 255-byte packet limit?"
    answer: "Since the LoRa transceiver's 8-bit payload length register truncates packets beyond 255 bytes at SF7, the ESP32 firmware slices long LLM responses into 200-byte chunks prefixed with a 4-byte RITU header and terminated with a RITUEND packet."
  - question: "Why did LoraNet use custom packet prefixes like RITU and MAIL?"
    answer: "During the Vector hardware hackathon, another team shared the same LoRa frequency and spreading factor, causing cross-talk JSON packets. Checking the first 4 bytes for RITU or MAIL isolated our nodes cleanly."
  - question: "Can two LoraNet units communicate without Wi-Fi or internet?"
    answer: "Yes. Both Lora_home and Lora_out share identical ESP32 + SPI LoRa hardware, so in walkie-talkie mode neither node requires Wi-Fi and phones pair locally via BLE."
---

<figure>
  <img src="/images/blog/loranet/hero-banner.webp" alt="LoraNet off-grid LoRa internet relay system illustration" />
</figure>

## The Story

Recently, LoRa modules have gained huge popularity among hardware tinkerers—powering remote weather stations, disaster monitoring, wildlife tracking, and mesh networks. While working on a freelance project involving LoRa, I realized how remarkable it is: you can transmit and receive data across a theoretical ~10 km radius without SIM cards, subscriptions, or cellular data packs, using two modules that cost only around 700 NRs.

> **Why LoRa reaches so far:** LoRa stands for *Long Range* RF communication. Like any RF transceiver, modules operate on a license-free frequency band specific to your [regional LoRa frequency allocation](https://meshtastic.org/docs/configuration/region-by-country/). What sets LoRa apart is **Chirp Spread Spectrum (CSS)** modulation, where symbols are encoded as frequency-sweeping chirps controlled by a **Spreading Factor (SF7–SF12)**. SF7 transmits shorter chirp windows for higher throughput over moderate range, whereas SF12 uses longer chirp symbols so receivers can decode extremely weak signals miles away at lower bitrates. For a deep visual breakdown of CSS, watch [Visual Electric's Chirp Spread Spectrum explanation on YouTube](https://www.youtube.com/watch?v=jHWepP1ZWTk&t=1516s).

During that freelance build, an idea sparked: *what if you could tap into your home Wi-Fi from up to 10 km away?* Imagine one LoRa node staying at home plugged into your Wi-Fi via an ESP32 or Raspberry Pi, and a second portable LoRa node carried outside—paired to a smartphone over BLE or USB. Your remote phone sends a request over LoRa to home, the home node queries the internet, and it beams the answer back across miles of air.

My friends liked the idea, though procrastination pushed it aside for nearly a year—until our team entered the 24-hour hardware hackathon at **Vector**, the national technical festival at our college (WRC). With an open hardware theme, we decided to build LoraNet end-to-end.

## The 24-Hour Hardware Hackathon

Together with three teammates—[Ritushwar Neupane](https://www.linkedin.com/in/ritushwar-neupane/), [Prashant Bhandari](https://www.linkedin.com/in/prashantbdri/), and [Sarpharaj Dewan](https://www.linkedin.com/in/sarpharaj-dewan/)—we split the system into two identical physical units:

- **`Lora_home`**: Stays connected to home Wi-Fi and internet APIs.
- **`Lora_out`**: Carried in the field and paired with a smartphone over Bluetooth Low Energy (BLE).

Both boards share the exact same hardware layout: an ESP32 wired to a LoRa transceiver over SPI.

<figure>
  <img src="/images/blog/loranet/architecture.webp" alt="System architecture diagram of LoraNet linking smartphone BLE, Lora_out, RF LoRa channel, Lora_home, and internet APIs" />
  <figcaption>Architecture of LoraNet connecting a remote phone to home internet via two ESP32 + LoRa nodes.</figcaption>
</figure>

Having identical hardware on both sides also unlocks a standalone **offline walkie-talkie text messenger**—when neither node connects to Wi-Fi, both units bridge BLE text messages directly over LoRa.

<figure>
  <img src="/images/blog/loranet/hardware-nodes.webp" alt="Photo of the hand-soldered Lora_home and Lora_out ESP32 and LoRa hardware prototypes" />
  <figcaption>Completed Lora_home and Lora_out hardware prototypes (hat tip to Sarpharaj Dewan for the clean soldering).</figcaption>
</figure>

## Firmware, Packet Framing & Mobile App

Once the boards powered up, we ran initial BLE and LoRa link tests and immediately hit a hardware constraint: the LoRa module's internal packet length register is 8-bit, capping single transmissions at **255 bytes at SF7** and roughly **51 bytes at SF12**. Larger strings silently truncate.

To send full LLM responses back from `Lora_home`, we sliced outbound payloads into safe **200-byte chunks** sent sequentially and reassembled on `Lora_out`.

Soon after, a second hackathon quirk appeared: strange JSON strings began arriving on our serial monitor! Another team in the hall was testing their own LoRa project on the exact same frequency and spreading factor. To reject foreign traffic cleanly, we designed a custom frame header (`RITU`, named after teammate Ritushwar) and end-of-transmission marker (`RITUEND`). If the first 4 bytes did not match our header, the receiver discarded the packet immediately:

```cpp
// RITU + chunk1   -> first packet
// RITU + chunk2   -> second packet
// RITUEND         -> end marker
// chunk1 + chunk2 -> reassembled payload

void sendToLoRa(String response) {
  if (response.length() > 0) {
    mode = TX_MODE;
    setMode(mode);
    delay(100); // Stabilize radio mode before TX

    int len = response.length();
    int totalChunks = (len + CHUNK_SIZE - 1) / CHUNK_SIZE;

    for (int i = 0; i < len; i += CHUNK_SIZE) {
      String chunk = response.substring(i, min(i + CHUNK_SIZE, len));
      String fullPacket = "RITU" + chunk;

      Serial.print("Sending chunk ");
      Serial.println(fullPacket.substring(0, min(10, (int)fullPacket.length())));

      LoRa.beginPacket();
      LoRa.print(fullPacket);
      LoRa.endPacket();

      Serial.println("Chunk sent");
      delay(500);
    }

    delay(500);
    Serial.println("Sending END marker...");
    LoRa.beginPacket();
    LoRa.print("RITUEND");
    LoRa.endPacket();

    Serial.println("END marker sent");
    Serial.print("Complete response sent: ");
    Serial.println(response);

    delay(100);
    mode = RX_MODE;
    setMode(mode);
  }
}
```

With reliable framing solved, we built three practical applications into the firmware and companion app:

### 1. Walkie-Talkie Messenger

Peer-to-peer off-grid text messaging between two smartphones paired over BLE to `Lora_out` and `Lora_home`—requiring zero Wi-Fi or cellular coverage.

### 2. Simple GPT (Remote AI Assistant)

Send compact text prompts from the field over BLE → LoRa to `Lora_home`, which queries an LLM API (ChatGPT / Gemini) over home Wi-Fi and streams the concise answer back in chunked LoRa packets.

### 3. Simple Mail (Emergency Email Relay)

Compose and dispatch an email to any recipient even without cellular service—ideal for backcountry or emergency scenarios.

To tie all three features together, teammate Prashant Bhandari built a custom BLE mobile app:

<figure>
  <img src="/images/blog/loranet/mobile-app.webp" alt="Mobile companion app UI screens for LoraNet walkie-talkie chat, AI prompt, and off-grid email" />
  <figcaption>Companion BLE mobile application interface.</figcaption>
</figure>

Because the ESP32 receives plain text strings over BLE, it needed a lightweight way to distinguish chat messages, LLM prompts, and multi-field emails (recipient, subject, body). After iterating through several protocols, we converged on prefixing every frame with a **header ID** (`RITU` or `MAIL`) and a **feature ID** directly inside the mobile app so `Lora_out` acts as a zero-overhead transparent bridge:

<figure>
  <img src="/images/blog/loranet/payload-design.webp" alt="LoraNet custom packet format diagram showing RITU and MAIL header bytes plus feature identifiers" />
  <figcaption>Final custom data packet structure with RITU and MAIL header framing.</figcaption>
</figure>

For email (`MAIL`), the app sequentially dispatches recipient, subject, and body packets with distinct sub-IDs, and `Lora_home` buffers all three parts before firing the SMTP email request. Because outbound requests from a phone stay well under 255 bytes, no uplink chunking is needed.

<figure>
  <img src="/images/blog/loranet/simple-gpt-flow.webp" alt="End-to-end flowchart of the Simple GPT LLM prompt and chunked LoRa response loop" />
  <figcaption>Data flow diagram of the Simple GPT feature from mobile prompt to LoRa response.</figcaption>
</figure>

<figure>
  <img src="/images/blog/loranet/testing-demo.webp" alt="Live testing screenshot showing serial logs and smartphone app receiving an off-grid LLM response" />
  <figcaption>Live end-to-end verification of the Simple GPT response over LoRa.</figcaption>
</figure>

Source code for both parts of the project is open-source:

- [LoraNet ESP32 firmware repository on GitHub](https://github.com/awakesid/LoraNet)
- [LoraNet companion mobile app on GitHub](https://github.com/prashantbhandary/lora_net_app)

## Conclusion & Next Steps

Building LoraNet through an all-night hackathon with Ritu and Prashant—fueled by endless coffee and chaotic RF debugging—was an unforgettable experience. Next, I want to explore encapsulating real IP/internet packets over LoRa links to see how far an ultra-low-bandwidth wireless tunnel can go.
