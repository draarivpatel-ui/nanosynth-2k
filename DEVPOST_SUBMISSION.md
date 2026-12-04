# NanoSynth-2K Devpost Submission

## Elevator pitch

NanoSynth-2K is a zero-dependency browser instrument where wave interference optics and physical sound synthesis share one deterministic state. It lets you see phasors interfere, hear delay lines and FM voices, and export digest-verified measurements without a build step or network calls.

## Links

- Live Demo: https://aariv.xyz/nanosynth-2k/
- Repository: https://github.com/draarivpatel-ui/nanosynth-2k

## 60-second judge demo script

1. **0 to 10 seconds:** Open the live demo and click the `Young double slit` preset. Drag a glowing source in the interference field, then move `Wavelength`, `Phase B`, and `Amplitude B`. Point to `Pointer intensity`, `Path difference (A - B)`, and `Fringe verdict` updating immediately.
2. **10 to 18 seconds:** Click `Quad array` and `Three slit`, change `Sources`, `Palette`, and `Field resolution`, then press `Play motion`. Reduced-motion users receive the stepwise motion alternative instead of continuous animation.
3. **18 to 30 seconds:** Click `Audio: OFF` once to enable sound, choose `Karplus-Strong` or `FM` under `Voice`, adjust `Frequency`, `Note`, `String damping` or the FM controls, and press `Pluck / Play`. The waveform preview, `Peak / RMS`, detected period lag, and estimated pitch connect the optics lesson to sound. Click `Download WAV` for the synthesized output.
4. **30 to 38 seconds:** Click `Copy state JSON` and `Copy standalone data URI`. Point to the canonical state hash and byte count, then open `shrink.html` and return to press `Verify byte budgets` for the tiny standalone build.
5. **38 to 50 seconds:** In the optics and spectrum analysis lab choose a `Profile preset` such as `Double slit` or `Three slit`, adjust `Profile span`, and click `Recompute lab`. Click a comparator row or its `View` button to draw the far-field profile and harmonic spectrum; use `Apply` to send that preset and voice back to the bench.
6. **50 to 60 seconds:** Click `Export JSON`, `Copy share link`, `Verify digest`, `Tamper demo`, and `Run lab self-tests`. The digest line proves one SHA-256 is shared across exports, the bookmark restores state without enabling audio, tampering is detected, and the self-test list is generated in page.

## Inspiration

Interference fringes and a plucked string are both built from coherent sums of delayed signals. We wanted one small instrument that makes that connection physical: drag a wave source, watch constructive and destructive bands move, then hear a mathematically related delay-line voice. The byte-budget standalone build adds a second constraint puzzle inspired by tiny demo scenes.

## What it does

The workbench renders a two-dimensional interference field from up to four coherent sources with draggable positions, phase and amplitude controls, palettes, resolution settings, presets, and motion. The synth side offers a damped Karplus-Strong string and a two-operator FM voice with frequency, note, level, duration, sample-rate, seed, ratio, and index controls. It previews and downloads 16-bit mono WAV audio. A deterministic state panel serializes the whole bench, and the analysis lab computes far-field profiles, fringe visibility and spacing, autocorrelation pitch, FFT spectra, comparator metrics, SHA-256 audit briefs, share bookmarks, tamper detection, and in-page tests.

## How we built it

The project is plain HTML, CSS, and JavaScript. `src/nanosynth.js` is the shared core for optics, synthesis, canonical serialization, WAV encoding, data URIs, and deterministic randomness. `src/optics-dsp-lab.js` adds radix-2 FFT, pitch tracking, profile measurement, strict bookmark coding, SHA-256, and export generation. `app.js` wires the canvas renderer, audio graph, state panel, standalone verifier, and lab interface. `shrink.html` is a hand-compacted standalone version, and `tools/generate_data_uri.js` deterministically regenerates `DATA_URI.txt`.

## Challenges

The first challenge was numerical discipline: every state had to serialize canonically, so key ordering, rounding, clamping, non-finite values, and huge finite numbers all needed explicit behavior. The second was trust. A visible digest is meaningless unless JSON, CSV, Markdown, verification, and tamper logic all use the same canonical payload. The third was interaction safety: audio had to remain off until a user gesture, keyboard controls could not hijack form input, and the bookmark restore path could never enable sound.

## Accomplishments

- A coherent wave-optics field with four presets, draggable sources, keyboard control, motion, and measurable fringe statistics.
- Karplus-Strong and FM synthesis with deterministic seeds, waveform preview, pitch estimation, and WAV download.
- Canonical state JSON with stable bytes and a stable FNV-1a state hash.
- A standalone `shrink.html` under its byte budget plus a reproducible `DATA_URI.txt`.
- An optics and spectrum lab with comparator rows, SVG profile and spectrum charts, FFT metrics, digest-stamped exports, strict `#ns=` bookmarks, tamper detection, and in-page self-tests.
- Broad offline `node:test` coverage for math, hardening, DOM contracts, static integrity, byte budgets, and regression behavior.

## What we learned

Small educational tools become much more powerful when state is deterministic. Once serialization is canonical, visualizations, exports, bookmarks, tests, and digests can all agree. We also learned that constraint-driven design clarifies scope: the tiny standalone build forced every feature to justify its bytes, while the modular workbench gave the same ideas room to become measurable.

## What's next

Next steps are additional interference geometries, more physical voices, impedance or damping visualizations, export of comparator charts as standalone SVG, and guided experiments that connect path difference to pitch perception. We also want richer accessibility descriptions for chart regions while keeping the zero-dependency offline constraint.

## Assistance disclosure

Artificial intelligence pair-programming support helped draft and revise implementation text under human direction. The author retained final control and reviewed the resulting code, tests, and documentation before submission.

## Local verification

The exact local test command verified in the repository workflow is:

```sh
node --test
```

To regenerate the standalone data URI after editing `shrink.html`, run:

```sh
node tools/generate_data_uri.js
```
