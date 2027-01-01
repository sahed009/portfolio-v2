# SahedOS v1.1 — Monsoon Quality of Life Update

A little room in Sylhet, Bangladesh. Click an object, tap Explore, or swipe between Lily, the desk and the arcade.

Try switching on the desk lamp while it rains. Then pet Lily three times and take a support shift at mittensNAS.

## Playing

- The window controls rain. The desk lamp changes the time of day. The bar above the monitor casts its own light.
- The monitor changes wallpaper. The laptop screen opens a simulated terminal. Try `help`, `whoami`, `sudo` or `ping mittens`. Tap the laptop keys to cycle through seven lighting presets.
- Open the red 8BitDo for my games and videos. The gray Fantech opens Packet Catch, Desk Pairs, Chess, Subnet Sprint and Tic-Tac-Toe.
- Tap the rook to play 30 chess studies. Choose a level, select a white piece and then its destination. Black replies automatically. Hint gives a clue, then a suggested move. Replaying a solved position does not add to your streak.
- Play Tic-Tac-Toe against the computer or share the board with a friend. On either board you can move with the arrow keys and select with Enter or Space.
- The camera opens Lily’s album. Use swipes, arrows or Previous and Next photo. The mug starts a focus timer, the cube starts a solve timer and the number pad opens subnet practice.
- The music note opens the player. Play starts music and enables sound. Rain and music have independent sliders. Mute pauses both. To restart music, press Play.
- H shows hints, E opens Explore, M toggles sound, F toggles full screen where supported and Esc closes a window.

The clock uses Sylhet time. Scores, discoveries, lighting, wallpaper and player preferences stay in this browser. Music starts silent on every visit. The terminal and mittensNAS use local, fictional data.

## Updating Lily’s album

Only upload display copies you want the public to see. Check screens, reflections and backgrounds first. Keep originals outside the repository. On a laptop with ImageMagick, this example rotates from the camera orientation, limits the long edge to 1600 pixels, removes metadata and prints the resulting dimensions.

```sh
magick "$HOME/Pictures/lily-window.jpg" -auto-orient -resize '1600x1600>' -strip -quality 88 sahedos/album/window.webp
magick identify -format '%w %h\n' sahedos/album/window.webp
```

Add one row to [photos.js](sahedos/album/photos.js) before the closing bracket. Separate rows with commas. Use the actual width and height in pixels so the layout stays steady while loading.

```js
['window.webp', 'Window duty', 'Lily watches the rain from the sill.', 1600, 1067]
```

To replace a photo, edit its row and replace the corresponding display copy. Delete the unused copy from the working branch if you no longer want it in the public checkout. Use lowercase names with letters, digits, underscores or hyphens and a `.webp`, `.jpg` or `.png` extension. The build includes only listed pictures. The counter and navigation follow the list automatically. The repair puzzle links to `shift.jpg` when present.

Run the checks below and review the album in the branch preview. This is a static album. Visitors cannot upload photos.

## Development and preview

Work on `codex/sahedos-v1.1`. Pushing this branch starts preview checks and a Vercel preview. Production at [sahedcodes.com](https://sahedcodes.com) follows `main`. Wait for Sahed’s explicit review and approval before merging or promoting a deployment. Leave `archive/original-portfolio` untouched.

From the repository root, preview the static site locally using [localhost](http://127.0.0.1:8080/).

```sh
python3 -m http.server 8080 --bind 127.0.0.1 --directory sahedos
```

Run `npm test` and `npm run build` from the root. Both use Node built-ins. The build checks the project and copies the approved static files to `dist/`. There is no SahedOS environment configuration. After `npm ci`, `npm run dev` starts Vite for SahedOS and `npm run dev:legacy` opens the earlier React project. Only the legacy contact form uses the optional public identifiers listed in `.env.example`.

The browser checks use Playwright outside the app. See [AGENTS.md](AGENTS.md) for tests and artwork notes.

## Music credits

Music by [Purrple Cat](https://purrplecat.com) from [Free Lofi Picks](https://www.freelofi.com/). Licensed under [Creative Commons Attribution 4.0 International (CC BY 4.0)](https://creativecommons.org/licenses/by/4.0/).

| Track | Artist | Original release | License |
| --- | --- | --- | --- |
| Wispy Whiskers | Purrple Cat | [Cat Nap](https://purrplecat.itch.io/cat-nap) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| Wonderment | Purrple Cat | [Signs of Life](https://purrplecat.itch.io/signs-of-life) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| Wonderland | Purrple Cat | [Ice Palace](https://purrplecat.itch.io/ice-palace) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |

For all three tracks the audio is unchanged. Embedded cover images were removed and credit tags updated.

Lily’s photographs are by Sahed. The room art and ambient effects were generated for this project. The pixel typeface, icons and chess studies are original to SahedOS.
