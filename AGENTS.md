# SahedOS · project guide

This project is Sahed’s point-and-click portfolio for sahedcodes.com. Keep the original Monsoon Teal room as the initial view. Use the lamp to switch to the matching sunny scene. Keep the large pixel shapes, teal, amber and mint colors, custom Bits font and restrained controls. The room itself is the navigation.

## Source

This is a static website with no package manager, build, account or external API required. Work in sahedos/ on the codex/sahedos-monsoon branch. The old React site is preserved under src/ and public/ with its original root index.html. Start that version only with npm run dev:legacy. The regular npm run build command tests and copies just sahedos/ to dist/. Use relative URLs so the room works under a repository path. Keep app.js before games.js. Their classic scripts share the helpers in app.js. The variables for the 14 interactive objects use coordinates measured from the top left of the 1672 by 941 images. Check both scenes and the extra click targets when moving any prop.

- Lily is Sahed’s male white and tabby cat. Keep his narrow face, patches, sleeping pose and outstretched paw. Petting him three times triggers the loose cable puzzle. mittensNAS is the name of the server.
- The 8BitDo Ultimate 2 Wuchang is red and gold on a matching red charging dock. It opens the game shelf. The gray Fantech has orange stick rings and its own dark dock. It opens the arcade. Both must stay docked in both images.
- The left laptop runs an entirely simulated terminal. Keep IP addresses fictional. Never add personal credentials, private server URLs, real LAN endpoints or raw camera files. Keep the photo album limited to the four display copies unless Sahed adds photos.
- Keep optional audio silent until the visitor enables it. The purr and rain are generated effects. Keep motion preferences, keyboard access, Explore and horizontal phone navigation working.
- Keep GitHub publication and DNS separate. Respect any existing repository, CNAME, domain verification and email records. The private preview does not change the public site.

## Checks

Run `npm test` and `npm run build` in the project root. To test locally serve sahedos/ on loopback with `python3 -m http.server 8080 --bind 127.0.0.1`. Test small portrait widths and a landscape desktop. Check the lamp, wallpaper selector, album, both controllers and three pets followed by server repair. Verify that closing an arcade window releases timers and controls.
