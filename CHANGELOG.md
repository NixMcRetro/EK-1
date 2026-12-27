# Changelog

All notable EK-1 changes follow Semantic Versioning (`MAJOR.MINOR.PATCH`).

## [1.8.1] - Studio Tab Title

- Match the other studio instruments in browser tabs, including offline.

## [1.8.0] - Flexible Studio Loops

- Play only the active steps of a shortened SU-1 beat.
- Preserve inactive steps and mark generated Bird Jam hits so SU-1 can shuffle them again.

## [1.7.0] - Shared Studio Tempo

- Set the tempo before or during backing playback and keep it when you stop or return to SU-1.
- Start a project at the keyboard and carry the tempo through SB-1 and SU-1.
- Keep standalone playback and imported MIDI tempo maps independent of the project.

## [1.6.2] - Release Documentation

- Use final version numbers throughout the offline package and release workflow.

## [1.6.1] - Studio Layout and Credits

- Align the instructions and navigation across the studio.
- Match the footer links, correct the Nix McRetro credit and use consistent control names.
- Recognise earlier automatic sound names when loading reviewed recordings.

## [1.6.0] - Bird Jam and sound names

- Show the pad name on the keyboard display when playing Bird Keys.
- Align the studio buttons and move Play Beat and Bird Keys beside Play Along.
- Generate a fresh kit and beat with optional expiry for new jams.

## [1.5.0] - Studio playback and keyboard layout

- Narrowed the speaker grilles and rearranged controls to keep the keys within reach.
- Balanced the hosted bird kit and separated backing volume from live playing.
- Expanded First Flock to 12 sounds and added project deletion and optional expiry.

## [1.4.0] - Simpler keyboard controls

- Start MIDI or Song Builder playback without scrolling to the keys or moving focus.
- Use Quick Start for three short tips that follow the pads and backing available in the hosted studio.
- Open the mixer, structure, notes and export tools individually in Song Builder.

## [1.3.0] - Play along

- Start and stop a StepUp beat with Play beat and Stop beat in the hosted studio.
- Show when a pattern needs editing before it can play as a bird backing.
- Start main and backing volume at 100% and recall saved levels from a studio project.

## [1.2.0] - Studio controls

- Add instrument switches and a Projects dialog to the hosted keyboard nameplate.
- Put the keys above secondary controls on phones in the studio.
- Use a fixed dark page and place Enable Audio alongside the display.

## [1.0.3] - Computer Keyboard Layout

- Restore the original two-row C4-B5 layout with Z as middle C and Q as C5; retain octave shifts and full 49-key touch/mouse access.
- Move octave shortcuts to [ and ]; keep the on-screen controls and release held computer notes when changing octave.
- Increase shortcut letter legibility at the key tips and update the guide and mapping regression tests.

## [1.0.2] - Audio recovery, tempo and layout

- Add an explicit Enable Audio gesture for touch devices and blocked or interrupted contexts.
- Retry audio activation on touch release without changing note pitch, scheduling, or SoundFont processing.
- Exercise the real Classic, FM, and SoundFont engines in mobile WebKit and Chromium.
- Integrate the appearance selector into the instrument nameplate.
- Add adjustable demo and imported MIDI tempo, preserving relative tempo changes and original MIDI bytes.
- Retain filename, score time, channels, loop and effective BPM on the LCD during playback and pause.
- Move SoundFont and MIDI loading and playback onto the instrument, compact recording and expose recording export.
- Correct the demo melody state label; collapse secondary sound, MIDI, song and help utilities by default.
- Preserve Song Builder's separate tempo and the existing audio engines.
- The published v1.0.1 package remains unchanged until an independently verified release is approved.

## [1.0.1] - SoundFont and accompaniment balance

- Raise SoundFont engine trim to unity, with the existing shared peak ceiling and 50% master default unchanged.
- Rebalance sampled demo channel levels and chord velocities; strengthen Classic chords and bass.
- Add independent backing volume (80% default) for demos and auto accompaniment.
- Repeat the selected demo by default on its original bar grid, with no inserted restart gap and an opt-out in Sound options.
- Reduce the FM engine trim from 75% to 40% for a more balanced lead against accompaniment.
- Use sampled rhythm, bass and chords with a loaded bank, retaining built-in drums for banks without percussion.

## [1.0.0] - First stable release

- First stable offline release of Electronic Keyboard (Model EK-1), consolidating the keyboard, SoundFont library, MIDI player, Song Builder, and appearance preferences.
- Increase startup volume to 50%, retaining all existing engine trims, headroom, compression, and the maximum digital peak ceiling.
- Reorganise the README and quick-start documentation for new users.
- Package the verified offline ZIP and SHA-256 checksum for GitHub Releases.

## [0.9.10] - Remembered layout and dark mode

- All five disclosure panels start expanded, with independently remembered open/closed states where local browser storage is available.
- Compact Appearance selector with System, Light and Dark modes; the instrument faceplate and key colours remain unchanged.
- No audio, file, project or volume data is persisted. Storage failure falls back to session-only preferences.

## [0.9.9] - MIDI repeat and SoundFont prominence

- Imported MIDI repeats by default, with an optional loop checkbox; song notes and controllers reset between passes.
- PLAY MIDI returns to the keyboard by default, with an opt-out. Song Builder shares the same navigation helper.
- Move Sound Library / SoundFonts directly below the instrument, before the other utility sections.
- Place MIDI Songs before Song Builder.

## [0.9.8] - MIDI voice override and layout consistency

- Optional live MIDI voice override for all melodic channels or one selected channel; original MIDI remains the default.
- Consistent left-aligned utility sections, control sizing, typography and spacing; mixer, note editor, project/audio and sound options remain collapsed by default.
- Keep primary playback and generation controls visible in Song Builder; preserve the existing instrument faceplate and licence links.

## [0.9.7] - Demo audio headroom

- Increase linear headroom before the emergency digital peak limiter; preserve the 25% startup volume and 0.35 maximum sample ceiling.
- Rebalance demo lead and accompaniment, soften percussion attacks, and use a 2048-frame SoundFont buffer to reduce underrun risk.
- Replace individual note-light timers with a shared audio-clock scheduler.
- Dry sampled exports use downward-only linear gain rather than per-sample saturation.

## [0.9.6] - Middle C mapping and playback controls

- Two-row F3-E5 computer keyboard mapping, with A3/B3/C4 on C/V/B and octave shifting.
- Optional demo lead follows the selected voice (default on); original backing stays intact.
- Shared audio-clock pause/resume for all playback types; light and completion timers follow the audio clock.

## [0.9.5] - Keyboard labels and play-along usability

- Start with all expandable panels collapsed; printed labels for all 49 keys.
- Comma/period and octave buttons shift computer keyboard shortcuts without transposing MIDI or on-screen keys.
- MIDI channel colours, split highlights for overlapping channels, and channel legend.
- Replace middle-dot separators with hyphens.

## [0.9.4] - Compact instrument polish

- Bounded undo/redo history and compact song structure navigation, with section duplication.
- Collapsible chord and melody editor; no extra faceplate controls.
- Optional session-local instrument favourites, room reverb and chorus in Sound options.
- Effects are off by default, pass through the existing protected output stage and can be included in WAV/MP3 exports.

## [0.9.3] - Output level protection and Song Builder navigation

- Lower 25% startup volume, visible percentage, conservative engine trims, shared compressor and bounded output stage.
- Sampled and Classic audio exports use conservative peak protection without upward normalisation.
- Separate chord-and-melody regeneration without replacing the rest of the project.
- Optional automatic return to the keyboard on playback (enabled by default).

## [0.9.2] - Musical refinement

- Natural and Expressive feels with deterministic timing and velocity variation, style-specific swing, recurring motifs, chord inversions, bass transitions and phrase fills.
- Style-specific General MIDI instrument and mixer defaults for new arrangements.
- Original feel preserves playback of existing projects; no new dependency or SoundFont.
- Identical arrangement generation for playback, MIDI, WAV and MP3 export.

## [0.9.1] - SoundFont demos and playback reliability

- All five original demos use the loaded SoundFont, with separate GM melody, chord, bass and percussion channels.
- Preserve live voice selection, melody-off play-along, demo switching and classic fallback.
- STOP silences held sampled notes; sampled melody muting releases the lead channel immediately.
- Display the active demo sound engine and add regression coverage.

## [0.9.0] - Offline release

- Refined note holds, rests and melody variation; unsaved-arrangement protection.
- Cancellable audio export and clearer mobile octave navigation.
- Verified FluidR3 GM reference bank playback, MIDI stop, stereo MP3/WAV export and project round trip.
- External FluidR3 GM download recommendation with creator attribution; no bundled sound banks.
- Full third-party licence inventory, separate unmodified MP3 encoder and corresponding source.
- Updated offline documentation; removed obsolete server-based setup instructions.
- Original application licensed under GPL-3.0-or-later, with visible licence and source links.

## [0.8.0] - Project and audio

- Editable `.ek1` projects, labelled song sections, per-part volume and pan.
- Quarter, eighth and sixteenth-note grids with rests and holds.
- Faster-than-real-time stereo PCM WAV rendering using the actual loaded SoundFont or classic synthesis.
- Local stereo MP3 export via pinned lamejs 1.2.1, with upstream source and licence.

## [0.7.0] - Composition

- Four-part song builder, six styles, four chord patterns and editable 4/8/16-bar songs.
- Per-part mute, instrument selection, chord and melody editing, MIDI format-1 export.
- Retains the direct-file SoundFont bridge and ordered MIDI playback fix.

## [0.6.1] - Playback fix

- Ordered MIDI note-off/on queue and per-note sampled voice tracking.
- Channel volume, expression and pan playback; classic audio node cleanup.

## [0.6.0] - Unreleased

### Changed
- One grouped VOICE selector for Classic, FM and loaded SoundFont instruments.
- FM shaping controls integrated into the faceplate and visible only when needed.
- SoundFonts remain loaded when the player chooses another engine; MIDI playback continues to use the bank.
- Recordings retain their engine and bank metadata, with an explicit approximation warning if a sampled recording's original bank is unavailable.
- Updated browser regression coverage and downloads.

## [0.5.0] - Verified baseline

### Added
- Native six-operator FM engine with eight original voices and independent envelopes.
- Brightness, attack and release controls with reset and selectable FM mode.
- In-memory FM recording playback with voice settings; standard approximate MIDI program numbers on export.
- Offline audio render checks across browser engines, plus updated downloads.

### Limitations
- No DX7 patch compatibility or emulation yet.
- Imported MIDI and accompaniment use the established engines; FM mode targets live keyboard and recorded performances.

## [0.4.0] - Verified baseline

### Added
- Optional user-supplied SF2/SF3 instrument banks through a locally bundled SpessaSynth AudioWorklet.
- Voice selection, sampled live keyboard and imported MIDI playback with a separate play-along channel.
- SoundFont bank and program numbers in MIDI recording export.
- Generated synthetic SF2 fixture and real worklet browser test.

### Limitations
- No default or redistributed SoundFont included; requires a locally built and served application or HTTPS deployment.
- Built-in demos, rhythm and accompaniment retain the original synthesizer. The MIDI scheduler still does not implement all controllers.
- No automatic publishing to McRetro.

## [0.3.0] - Verified baseline

### Added
- Local Standard MIDI File format 0 and 1 import with multichannel playback, tempo changes, sustain and program approximations.
- MIDI recording export and byte-identical copies of imported MIDI files.
- Bounded parser and playback scheduler; codec and browser regression tests.

### Changed
- Computer keyboard shortcuts remain playable after using transport buttons.
- Compact MIDI utility controls below the keyboard, without changing the instrument design.

### Limitations
- MIDI playback uses twelve original synthesized sounds, not a full General MIDI SoundFont.
- Export saves performed notes only. Song editing, hardware MIDI and full controller support are deferred.

## [0.2.0] - Verified baseline

### Changed
- Replaced the card-based web application layout with one physical keyboard-inspired faceplate.
- Added simulated speaker grilles, printed tone/rhythm charts, a recessed LCD and period-style labelled controls.
- Improved mobile keyboard navigation with octave scroll buttons and a playable middle-octave starting position.
- Added automatic screenshot artifacts for desktop and mobile visual review.
- Updated version and cross-browser regression coverage.

### Unchanged
- Twelve tones, six rhythms, five original sixteen-bar demo songs and in-memory recording.
- Standalone source repository, with no automatic McRetro website publication.

## [0.1.0] - Initial baseline

### Added
- Independent electronic keyboard application with 49 playable keys.
- Twelve instrument tones and six built-in drum rhythms.
- Five original sixteen-bar demo arrangements with melody-off play-along.
- Automatic chord accompaniment, tempo and volume controls.
- In-memory note recording and playback.
- Cross-browser automated tests.

### Notes
- EK-1 is now developed independently in its own repository.
