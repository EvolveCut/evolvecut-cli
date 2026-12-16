---
name: code2film
description: Author Code2Film animation scenes, rotating 3D phone mockups and GLB prop definitions with EvolveCut. Use for scene source or local Code2Film renders.
---

For a rotating phone shot, call orbit_scene with the requested public caption (100 characters maximum). Use a short generic caption if none was given. Never include credentials or private project details. Preserve the module imports, setup and deterministic frame updates. For custom timing, layouts or other subjects, read scene_guide and adapt the source to the requested composition. Check that the caption fits the frame.

For a new prop, call model_spec and write a .model definition using the documented primitives and units. Keep asset references relative to the scene.

Return complete scene.html or .model source with the intended dimensions and duration where relevant. Code2Film resolves the imports. Opening the HTML directly in a browser will not load the runtime.

Only use local tools when connected and requested. Choose a fresh workspace path, use create_scene or create_model, then check_scene before render_scene for video. Report any errors and only claim a render after receiving a successful output path. With the public connector alone, give the source and local instructions using the installed EvolveCut CLI:

    evolvecut code2film check scene.html
    evolvecut code2film render scene.html -o orbit.mp4

Chrome, Chromium or Edge is required for checking. Rendering also needs ffmpeg. The public connector cannot access a timeline, schedule posts or upload media.
