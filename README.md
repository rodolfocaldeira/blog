# rodolfocaldeira.com/blog

My personal blog, where I share all things web related.
Live at [rodolfocaldeira.com/blog](https://rodolfocaldeira.com/blog/).

Built with [Jekyll](http://jekyllrb.com/) and published by GitHub Pages
(`baseurl: /blog`, so internal links need `{{ site.baseurl }}`).

## What's in it

- **Design (2026-12):** Homestead titles, Georgia text, the teal of rodolfocaldeira.com, a white "paper" on the pixel-texture background, and the Doom fire behind it (`js/doom-fire.js`, copied from the main site; it ignites under the cursor and when you hover the logo, and keeps burning on resize). Layout idea from retro.simplebits.com: a year-grouped list on the home page.
- **Dark mode and fire switch**, round buttons in the top-right corner of every page (`js/controls.js`, markup in `_includes/header.html`). Dark mode follows the system until you click; the choice is saved in `localStorage` (`blog:theme`, `blog:fire`) and applies on every page, including the landing page at rodolfocaldeira.com (same origin, same keys). A tiny inline script in the head applies it before first paint, so there is no flash. Turning the fire off hides the canvas and stops the animation loop. Dark colours are CSS variables under `html[data-theme="dark"]` in `css/main.css`; code blocks are inverted with a CSS filter.
- **Shotgun mode** (`js/shotgun.js`, `css/shotgun.css`): the crosshair button, top right, puts a pixel shotgun at the bottom of the window. It aims at the cursor and a click (cooldown 380 ms) fires 9 pellets that punch crisp pixel holes in the paper (`.container`) and knock debris into the fire; holes let the fire show through, and the hit spot ignites it. The holes are a CSS mask built from a tiny canvas (one pixel per 6 px cell, scaled up with `image-rendering: pixelated`), so the real page is untouched. Esc stops; "Repair page" or a reload restores everything. Synthesised sound (toggle in the HUD, saved as `blog:gunsound`). While it is on, clicks never follow links and R/P/S/F and the arrow keys are ignored. Same files are copied to the landing page.
- **Custom 404** (`404.html`, `js/uzi.js`, `css/uzi.css`, front matter `uzi: true`): "404 · Page not found · Get to the choppa!" with two pixel Uzis near the middle of the window (or a shotgun). The page loads with the Uzis out (the text mentions them); the crosshair button, top right, cycles Uzis, shotgun, off (keys 1 and 2 pick a weapon, Esc is off) that aim at the cursor; hold the mouse (or Space) and they fire in turns, each bullet punching a small hole in the paper (same CSS-mask trick as the shotgun). Esc puts them down, "Repair page" restores. The page skips `shotgun.js` and its button. GitHub Pages serves `404.html` for any missing path under `/blog/`.
- **Link previews** (Open Graph and Twitter Card tags in `_includes/header.html`): sharing a page on WhatsApp, Facebook, iMessage, Slack, LinkedIn or X shows the title, a description and the image `assets/img/og-image.png` (1200x630). A post's description is its `excerpt` front matter. Chats cache previews: to refresh one use Facebook's Sharing Debugger (developers.facebook.com/tools/debug); WhatsApp follows it, and a URL with `?v=2` also forces a fresh preview. Instagram does not show link previews for posts.
- **Older / newer links** at the end of every post, and the **Left / Right arrow keys** move between posts (`js/keynav.js`).
- **Throw down:** a rock-paper-scissors game at the end of every post (keys **R**, **P**, **S**), using the hands from my Throw Down game (`_includes/throw.html`, `js/play.js`, `css/play.css`).
- **Punchable face** on the About page (key **F**, hold it to punch fast; synthesised sounds with an on/off button; every punch comes from a random direction: left, right, above, below or a diagonal, with jitter): original pixel art in the Doom status-bar style.
- **Shared counts** ("N throws so far, by everyone") come from a tiny Cloudflare Worker, see below. Without it the games still work and the tally stays in the browser.

## Layout of the repo

| Path | What |
|---|---|
| `_layouts/`, `_includes/` | page templates; `throw.html` is the game |
| `index.html`, `about/` | home list and About page (About has `play: true` to load the games) |
| `css/main.css`, `css/play.css`, `css/syntax.css` | styles (syntax = Rouge code colours) |
| `js/doom-fire.js`, `js/controls.js`, `js/keynav.js`, `js/play.js`, `js/shotgun.js` | fire, dark/fire switches, arrow keys, games, shotgun mode |
| `fonts/homestead/` | the Homestead web fonts |
| `assets/img/` | textures and the About photo |
| `_worker/` | the counter Worker (not published by Jekyll: folders starting with `_` are skipped) |
| `_config.yml` | `play_api` is the Worker URL; empty means counts stay in the browser |

## Test it locally (Docker via OrbStack)

Jekyll isn't installed on this Mac, so I run it in a container. OrbStack provides Docker.

1. Start OrbStack (`open -a OrbStack`) and wait until `docker info` works.
2. From the repo root:

   ```bash
   docker run -d --name blog-preview -p 4000:4000 -v "$PWD":/srv/jekyll jekyll/jekyll:4 \
     jekyll serve --host 0.0.0.0 --baseurl /blog --destination /tmp/_site
   ```

3. Open <http://localhost:4000/blog/>. Edits to posts, layouts, CSS and JS rebuild on save; refresh the browser.
4. After changing `_config.yml`, restart: `docker restart blog-preview`.
5. Look at the logs: `docker logs blog-preview`. Stop and remove: `docker rm -f blog-preview`.

Things to check by hand: the home list, a post (older / newer links, **Left** and **Right** keys, a throw with **R**, **P** or **S**), the About page (**F** punches the face), a phone-width window, the dark mode and fire switches (reload and move between pages to check they persist; clear with `localStorage.clear()` in the console), and the page with "reduce motion" on. The first run pulls the image (a few hundred MB).

`localhost:4000` is allowed by the Worker, so shared counts work from the local preview too. Test throws and punches are real and add to the counts; delete them with the commands below if you care.

## The counter Worker (`_worker/`)

Deployed 2026-12-07 on my Cloudflare account as `blog-play-counter`, with a Workers KV namespace `COUNTS`. URL: `https://blog-play-counter.caldeira-rodolfo.workers.dev` (set as `play_api` in `_config.yml`).

- `GET /?k=<key>` returns `{"count": n}`; `POST /?k=<key>` adds one (`&n=<1..50>` adds a batch; the face sends punches in batches). Keys are `throw/<post path>` and `face`.
- POSTs are accepted only from `https://rodolfocaldeira.com` and `http://localhost:4000`; keys are limited to `[a-z0-9/_.-]`, 100 characters.
- KV is not atomic, so two throws at the same instant can count as one. Fine for a game.
- Redeploy after editing `_worker/index.js`: `cd _worker && npx wrangler deploy` (log in once with `npx wrangler login`).
- See counts: `npx wrangler kv key list --binding COUNTS --remote`. Reset one: `npx wrangler kv key delete --binding COUNTS --remote "c:throw/2012/08/19/hello-world"`.
- The KV namespace id in `wrangler.toml` is not a secret; no API tokens are stored in this repo.

## License

Feel free to use the design of the website, everything is licensed under
the [MIT License](http://en.wikipedia.org/wiki/MIT_License). However
all the content is copyrighted. The Homestead fonts keep their own licence.
