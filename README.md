# Cineris Studio

The studio's website. Plain HTML, CSS and JavaScript: no build step, no libraries, nothing to install.

- `index.html`, `style.css`, `js/studio.js`: the studio, and Pool Noir (how the story starts, a shot you can play, the gift, the rooms, the people, After Hours)
- `dewdrift/index.html`, `dewdrift.css`, `js/dewdrift.js`: DewDrift's own page
- `shot/index.html`, `shot.css`, `js/shot.js`: the page a shot sent from Pool Noir opens where the game isn't installed. The shot is in the link, after the `#`; the game writes those bytes (`PoolGame/Game/SavedReel.swift`, `SentShot`), so change both together. Once the game is out, put its App Store page in `STORE` at the top of `js/shot.js`
- `.well-known/apple-app-site-association`, `vercel.json`: tell iPhones and Macs that `/shot` links belong to Pool Noir, so they open the game where it's installed
- `about/`, `support/`, `privacy/`, `pages.css`: the pages you read. Support and privacy describe what the games really do (iCloud, Game Center, purchases, what an opponent sees), so if a game changes any of that, change them too
- `js/physics.js`: Pool Noir's ball physics, carried over from the game. If the game's numbers change (`Physics/`, `Feel.swift`, `Media/venue_feel.json`, `Gear.swift`), change them here too
- `js/balls.js`: draws the balls from the game's own ball pictures
- `js/race.js`, `film/dewdrift-train.mp4`: a real race recorded from DewDrift, with the train window's sounds, used on both pages
- `film/pool-noir-line.mp4`: the gift's line, the game's own `Media/the_calling.mp4` cut before it fades out
- `film/pool-noir-trailer.mp4`, `img/trailer.webp`: the trailer, made smaller for the web from `Pool Noir Trailer - FINAL 16x9.mp4` (H.264, CRF 25, sound copied as it was; 110 MB down to 22 MB). It loads only when somebody presses play
- `js/sound.js`: every sound on the site. Nothing plays until somebody presses something

To look at it here: `python3 -m http.server 8931` in this folder, then http://127.0.0.1:8931/

The pictures of the rooms are the game itself, taken in the simulator with the HUD off (`-PoolStop`, `-PoolEye`, `-PoolNoHUD`).

Only the games' own fonts are used: Pool Noir's two are in `fonts/` with their licenses, DewDrift's is Apple's New York. The art and sounds belong to Cineris Studio.
