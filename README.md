# 🎄 Naughty Elf OS

A pretend Christmas prank app for an iPad. A cheeky elf has "hacked" the tablet overnight… but it's all make-believe. Nothing on the device is changed, nothing is tracked and no permissions are asked for.

**Live app:** https://interestinginteger123.github.io/naughty-elf-os/

## What's inside

- 💻 **North Pole hacker terminal**: an animated "you've been hacked" boot screen, plus a live terminal of elf mischief
- 🧝 **Cheeky elf**: poke it for silly comments; it also pipes up on its own now and then
- 🔊 **Silly sound effects**: boings, giggles, raspberries and a sad trombone, all made in the browser. Tap 🔊 to mute
- 🗑️ **Runaway uninstall button**: it dodges your finger until it gets too tired to run
- 📋 **Naughty List Scanner**: ridiculous results (and you always still get presents)
- 🍪 **Biscuit Ransom**: the elf has hidden something and wants snacks
- 🎁 **Today's Prank**: a different on-screen prank every day, plus a harmless prank idea to play on the family
- 📚 **Homework Installer**: fake homework that never quite installs
- 🫧 **Floating Elf**: the elf pops out in a picture-in-picture window and floats over other apps, with an optional friendly nudge after 30 minutes or an hour
- 🎅 **Santa Override**: enter the secret code **1225** to send the elf to bed

## Floating Elf

Open **Floating Elf**, pick how long the elf stays, tap **Wake up the elf**, then **Make the elf float!** Swipe up to go home and the elf keeps bobbing about over whatever app is open. Drag it anywhere, push it off the edge of the screen to tuck it away, or tap ✕ on it to send it back.

- **Just keep me company**: the elf dances and chats on a loop.
- **Nudge me after 30 minutes / an hour**: when time's up the elf holds up a sign: *"That's an hour! Stretch, grab a snack, or carry on. You're the boss."* It's a reminder, not a lock.

How it works: iPadOS doesn't let any app draw over, or control, other apps. Video picture-in-picture is the one thing that floats, so the elf is a video. The nudge is part of the video itself, because the iPad pauses the app's code in the background. The videos stream from the web, so the floating elf needs Wi-Fi. Everything else works offline.

For real limits, use **Settings → Screen Time → App Limits** on the iPad.

The videos in `pip/` are rendered on a Mac by `tools/build-videos.sh` (Swift + AVFoundation, no ffmpeg needed). Edit the messages or sign text in `tools/make-elf-video.swift`, then run the script.

## Getting out

- **❓ Exit** at the top explains it's a prank and has a "Send the elf to bed" button
- Swipe up from the bottom of the screen to leave the app
- Santa Override (1225) turns all the jokes and sounds off until you let the elf back in
- To delete it: press and hold the **Elf OS** icon on the Home Screen, then tap **Remove App**

## Putting it on the iPad

1. Open **Safari** on the iPad (it has to be Safari).
2. Go to https://interestinginteger123.github.io/naughty-elf-os/
3. Tap the **Share** button (the square with an arrow pointing up).
4. Scroll down and tap **Add to Home Screen**, then tap **Add**.
5. Open **Elf OS** from the Home Screen. It runs full screen like a real app, and after the first visit it works without Wi-Fi.

Tip: set it up the night before so the elf "appears" in the morning. 🌙

## Hosting

The app is plain HTML, CSS and JavaScript with no build step, served by **GitHub Pages** from the root of the `main` branch.

To set Pages up again (for example on a fork):

1. On GitHub, open the repository and go to **Settings → Pages**.
2. Under **Build and deployment**, set **Source** to **Deploy from a branch**.
3. Choose branch **`main`** and folder **`/ (root)`**, then **Save**.
4. After a minute or two the site appears at `https://<your-username>.github.io/naughty-elf-os/`.

Or with the GitHub CLI:

```sh
gh api repos/<owner>/naughty-elf-os/pages -X POST -f "source[branch]=main" -f "source[path]=/"
```

It works on any static host (Netlify, Cloudflare Pages, or a folder on your own web server). The service worker needs **HTTPS** (or `localhost`).

### Running it locally

```sh
python3 -m http.server 8000
# then open http://localhost:8000
```

### Updating

The app always fetches the latest files when it has a connection and falls back to its offline copy when it doesn't, so a deployed change appears the next time the app opens. If you add a new file, also add it to `ASSETS` in `sw.js`.

## Files

| File | What it does |
|---|---|
| `index.html` | Page structure and all the panels |
| `styles.css` | Look and feel, animations, daily prank effects |
| `app.js` | Elf behaviour, sounds, pranks, Santa Override |
| `sw.js` | Service worker for offline use |
| `manifest.webmanifest` | Makes it installable as an app |
| `icons/` | App icons (`icon.svg` is the source; PNGs are rendered from it) |
| `pip/` | Floating elf videos (streamed, not cached offline) |
| `tools/` | Elf artwork and the script that renders the floating elf videos |

To re-render the icons after editing `icons/icon.svg`:

```sh
cd icons
rsvg-convert -w 192 -h 192 icon.svg -o icon-192.png
rsvg-convert -w 512 -h 512 icon.svg -o icon-512.png
rsvg-convert -w 180 -h 180 icon.svg -o apple-touch-icon.png
rsvg-convert -w 32 -h 32 icon.svg -o favicon-32.png
rsvg-convert -w 512 -h 512 icon-maskable.svg -o icon-maskable-512.png
```

## Privacy

No analytics, no cookies, no network calls beyond loading the app itself (and the elf videos), and no permissions. A Content Security Policy stops the page from loading anything from anywhere else. The only things saved on the device are the mute setting and whether the elf is asleep.
