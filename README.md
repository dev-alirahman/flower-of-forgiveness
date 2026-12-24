# I am sorry — a cinematic 3D typographic flower

A peony-rose drawn entirely with apologies in 117 languages, each in its native script.
About 23,000 sentences gather out of the dark. They form a tiny closed bud, which rises on a growing stem and opens layer by layer into a full bloom above a glossy black mirror. The whole sequence takes about 30 seconds.

There is no flower mesh anywhere. Every petal, sepal, leaf, the stem and the spiral centre are sentence quads. The parametric surfaces in `src/utils/petalCoordinates.js` only tell sentences where to stand and are never rendered. Remove the text and nothing remains.

## Run

```bash
npm start              # installs, then starts Vite and opens the browser
npm run dev            # dev server only
npm run build:single   # one self-contained HTML file in dist-single/
```

The collapsible control panel includes animation pause/resume, replay, speed (0.5×–2×), glow, auto-rotation and fullscreen. After the 30-second sequence you can drag to orbit and scroll to zoom. Pausing also freezes the sway, particles and automatic rotation.

Press **Play music** for an original 60-second instrumental generated with Sound: gentle piano and warm ambient textures, looping at 25% volume by default. Music has independent playback, volume and mute controls and starts only after a user gesture. The WAV is bundled locally in `src/assets/gentle-apology.wav`, including in the single-file build.

Keyboard shortcuts (when not focused on a control): **Space** pauses/resumes the flower, **R** replays, **M** plays/pauses music, **H** shows/hides controls, **F** toggles fullscreen where supported. The panel scrolls on small screens.
Dev-only URL helpers: `?seek=18&pause` freezes a moment, and `&view=radius,azimuth,elevation,targetY` sets the camera.

## Publish with GitHub Pages

The workflow in `.github/workflows/deploy.yml` builds and publishes the website on pushes to `main`. In the repository's **Settings → Pages**, select **GitHub Actions** as the publishing source. Asset paths are relative so the website works under a repository URL.

The repository and published website are public. Local dependencies, build output, and audio continuation data are excluded from Git.

Based on the typographic flower from [Argupta99/creative-code-reels](https://github.com/Argupta99/creative-code-reels/tree/main/love-words-flower), adapted with apologies, original Sound music, and interactive controls.

## Structure

```
src/
  App.jsx                         fonts -> atlas -> flower guides -> <Experience>
  components/
    Experience.jsx                scene, lights, fog, post-processing, master timeline
    TypographyFlower.jsx          all sentences: one instanced geometry, 2 draw calls
    ReflectiveFloor.jsx           real planar reflection (drei MeshReflectorMaterial) + contact shadows
    ParticleSystem.jsx            fine floating light motes
    CameraController.jsx          scripted cinematography, then OrbitControls
  animations/growthTimeline.js    the 30 s GSAP timeline (flower + camera in one)
  shaders/wordShaders.js          flight, assembly, unfolding, bending, growth, sway, lighting
  utils/
    languageData.json             117 verified translations
    petalCoordinates.js           invisible guides: stem, leaves, sepals, 72 phyllotaxis petals, spiral centre
    typographyPlacement.js        lays sentences end-to-end along guide lines, packs GPU attributes
    textAtlas.js / fonts.js       shaped multilingual glyph atlas from subsetted Noto fonts
tools/build_fonts.py              re-subsets fonts after editing languageData.json
```

### Timeline
| s | What happens |
|---|---|
| 0–5 | A tiny closed bud of sentences appears on a short stem |
| 5–10 | The bud grows and rises, sepals and leaves form, the camera follows |
| 10–16 | Outer petals unfold one at a time |
| 16–23 | Inner petals assemble and bloom, and the spiral centre closes in |
| 23–27 | Full bloom settles and starts a gentle sway |
| 27–30 | The camera pulls back to reveal the flower and its reflection, then hands over to free orbit |

### Why not troika-three-text for the sentences
troika doesn't apply full OpenType shaping to Indic and Southeast Asian scripts, so Hindi, Bengali, Tamil, Telugu, Khmer, Burmese and others would render incorrectly. Each sentence is shaped once by the browser into a texture atlas. It is then drawn as a real 3D quad, bent onto its guide surface, which keeps every script correct and the whole flower to two draw calls.

## Tuning
- Petal count, shape and opening: the `NP` loop in `petalCoordinates.js` (`phi` / `bend` are bud→bloom angles)
- Density: `buildFlower(..., { density })` in `App.jsx` (phones use 0.6 automatically)
- Timing and camera: `growthTimeline.js`
- Mirror: `ReflectiveFloor.jsx` (`mixStrength`, `blur`, `mixBlur`)
