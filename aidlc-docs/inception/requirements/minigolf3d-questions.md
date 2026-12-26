# Mini Golf 3D: questions and decisions
No open questions remain. The owner answered the option question and delegated the rest.

## Owner answers (verbatim)
- Owner answer: "I want to add hills as obstacles. Can that be done with option B?"
- Owner answer: "I accept your recommendations"
- Owner answer (autonomy instruction, earlier message): "Be as autonomous as possible. Make decisions and let me know once it's ready for review"

## Decisions
Decided under owner delegation:
1. Approach B: keep the 2D physics core, vanilla Three.js render, reuse CopyCraft route, error boundary, WebGL2 probe, orbit/pinch math and procedural textures. No physics engine, no react-three-fiber.
2. Rollout: "Play in 3D" toggle on the setup page (localStorage). 2D stays default and fallback. Routes, catalog row, themeId, gameType and premium gate unchanged. Quest Map and Daily Challenge stay 2D.
3. Hills: dome, valley, ramp in a separate module. Slope acceleration per tick, speed cap, no resting on slopes, cup only on flat ground, deterministic. Hill-free holes byte-identical.
4. Content: 10 new 3D-only holes (3/4/3) in new course ids, same par totals (7/13/13), max strokes 8/7/6, maxTime 40/50/60. Data in a new file not exported to mobile.
5. Cameras: overhead aim camera plus chase camera with toggle, reduced-motion support, CopyCraft orbit/pinch, slingshot aim via ground-plane ray cast (12-unit min drag, 80-unit grab radius, same power formula).
6. Fixed-step wrapper (1/60 s, simulation clock) for both pages; sand flicker fix; i18n en/es/pt in the miniGolf namespace; 3D ball and cup meshes at physics radii.
7. Mobile untouched. Flutter follow-up doc (WebView embed on the owner's Mac). Flutter/Dart not installed; app tests did not run.
8. Server-side shot verification out of scope.
9. Score contract unchanged (startGame, completeGame fields, accuracy formula, timer rule, ScoreBreakdownModal).
