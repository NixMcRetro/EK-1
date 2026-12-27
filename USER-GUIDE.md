# 🎹 EK-1 User Guide

**Version 1.8.0 | Free, open-source, offline browser instrument**

EK-1 brings the feel of a classic home keyboard to your browser. Play a few notes, experiment with instruments, enjoy the built-in demo songs, or make a song of your own. No music theory required.

[Project home](README.md) - [Play online](https://mcretro.net/projects/ek-1/) - [Download EK-1](https://github.com/NixMcRetro/EK-1/releases) - [Quick-start guide](START-HERE.txt) - [Version history](CHANGELOG.md)

## 🚀 Getting started

1. Download the offline ZIP from [Releases](https://github.com/NixMcRetro/EK-1/releases).
2. Extract the entire archive and double-click `index.html`.
3. Click a piano key to enable audio, then start playing!

No installation, local server, account, terminal, or internet connection is required after downloading. Keep the supporting files beside the HTML file.

**Headphones:** Main volume starts at 100%. Start with low device volume. EK-1 limits digital output peaks, but this cannot guarantee safe headphone loudness.

## 🎹 Play the keyboard

- 49 playable keys (C3-C7), with printed note names and mouse, touch, and computer keyboard input.
- 12 Classic voices and eight original six-operator FM voices, with adjustable FM brightness, attack, and release.
- Six rhythm styles, automatic chord accompaniment, five original demonstration songs, and recording/playback.
- Pause, resume, stop, and play along with the demos. The selected demo repeats by default; uncheck Loop demos in Sound Options for one-shot playback. Repeats follow the original musical bar grid without an intentional restart gap, preserving release tails, your chosen voice, backing volume, and melody-off setting. SoundFont playback is still subject to browser scheduling and audio-buffer timing. The demo lead follows the selected voice by default, while the backing instruments retain their assignments. Switch this off in Sound Options if you prefer the original lead.
- **MELODY ON / OFF** indicates the current demo melody state; it does not mute arbitrary imported MIDI parts.
- Open **Sound Options** below the instrument for room reverb, chorus, favourites, demo settings, and removing a SoundFont. Open **MIDI Options** for channel overrides, looping, and saving the original MIDI. Song Builder and Quick Start also start collapsed; your disclosure preferences are remembered.
- Open a SoundFont and MIDI in either order, choose your live VOICE, and press PLAY MIDI on the keyboard. MIDI uses the original instrument assignments unless explicitly overridden. The separate recording controls include EXPORT MIDI.
- BACKING VOLUME (100% by default) balances demo backing and auto accompaniment independently of live melody. Loaded SoundFonts supply auto-accompaniment bass and chords, and percussion when the bank includes drums; otherwise built-in drums are used.

| Computer key | Note or action |
| --- | --- |
| Z, X, C, V, B, N, M | C4, D4, E4, F4, G4, A4, B4 |
| S, D, G, H, J | C♯4, D♯4, F♯4, G♯4, A♯4 |
| Q, W, E, R, T, Y, U | C5, D5, E5, F5, G5, A5, B5 |
| 2, 3, 5, 6, 7 | C♯5, D♯5, F♯5, G♯5, A♯5 |
| `[` / `]` | Shift the computer keyboard down / up an octave |

The displayed piano pitches do not change when you shift the computer shortcuts. Keys outside the displayed range are unavailable.

## 🎛️ SoundFonts

For a much larger instrument library, try **[FluidR3 GM](https://www.pianobooster.org/download.html)** by Frank Wen (MIT licence, approximately 148 MB).

Download and extract the bank separately, then choose **OPEN SOUNDFONT** on the instrument. EK-1 supports local SF2 and SF3 files up to 512 MiB. No SoundFont is bundled, automatically downloaded, or uploaded.

Loaded instruments appear in the VOICE menu and remain available when switching back to Classic or FM. MIDI songs, demo backing, and Song Builder also use the loaded bank. A non-GM bank may substitute missing instruments, and large banks can require considerably more memory than their file size.

## 🎶 MIDI Songs

Open a standard MIDI file, press PLAY MIDI, and watch its notes light up on the keyboard. Each channel has its own colour; shared pitches display split colours.

- MIDI loops by default. Turn off **Loop MIDI** to play it once.
- Pause and resume without restarting the song.
- Keep the original instruments, or make all melodic channels or a specific channel follow VOICE. Drums remain unchanged.
- Save a copy of the original MIDI without altering its bytes.
- During a demonstration or imported MIDI playback, TEMPO starts at the original BPM. Moving it changes the playback rate, not pitch. Relative tempo changes in MIDI are preserved; the displayed BPM follows the current part of the score. Adjust while paused if desired. Stopping restores the separate rhythm tempo. Song Builder retains its own tempo setting.
- The LCD retains the filename, original score elapsed/total time, channel count, current loop, and effective BPM, including when paused. Long filenames are abbreviated visually, with the full text available in the title tooltip.

## ✏️ Song Builder

Choose a style, feel, key, chord pattern, and length, then press NEW ARRANGEMENT. EK-1 generates four parts: melody, chords, bass, and drums.

| Style | Feel |
| --- | --- |
| Pop, Rock, Disco, Ska, Reggae, Electronic | Original, Natural, Expressive |

Natural adds musical timing, recurring motifs, chord inversions, bass movement, and drum fills. Expressive adds more variation. Original retains the earlier arrangement engine.

Edit the chords and melody, adjust the mixer, mute parts, duplicate sections, and build songs of up to 64 bars. Undo and redo retain 40 committed edits. NEW MELODY keeps the chords; NEW CHORDS + MELODY regenerates both. Existing projects saved before v0.9.2 retain their original arrangement feel.

## 💾 Save your music

| Format | Purpose |
| --- | --- |
| EK1 | Editable song project |
| MIDI | Multitrack notes and instrument assignments |
| WAV | Stereo PCM, 44.1 or 48 kHz, 16 or 24 bit |
| MP3 | Stereo audio, 128-320 kbps |

Song Builder audio export uses the selected SoundFont or built-in Classic sounds and includes optional effects. Rendering is local and cancellable, with a five-minute limit plus a two-second release tail. Live playing is not included in Song Builder audio export. Projects remember the bank filename, not its samples.

## 🌙 Make it yours

The page always uses a dark background. Secondary panels start collapsed. EK-1 remembers which panels you open when browser storage is available. Local-file storage can reset when moving to a different folder. MIDI files, SoundFonts, unsaved compositions, favourites, and effects are not automatically restored.

## 🎛️ Play a StepUp Performance

On mcretro.net, send your pads from SB-1 to SU-1, add steps and choose **Send Beat to EK-1**. Press **Play Beat** to start the backing. Use a keyboard voice for the melody, or select **Bird Keys** to trigger the pads on C4 to B4.

Use **Tempo** before or during **Play Beat** to change the project speed from 30 to 300 BPM. SU-1 uses the new tempo when you return. SB-1 keeps the tempo when you change pads and plays each recording at its original speed.

For manual file transfer in [StepUp SU-1](https://mcretro.net/projects/su-1/), use EXPORT PERFORMANCE to create a matching MIDI and SoundFont pair from a sample-only pattern. Extract the ZIP, then open the SF2 and MIDI files in EK-1. Select Original instruments in MIDI Options, keep the original tempo, and turn off Loop MIDI to hear one cycle and its natural tails.

## 🔧 Compatibility and technical notes

- Direct-file operation is tested with Chromium, Firefox, and WebKit on Linux through [GitHub Actions](https://github.com/NixMcRetro/EK-1/actions). Native macOS Safari and physical touch hardware have not been independently tested.
- MIDI import supports formats 0 and 1, up to 8 MiB and 30 minutes, including tempo changes, sustain, volume, pan, expression, and program/bank selection. Full GM/GS/XG controllers, pitch bend, hardware MIDI, DX7 SysEx, and arbitrary MIDI editing are not implemented.
- Repeated imported MIDI follows the score-time loop boundary, with song-channel controllers reset. Browser timer and audio-buffer latency still apply; this is not a sample-accurate clock, particularly in background tabs. Percussion and out-of-range notes are not highlighted.
- The bundled SpessaSynth local bridge uses ScriptProcessorNode with a 2,048-frame buffer for direct-file compatibility. This may increase CPU load and latency.
- The application is static HTML, CSS, and JavaScript. It can also be hosted unchanged; retain the relative paths, vendor sources, and licences. No runtime CDN, analytics, or automatic bank downloads.

## 📜 Licence and credits

EK-1 is licensed under [GPL-3.0-or-later](LICENSE), without warranty. This covers the original application, original demo definitions, and example MIDI to the extent of the project's rights. Independently created music does not become GPL-licensed merely because EK-1 exported it.

Third-party software retains its own licences. See [Third-party notices](THIRD-PARTY-NOTICES.txt), [Licences](licenses/), and [Vendor sources](vendor/sources/) for exact dependency versions, original notices, and source code. LAME is an unmodified, separately replaceable encoder; applicable third-party rights, including reverse engineering for debugging modifications, are preserved.

EK-1 is inspired by classic home keyboards and is not affiliated with Casio or Yamaha.

Made by Nix McRetro and contributors.

### Touch Audio Recovery

On touch devices, use ENABLE AUDIO when shown. If Safari interrupts sound after switching apps or locking the screen, return to EK-1 and tap ENABLE AUDIO again. Intentional Pause still uses RESUME. Use the device's output volume and check audio routing if silence persists.
