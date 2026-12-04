# NanoSynth-2K

A 2D wave interference optics bench and a Karplus-Strong / FM synthesizer that
share one deterministic state. Plain HTML, CSS, and JavaScript, zero
dependencies, no build step, no network calls.

Live workbench: <https://aariv.xyz/nanosynth-2k/>
Repository: <https://github.com/draarivpatel-ui/nanosynth-2k>
Devpost submission: [DEVPOST_SUBMISSION.md](DEVPOST_SUBMISSION.md)

Audio is muted on load. No `AudioContext` is created until the user clicks the
audio toggle. There is no autoplay of any kind.

## Why this exists

Interference fringes and a plucked string are the same equation seen from two
sides: coherent sums of delayed copies of a signal. NanoSynth-2K puts both in
one instrument so you can drag a wave source, watch the phasor sum change, and
hear a delay line sing at the frequency implied by the picture. Everything is
computed locally and serialized to one canonical JSON object, so a given bench
state always produces identical bytes, an identical hash, and an identical
waveform.

## Quick start

```bash
git clone https://github.com/draarivpatel-ui/nanosynth-2k.git
cd nanosynth-2k
node --test
```

Open `index.html` directly in a modern browser, or serve the folder:

```bash
python3 -m http.server 8000
# then visit http://localhost:8000/
```

To regenerate the copyable data URI from `shrink.html`:

```bash
node tools/generate_data_uri.js
```

## Layout

| File | Purpose |
| --- | --- |
| `index.html` | Full modular workbench markup and styles |
| `app.js` | Workbench controller, rendering, audio, and state UI |
| `src/nanosynth.js` | Shared math core, usable in Node and the browser |
| `src/optics-dsp-lab.js` | Optics fringe and harmonic spectrum lab: far-field profiles, radix-2 FFT, pitch tracking, SHA-256 audited exports, and the `#ns=` share codec |
| `test/` | 422 `node --test` unit tests, including hostile-input hardening coverage |
| `shrink.html` | Standalone sandbox, under 2,950 bytes |
| `DATA_URI.txt` | Copyable `data:text/html,...` URI on its last line, under 3,072 bytes |
| `tools/generate_data_uri.js` | Regenerates `DATA_URI.txt` deterministically |
| `docs/og-preview.png` | 1200 x 630 social preview card named by the Open Graph and Twitter tags |
| `tools/og-preview.mjs` | Regenerates `docs/og-preview.png` with headless Chrome; the same card markup gives the same bytes |

## The two halves

### 2D wave interference optics

Each source emits a sinusoid with amplitude falling as one over the square root
of distance. The renderer sums every source as a complex phasor and maps the
squared magnitude to color, which gives stable, time independent intensity
fringes. The math core also exposes instantaneous superposition for the motion
view, path difference, constructive and destructive fringe tests, and the grating
fringe spacing `lambda * L / d`, where `d` is the adjacent source spacing in the
sweep direction. Presets cover a double slit, an antiphase pair, a quad array,
and a three slit grating.

### Karplus-Strong and FM synthesis

The string voice fills a delay line of length `sampleRate / frequency` with
seeded white noise, then repeatedly averages adjacent samples with a damping
factor. Autocorrelation of the result peaks at the expected period. The FM
voice is a two operator sine pair with an exponential envelope, a carrier to
modulator ratio, and a modulation index. Both voices can be previewed, played,
and exported as a 16 bit mono WAV file.

## Deterministic state

`createState` clamps and normalizes every field. `serializeState` sorts all
object keys and rounds all numbers to six decimals, so object insertion order
and floating point noise cannot change the bytes. `stateHash` is an FNV-1a of
those canonical bytes. `cloneState` and `deserializeState` round trip cleanly.
The workbench text box accepts canonical JSON and the state panel shows the
hash and byte count.

## Optics and spectrum analysis lab

`src/optics-dsp-lab.js` adds a deterministic measurement lab on top of the
shared core. A four preset by two voice comparator computes the exact
phasor far-field intensity profile, the fringe visibility, the Young
spacing prediction and measurement, an autocorrelation pitch estimate,
a radix-2 FFT log-magnitude spectrum with centroid and top peaks, and
the 16 bit WAV byte count. The page draws the profile and both spectra
as inline SVG with keyboard focusable probes.

Every export is stamped with one pure-JS FIPS 180-4 SHA-256 digest cached
per canonical state key, so the on-page fingerprint, the JSON export, the
CSV provenance line and the Markdown footer always agree, and the page
can verify or demonstrate tampering on demand. A strict `#ns=` bookmark
codec round trips preset, voice, frequency, damping or FM index, and
wavelength in a base64url hash; it is fail-closed on hostile input and
never touches audio state. The card runs a self-test suite in-page and
hides itself cleanly when the module file is absent.

## Byte budget

`shrink.html` is a complete interactive sandbox in a single file. It keeps
both synthesis voices, the two source interference field, a draggable source,
sliders, and the muted-by-default audio gate. `DATA_URI.txt` percent encodes
only the characters that would otherwise break a data URI, so the copyable URI
stays well under the 3,072 byte cap. The test suite enforces both budgets with
`Buffer.byteLength` and verifies that the URI decodes back to the file exactly.

## Audio rule

The audio flag starts at zero in the standalone file and at `false` in the
workbench. The only path that constructs or resumes an `AudioContext` is the
explicit user click handler. Tests assert the gate order, the absence of
autoplay in the standalone file, and the `Audio: OFF` start label.

## License

MIT. See `LICENSE`.
