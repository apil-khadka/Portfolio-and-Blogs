---
title: "Buzz-MIDI: Extract Tone from MIDI File to Play on Buzzer"
seoTitle: "Buzz-MIDI: Parse MIDI Files for Buzzers"
description: "How I built a lightweight C parser to extract note frequencies, tempo, VLQ delta times, and overlapping melodies from MIDI Format 0 files for passive buzzers."
publishedAt: "2026-05-04"
updatedAt: "2026-12-16"
category: "Embedded & Firmware"
tags: ["C", "MIDI", "ESP32", "Arduino", "Passive Buzzer", "Audio Parsing"]
coverImage: "/images/blog/buzzmidi/cover.webp"
coverAlt: "Buzz-MIDI banner showing MIDI to passive buzzer firmware pipeline"
ogImage: "/og/blog-buzzmidi.png"
githubRepo: "https://github.com/awakesid/buzz-midi"
tldr:
  - "Playing melodies on an ESP32/Arduino passive buzzer using extracted frequencies and durations eliminates external 16-bit DACs, speakers, and SD cards."
  - "Buzz-MIDI parses MIDI Format 0 binary chunks (MThd and MTrk), Variable Length Quantity (VLQ) delta times, and tempo meta-events (0x51) in pure C."
  - "A two-buffer bar comparison trims overlapping polyphonic notes into sequential note/delay pairs ready for Arduino header inclusion."
faqs:
  - question: "Why does Buzz-MIDI only support MIDI Format 0?"
    answer: "MIDI Format 0 stores all musical events in a single track, which maps directly to a monophonic passive buzzer without trying to mix multiple tracks from Format 1 or Format 2 files."
  - question: "How does Buzz-MIDI convert MIDI note numbers into buzzer frequencies?"
    answer: "Each 7-bit MIDI note number (for example 0x3C = 60 for Middle C) is converted to Hertz using the equal-temperament formula 440 * pow(2.0, (note - 69) / 12.0), and shifting tracks near the F5 register produces cleaner passive buzzer output."
  - question: "How are overlapping notes handled for a single buzzer?"
    answer: "Because a passive buzzer can only vibrate at one frequency at a time, Buzz-MIDI buffers previous and current Note-On/Note-Off events and trims overlapping intervals into clean sequential notes and rests."
---

<figure>
  <img src="/images/blog/buzzmidi/hero-banner.webp" alt="Buzz-MIDI banner illustrating extracting tones from MIDI files for passive buzzers" />
</figure>

## The Story

<figure>
  <img src="/images/blog/buzzmidi/desai-mochi.webp" alt="Desai Mochi desk companion project that inspired the Deskbot and Buzz-MIDI" />
  <figcaption>The Desai Mochi desk companion project that sparked the idea.</figcaption>
</figure>

Inspired by the Desai Mochi project, I decided to build my own [Deskbot](/blog/deskbot/). The concept was simple: a small device that doubles as a keychain, displaying owner info, animations, the current time, and responding to touch—but the most important feature I wanted was music playback. Not full songs with vocals, just the tones and beats of a melody.

The most common approach for this is using the ESP32's internal DAC with I2S, a small 2–3W speaker, an SD card, and the `ESP8266Audio` library (the go-to library on ESP8266/ESP32 for MOD, WAV, FLAC, RTTTL, OGG/Opus, MP3, and AAC decoding).

The catch was clear:

1. The ESP32 internal DAC is only 8-bit (256 amplitude levels) and is prone to noise.

One solution was to wire up an external 16-bit DAC for cleaner sound, but something didn't feel right—it felt like overkill just to play a few musical notes. It would increase device size, raise power consumption, and add unnecessary cost. Then I remembered visiting BitMidi and thought: what if we extract the notes and their durations directly from a MIDI file and play them on a passive buzzer?

I pitched the idea to my friend [Sanjog Sapkota](https://www.linkedin.com/in/sanjog-sapkota-3bb136283/), and he sent me this demo:

<figure class="video-demo">
  <video controls preload="metadata" width="540" height="540" poster="/images/blog/buzzmidi/video-op-poster.webp" aria-label="One Piece theme played on a passive buzzer using manually transcribed notes">
    <source src="/videos/op.mp4" type="video/mp4" />
  </video>
  <figcaption>Initial buzzer melody proof-of-concept from Sanjog Sapkota.</figcaption>
</figure>

I was surprised and asked him how he did it. He opened the file in a MIDI sequencer and manually wrote out each note, its duration, and the pauses between them. One word for that: crazy. That inspired me to build an automated C parser that extracts notes and durations from any single-track MIDI file for passive buzzer playback—and that is how the [Buzz-MIDI C parser on GitHub](https://github.com/awakesid/buzz-midi) was born.

## Testing on Hardware

1. Radiohead — *No Surprises*:

<figure class="video-demo">
  <video controls preload="metadata" width="360" height="360" poster="/images/blog/buzzmidi/video-nosup-poster.webp" aria-label="Radiohead No Surprises melody played on a passive buzzer via Buzz-MIDI">
    <source src="/videos/nosup.mp4" type="video/mp4" />
  </video>
  <figcaption>Testing Buzz-MIDI output with Radiohead's "No Surprises".</figcaption>
</figure>

2. *Dan Da Dan* Opening:

<figure class="video-demo">
  <video controls preload="metadata" width="540" height="540" poster="/images/blog/buzzmidi/video-dandan-poster.webp" aria-label="Dan Da Dan opening theme played on a passive buzzer via Buzz-MIDI">
    <source src="/videos/dandan.mp4" type="video/mp4" />
  </video>
  <figcaption>Testing Buzz-MIDI output with the Dan Da Dan opening melody.</figcaption>
</figure>

## How to Use Buzz-MIDI

First, you can compose or simplify tones using the free browser sequencer at [onlinesequencer.net](https://onlinesequencer.net/). If you already have a MIDI file, import it there to trim complex chords or isolate just the signature melody. Shifting notes around the **F5 scale** is recommended for clearer resonance on a small passive buzzer.

1. Clone the repository:

```bash
git clone https://github.com/awakesid/buzz-midi.git
```

2. Enter the directory and compile with `make`:

```bash
cd buzz-midi && make
```

3. Run the parser on your MIDI file:

```bash
./buzz-midi path/to/midifile.mid
```

4. Locate your generated `midifile.h` inside the `header/` folder—it contains the exact arrays of note frequencies and millisecond durations.
5. Include the generated header in your microcontroller sketch and reference `arduinocode.cpp` in the repo for playback implementation.

Using pure frequency/duration arrays removes the need for heavy audio codecs, SD cards, or external DACs while keeping melodies crisp—making it an ideal fit for [Deskbot](/blog/deskbot/).

## How It Works Under the Hood

The first step was understanding the binary MIDI specification. [NoBS Code's MIDI file format breakdown on YouTube](https://www.youtube.com/watch?v=P27ml4M3V7A&t=547s) by [NoBS Code](https://www.youtube.com/@nobs_code) is one of the clearest explanations out there.

Unlike PCM audio formats such as WAV, FLAC, or MP3, a MIDI (Musical Instrument Digital Interface) file stores music as structured event instructions organized into chunks: one **Header Chunk** followed by one or more **Track Chunks**.

### Header Chunk (`MThd`)

A MIDI header chunk consists of:

- **`"MThd"` (4 bytes)** — Magic ASCII bytes identifying the file as MIDI.
- **`<header_length>` (4 bytes)** — Length of the remaining header data (always `6` bytes).
- **`format` (2 bytes)** — `0` = single-track file, `1` = multi-track synchronous, `2` = multi-song independent tracks.
- **`n` (2 bytes)** — Number of tracks that follow.
- **`division` (2 bytes)** — Ticks per quarter note (unit of time for delta timing).

This implementation targets **MIDI Format 0**. Formats 1 and 2 are intentionally excluded because a single passive buzzer cannot polyphonically mix multiple tracks simultaneously; Format 0's single-track stream maps cleanly to monophonic buzzer synthesis.

Byte-level file reading helpers live in `helper.c`:

```c
#ifndef HELPER
#define HELPER
#include <stdio.h>
#include <stdint.h>

char *readbytes(int num, FILE *fptr);               // Read given number of bytes
uint32_t readLength(char *lengthBytes, int size);    // Read 4-byte length into uint32_t
uint16_t readDivision(char *lenB);                   // Read 2-byte division into uint16_t
uint64_t readVariableLengthQuantity(FILE *fptr);     // Decode VLQ delta time
void skipBytes(FILE *fptr, int num);
#endif
```

### Track Chunk (`MTrk`)

Each track chunk begins with:

- **`"MTrk"` (4 bytes)** — Literal ASCII string marking the start of a track.
- **`length` (4 bytes)** — Byte length of the track payload following this field.
- **`<track_event>` stream** — Sequenced track events up to the end-of-track marker.

Every `track_event` carries a delta time followed by one of three event classes:

- `<v_time> + <midi_event>`
- `<v_time> + <meta_event>`
- `<v_time> + <sysex_event>`

To extract notes and durations, Buzz-MIDI focuses on MIDI Note-On/Note-Off events and two critical `meta_event` records (prefixed by `0xFF`), skipping all other events by length:

- **`0xFF 0x2F`** — End of track.
- **`0xFF 0x51 0x03 + <3 bytes>`** — Set Tempo in microseconds per quarter note.

### Timing Control & Variable Length Quantity (VLQ)

Combining extracted tempo, header `division`, and event `delta_time` yields the exact duration in seconds:

```text
tick = tempo_in_sec / division
```

Because MIDI encodes tempo in microseconds, it is divided by `1,000,000.0` first. The trickier part is that `delta_time` is stored as a **Variable Length Quantity (VLQ)**: 7 data bits per byte, where a `1` in the most significant bit (`0x80`) signals that another byte follows. Parsing VLQ cleanly in C looks like this:

```c
void readDeltatime(FILE *ptr, int division) {
    float tempo_in_sec = (float)tempo / 1000000.00;
    float tick = tempo_in_sec / (float)division;
    uint64_t vlq = readVariableLengthQuantity(ptr);
    time = tick * vlq;
}

uint64_t readVariableLengthQuantity(FILE *fptr) {
    unsigned char byte;
    uint64_t value = 0;
    while (1) {
        byte = getc(fptr);
        value = value | (byte & 0x7F);
        if (byte & 0x80) {
            value = value << 7;
        } else {
            return value;
        }
    }
}
```

### MIDI Events & Frequency Conversion

<figure>
  <img src="/images/blog/buzzmidi/midi-event-bytes.webp" alt="Hexadecimal layout of a MIDI Note-On event showing status byte, note number 0x3C, and velocity" />
  <figcaption>Anatomy of a standard 3-byte MIDI Note event.</figcaption>
</figure>

Here `0x3C` (`60` in decimal) represents **Middle C**. Each note number converts to buzzer frequency in Hz via:

```c
analog_value = 440 * pow(2.0, (note - 69) / 12.0);
```

Here is how sequential MIDI events appear in the stream:

<figure>
  <img src="/images/blog/buzzmidi/midi-event-sequence.webp" alt="Timeline diagram showing sequential Note-On and Note-Off MIDI events across delta ticks" />
  <figcaption>Example sequence of MIDI Note-On and Note-Off events.</figcaption>
</figure>

### Trimming Overlapping Notes

Normally, you might hope for a tidy alternating sequence of Note-On followed by Note-Off:

<figure>
  <img src="/images/blog/buzzmidi/sequential-notes.webp" alt="Clean monophonic timeline with non-overlapping sequential notes" />
  <figcaption>Ideal monophonic sequence where each note finishes before the next starts.</figcaption>
</figure>

Real MIDI files rarely stay strictly monophonic—notes frequently overlap:

<figure>
  <img src="/images/blog/buzzmidi/overlapping-notes.webp" alt="Piano roll diagram illustrating overlapping polyphonic MIDI notes that conflict on a single buzzer" />
  <figcaption>Overlapping notes that cannot play simultaneously on one passive buzzer.</figcaption>
</figure>

To play cleanly on a buzzer, overlapping bars must be trimmed into a sequential chain:

<figure>
  <img src="/images/blog/buzzmidi/trimmed-bars.webp" alt="Diagram showing overlapping MIDI note bars sliced sequentially into non-overlapping buzzer intervals" />
  <figcaption>Trimmed sequential bars ready for Arduino tone() playback.</figcaption>
</figure>

To solve this, Buzz-MIDI maintains two event buffers (`previous_bar` and `current_bar`) using a simple struct and evaluates state transitions between consecutive Note-On and Note-Off events:

```c
typedef struct {
    float del_time;
    int note;
    int velocity;
    unsigned char event_type;
} bar;

float accumulated_time = 0;

void compare_bars(FILE *f) {
    if (previous_bar.event_type == NOTEON_EVENT && current_bar.event_type == NOTEON_EVENT) {
        accumulated_time += current_bar.del_time;
        print(previous_bar.note);
        print(accumulated_time);
        accumulated_time = 0;
        swap();
    } else if (previous_bar.event_type == NOTEON_EVENT && current_bar.event_type == NOTEOFF_EVENT) {
        if (previous_bar.note == current_bar.note) {
            accumulated_time += current_bar.del_time;
            print(previous_bar.note);
            print(accumulated_time);
            accumulated_time = 0;
            delay_flag = true; // Potential silent gap before next note
            swap();
        } else {
            accumulated_time += current_bar.del_time;
        }
    } else if (previous_bar.event_type == NOTEOFF_EVENT && current_bar.event_type == NOTEON_EVENT) {
        if (delay_flag && current_bar.del_time > 0) {
            accumulated_time += current_bar.del_time;
            print(accumulated_time); // Silent rest between notes
            accumulated_time = 0;
            delay_flag = false;
        }
        swap();
    }
}
```
