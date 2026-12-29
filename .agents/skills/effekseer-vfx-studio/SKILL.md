---
name: effekseer-vfx-studio
description: Design, integrate, debug and optimize Effekseer particle effects for games, especially HTML5, WebGL and Three.js projects. Use for VFX, card powers, explosions, shields, teleportation, freezing, UI feedback and mobile performance.
---
# Effekseer VFX Studio

## Workflow
1. Inspect the repository, rendering stack, dependencies, existing assets and gameplay events. Preserve existing rules and visual identity.
2. Consult official Effekseer documentation and examples for the installed runtime version. Verify API signatures and licenses; do not invent APIs or effect binaries.
3. Define each effect's trigger, anchor, palette, duration, scale, layering and cleanup. Read references/ludo-tatico.md for suggested Ludo effects.
4. Use existing compatible effect assets or import licensed assets. If the Effekseer editor is available, author and export effects with it; otherwise provide an editor recipe and clearly identify missing assets. Never claim a placeholder is a native Effekseer effect.
5. For web games, integrate the compatible Effekseer Web runtime, including its WASM and asset dependencies. Verify paths, MIME types, CORS and deployment under the repository base path. Reuse the existing renderer where supported; otherwise use a transparent overlay with coordinate mapping. Check WebGL state restoration and device pixel ratio.
6. Implement a centralized VFX manager for loading, playing, stopping, updating and disposing effects. Map confirmed game events to visual effects; never let VFX change authoritative gameplay or block turns. Avoid duplicate effects on network replay.
7. Respect reduced motion, mute settings where relevant, mobile performance and visibility changes. Limit simultaneous effects and use a graceful fallback if the runtime or assets fail.
8. Test loading, resize, orientation, effect placement, repeated triggers, cleanup and mobile browser behavior. Run existing tests and report actual results, missing assets and unverified behavior.

## Output
Provide changed files, effect mapping, asset sources and licenses, integration instructions, test results and remaining work. Do not deploy or overwrite unrelated assets without authorization.

## Official resources
- https://effekseer.github.io/
- https://github.com/effekseer/Effekseer
