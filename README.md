# YouTube Frontpage Previewer

A **100% static** YouTube homepage clone that lets you paste a public or unlisted YouTube link and see that video dropped into a realistic, randomized front page.

No backend. No build step. No API keys. Just open the page and paste a link.

**Live demo:** <https://chickenman67.github.io/youtube-frontpage-previewer/>

![Preview of the homepage](assets/preview.jpg)

## What it does

- Recreates the YouTube desktop homepage: masthead, search, sidebar, topic chips, video grid, and a responsive mobile layout.
- Uses the modern **3-column** home feed by default, with a **3 / 4 / 5 columns per row** picker in the feed header.
- Has two feed views: the classic **grid** (filtered by topic chips) and **Sections**, where each category (Gaming, Music, Commentary, Tech, Science, Comedy, Sports, Food) gets its own shelf.
- Puts your pasted public/unlisted video into the grid at a **random position**.
- Fills the rest of the page with recent, real YouTube videos and their channel profile pictures.
- Shuffles the whole feed on load and on demand, so the page looks different every refresh.
- Puts your video inside topic feeds and live search results as well, replacing one result so the feed never grows an extra card.
- Adds a floating **Your video** button that scrolls back to your preview and flashes it whenever you lose track of it.
- Loads your video's real title, channel, thumbnail, and duration when possible.
- Searches **all of YouTube** for any topic you type (live, client-side), keeping your pasted video mixed into the results.
- Opens any card in a YouTube-style lightbox with the embedded player, up-next rail, and mock like/subscribe/share controls.
- Lets you dismiss the "Your preview" badge so your video looks like a normal part of the feed.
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
   - `videos.js`
   - `.nojekyll`
   - `assets/`
3. In the repository, go to **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Select the `main` branch and the `/ (root)` folder, then save.
6. Wait for the deployment and open `https://<your-username>.github.io/<repo-name>/`.

If the repository is named `<your-username>.github.io`, the site is served at `https://<your-username>.github.io/`.

No environment variables, server functions, or secrets are needed. `.nojekyll` keeps GitHub Pages from running Jekyll on the static files.

## Keep the catalog fresh

The homepage catalog lives in `videos.js` and is generated from public YouTube pages — no API key. To refresh it with the newest videos and channel avatars:

```bash
python tools/update_videos.py
```

That rebuilds every topic (Gaming, Music, Commentary, Tech, Science, Comedy, Sports, Food), downloads new channel avatars into `assets/avatars/`, and rewrites `videos.js`. Useful options:

```bash
python tools/update_videos.py --per-topic 8     # more videos per section
python tools/update_videos.py --topic gaming    # refresh one section, keep the rest
```

The script keeps a mix of the newest uploads and the most-watched recent videos, skips Shorts, live streams, and anything older than about a year. Re-run it whenever the feed starts to feel dated.

## Live topic search

Type any topic in the search box and press Enter. The page first shows local matches, then fetches real results from YouTube through public [Piped](https://github.com/TeamPiped/Piped) API mirrors (CORS-enabled, no key). Results appear under a "live results" banner, and each card opens the normal lightbox player.

If you've already pasted a preview video, it is mixed into the live results at a random spot, so you can see how it looks in a real search feed. Dismiss the "Your preview" badge to make it blend in completely. Every search reshuffles the results, so the same topic looks different each time.

Clicking a topic chip (Gaming, Music, Tech, …) loads that topic's live YouTube videos and tops them up with the curated local catalog, keeping your preview mixed in. The "Back to homepage" button restores the full shuffled homepage.

Piped mirrors are community-run, so they can be temporarily down. When that happens the page says so and keeps showing local matches; the empty state also links to the same search on YouTube. The curated catalog still works with no network access to Piped at all.

## How the metadata works

The site is fully client-side, so it uses a few browser-friendly sources:

1. **oEmbed** via [noembed.com](https://noembed.com/) for the title and channel name.
2. **YouTube IFrame Player API** as a fallback (and to read the video duration). A tiny hidden player is created off-screen, paused and muted, just to read `getVideoData()` / `getDuration()`.
3. **Piped** for the channel avatar and as a last metadata fallback.

The thumbnail itself comes straight from `i.ytimg.com`. Curated channel avatars are downloaded once by the update script and served locally.

Because there is no server or API key, this approach has limits:

- **Private videos are not supported.** YouTube will not serve them to an anonymous embed.
- **Unlisted videos work only if the owner allows embedding** (the YouTube default). If embedding is disabled, the card still appears, and the lightbox links out to YouTube.
- Metadata services can be slow, rate-limited, or unavailable. The card then falls back to "Your video" / "Your channel", and the thumbnail may still load.
- Catalog view counts and upload ages are whatever YouTube reported when `tools/update_videos.py` last ran, so they drift over time. Re-run the script to refresh them.
- Live topic search needs one of the public Piped mirrors to be online; the built-in catalog always works offline.
- To view a real unlisted video, anyone using the page needs the link, just like on YouTube.

## Customize it

- **Catalog:** `videos.js` holds `topics`, `channels` (avatar map), `featured` (sidebar subscriptions), and `videos`. Regenerate it with `tools/update_videos.py`, or hand-edit entries. Each video needs `id`, `title`, `author`, `views`, `age`, `duration`, and `category`.
- **Topics and sections:** edit `TOPICS` in `tools/update_videos.py` (search queries, keywords, labels) and re-run it. The chips and shelves are built from that data.
- **Starting layout:** the page remembers your columns-per-row and grid/sections choice in `localStorage`. Defaults are set in `app.js` (`ytp:cols`, `ytp:view`).
- **Branding:** replace `assets/youtube-logo.svg` if you want a different wordmark.
- **Theme:** the color tokens live at the top of `styles.css`; the grid column count is the `--cols` variable.

## Notes

This is an unofficial fan/demo project for previewing how a video would look on a YouTube-style homepage. It is not affiliated with, endorsed by, or connected to YouTube or Google. All videos and trademarks belong to their respective owners. Playback is provided by YouTube's embed player, which may set its own cookies and is subject to YouTube's terms and privacy policy.

The repo is static by design: there is no tracking, no database, and no server-side code.
