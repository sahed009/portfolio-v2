# SahedOS · After Hours

A rainy night at my desk in Sylhet, Bangladesh. Click an object, tap Explore, or swipe between Lily, the desk and the arcade.

Try the lamp first. Then pet Lily three times and take a support shift at mittensNAS.

## Playing

- The monitor changes wallpaper. The laptop is a simulated terminal. Try `help`, `whoami`, `sudo` or `ping mittens`.
- Open the red controller for my games and videos. The gray controller opens Packet Catch, Desk Pairs, Mate in One and Subnet Sprint.
- The camera opens Lily’s album. The mug starts a focus timer, the cube starts a solve timer and the number pad opens subnet practice.
- H shows hints, E opens Explore, M mutes or enables effects, F toggles full screen where supported and Esc closes a window.
- The clock uses Sylhet time. The lamp changes the artwork independently. Scores, discoveries and wallpaper preferences stay in this browser.

## Development

Run `cd sahedos` from the repository root. Run `python3 -m http.server 8080 --bind 127.0.0.1`, then visit http://127.0.0.1:8080/. No install or build step is required. Stop with Ctrl+C.

Run `npm test` and `npm run build` from the repository root. The static output is in dist/. The default dev server starts with `npm run dev` after `npm ci`. The earlier React portfolio is preserved in src/ and public/ with its original index.html. Use `npm run dev:legacy` to open that version. See AGENTS.md for the artwork, interaction and testing notes.

Lily’s photographs are by Sahed. The room art and ambient effects were generated for this project. The pixel typeface and icons are original. No live home-server connection or tracking service is used.
