# YouTube Frontpage Previewer

A **100% static** YouTube homepage clone that lets you paste a public or unlisted YouTube link and see that video dropped into a realistic, randomized front page.

No backend. No build step. No API keys. Just open the page and paste a link.

**Live demo:** <https://chickenman67.github.io/youtube-frontpage-previewer/>

![Preview of the homepage](assets/preview.jpg)

## What it does

- Recreates the YouTube desktop homepage: masthead, search, sidebar, topic chips, video grid, and a responsive mobile layout.
- Puts your pasted public/unlisted video into the grid at a **random position**.
- Fills the rest of the page with a hand-picked set of real, popular YouTube videos.
- Shuffles the whole grid on load and on demand, so the page looks different every refresh.
- Loads your video's real title, channel, thumbnail, and duration when possible.
- Opens any card in a YouTube-style lightbox with the embedded player, up-next rail, and mock like/subscribe/share controls.
- Topic chips filter the grid; the search box filters the current homepage preview.
- Thumbnails fall back gracefully, and missing/failed metadata still leaves a usable card.

## Run it locally

Because the page fetches video metadata from the web, use a tiny local server instead of double-clicking `index.html`.

```bash
# from this folder
python -m http.server 8080
```

Then open <http://localhost:8080>.

Any static server works:

```bash
npx serve .
# or
php -S localhost:8080
```

## Deploy to GitHub Pages

1. Create a new repository on GitHub.
2. Upload these files (keep the `assets` folder, including `assets/avatars`):
   - `index.html`
   - `styles.css`
   - `app.js`
   - `.nojekyll`
   - `assets/`
3. In the repository, go to **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Select the `main` branch and the `/ (root)` folder, then save.
6. Wait for the deployment and open `https://<your-username>.github.io/<repo-name>/`.

If the repository is named `<your-username>.github.io`, the site is served at `https://<your-username>.github.io/`.

No environment variables, server functions, or secrets are needed. `.nojekyll` keeps GitHub Pages from running Jekyll on the static files.

## How the metadata works

The site is fully client-side, so it uses two browser-friendly sources:

1. **oEmbed** via [noembed.com](https://noembed.com/) for the title and channel name.
2. **YouTube IFrame Player API** as a fallback (and to read the video duration). A tiny hidden player is created off-screen, paused and muted, just to read `getVideoData()` / `getDuration()`.

The thumbnail itself comes straight from `i.ytimg.com`.

Because there is no server or API key, this approach has limits:

- **Private videos are not supported.** YouTube will not serve them to an anonymous embed.
- **Unlisted videos work only if the owner allows embedding** (the YouTube default). If embedding is disabled, the card still appears, and the lightbox links out to YouTube.
- Metadata services can be slow, rate-limited, or unavailable. The card then falls back to "Your video" / "Your channel", and the thumbnail may still load.
- View counts, ages, and some other details for the curated demo videos are representative demo values, not live statistics.
- To view a real unlisted video, anyone using the page needs the link, just like on YouTube.

## Customize it

- **Curated videos:** edit the `VIDEOS` array at the top of `app.js`. Each entry needs `id`, `title`, `author`, `views`, `age`, `duration`, and `category`.
- **Topic chips:** add or remove buttons in the `.chips` block in `index.html`, using one of the `category` values from `VIDEOS`.
- **Branding:** replace `assets/youtube-logo.svg` if you want a different wordmark.
- **Theme:** the color tokens live at the top of `styles.css`.

## Notes

This is an unofficial fan/demo project for previewing how a video would look on a YouTube-style homepage. It is not affiliated with, endorsed by, or connected to YouTube or Google. All videos and trademarks belong to their respective owners. Playback is provided by YouTube's embed player, which may set its own cookies and is subject to YouTube's terms and privacy policy.

The repo is static by design: there is no tracking, no database, and no server-side code.
