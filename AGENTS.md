# SahedOS · project guide

This project is Sahed’s point-and-click portfolio for sahedcodes.com. Keep the original Monsoon Teal room as the initial view. Use the lamp to switch to the matching sunny scene. Keep the large pixel shapes, teal, amber and mint colors, custom Bits font and restrained controls. The room itself is the navigation.

## Source

Work in `sahedos/` on `codex/sahedos-v1.1` for the Monsoon Quality of Life Update. The Vercel integration builds preview deployments from branch pushes. Production follows `main`. Do not merge, deploy to production or promote a preview without Sahed’s explicit approval. Preserve `archive/original-portfolio`. The legacy React source remains under `src/`, `public/` and the root `index.html`. Start it only with `npm run dev:legacy`.

SahedOS is a static site with no runtime package, account or external API requirement. The build runs the tests and copies allowlisted assets into `dist/`. Use relative URLs. Deferred classic scripts load in dependency order from `album/photos.js` through `app.js`, `music.js`, `puzzles.js` and `games.js`. The 16 interactive objects use coordinates measured from the top left of the 1672 by 941 images. Check both scenes, overlays and extra click targets when moving any prop.

- Lily is Sahed’s male white and tabby cat. Keep his narrow face, patches, sleeping pose and outstretched paw. Petting him three times triggers the loose cable puzzle. mittensNAS is the name of the server.
- The 8BitDo Ultimate 2 Wuchang is red and gold on a matching red charging dock. It opens the game shelf. The gray Fantech has orange stick rings and its own dark dock. It opens the arcade. Both must stay docked in both images.
- The left laptop runs an entirely simulated terminal. Keep IP addresses fictional. Never add personal credentials, private server URLs, real LAN endpoints or raw camera files. For additions, use the album manifest in `sahedos/album/photos.js` and the display copy instructions in README.md. Verify orientation, metadata and visible background details before publishing.
- Keep weather separate from day and night, the built-in keys separate from the terminal and the monitor bar separate from the wallpaper. Preserve the fixed 3×3 cube on both backgrounds.
- Keep optional audio silent until the visitor enables it. The purr and rain are generated effects. Require Play before requesting music. Preserve title, artist, source, license and edit disclosures for every track in the player and README. Keep motion preferences, keyboard access, Explore and horizontal phone navigation working.
- Keep GitHub publication and DNS separate. Respect any existing repository, CNAME, domain verification and email records. Treat the repository and preview as public. Never commit secrets. SahedOS needs no environment variables. Vite client variables in the legacy app are public.

## Checks

Run `npm test` and `npm run build` in the project root. To test locally serve sahedos/ on loopback with `python3 -m http.server 8080 --bind 127.0.0.1`. Test small portrait widths and a landscape desktop. Check the lamp, wallpaper selector, album, both controllers and three pets followed by server repair. Verify that closing an arcade window releases timers and controls.

Preview checks use Gitleaks with redacted output and GitHub Actions screenshots. To run the interaction suite after building, make Playwright 1.56.1 and its Chromium and Firefox binaries available in a separate test environment, then run `node scripts/browser-check.cjs`. It binds a local server to loopback and tests desktop browsers and two emulated Android touch sizes. Emulation cannot verify device-specific audio policies.

The original studies live in `scripts/chess-source.txt`. With `chess==1.11.2` in a separate Python environment, run `python3 scripts/verify-chess.py`. It checks every legal defence, includes alternative winning moves against the selected reply and compares the result with the shipped puzzle data. Use `--write` only to regenerate the data after editing the studies. No Python code ships to visitors.
