# Style Lab (deprecated)

Five art directions that were compared before the paper diorama was chosen:
cozy stylized, cinematic realism, constructivism, risograph, paper diorama.

These files are a snapshot of the multi-style system at the time the choice was made.
They are excluded from the build, type check and lint (`tsconfig.json`, `eslint.config.mjs`).

To bring a direction back, restore these files under `src/` (same relative paths),
add `style` back to `src/lib/scene-store.ts` (see `scene-store.ts` here),
re-mount `<StyleSync />` in `src/app/layout.tsx`, and re-add `/style-lab`.
The live site now authors the diorama look directly (no runtime material swapping).
