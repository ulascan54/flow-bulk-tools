<p align="center">
  <img src="assets/logo.svg" width="128" alt="flow-bulk-tools logo">
</p>

<h1 align="center">flow-bulk-tools</h1>

<p align="center">
  Bulk-download and bulk-delete videos in a <b>Google Flow</b> project, right from the browser console.<br>
  No install, no extension, no account access — two plain JavaScript files.
</p>

<p align="center">
  <a href="https://github.com/ulascan54/flow-bulk-tools/releases/latest">Download ZIP</a> ·
  <a href="#quick-start">Quick start</a> ·
  <a href="#türkçe">Türkçe</a>
</p>

---

## What's inside

| File | What it does |
|---|---|
| [`src/flow-download.js`](src/flow-download.js) | Clicks **⋮ → Download → 1080p** on every video in the project. Waits until each download actually starts, retries up to 3× if it doesn't, and remembers what it already downloaded so a second run only fetches the missing ones. |
| [`src/flow-delete.js`](src/flow-delete.js) | Clicks **⋮ → Move to trash** on every video, as fast as the UI allows. Asks for confirmation first. Videos go to the project's **Trash** and can be restored. |

Both scripts scroll the project grid by themselves, so they work for any number of videos.

## Quick start

1. Open your Flow project page.
2. Open DevTools → **Console** (`F12`, or `Cmd + Option + J` on macOS).
3. Chrome blocks pasting the first time — type `allow pasting` and press Enter.
4. Use one of the options below.

### Option A — run straight from GitHub

```js
fetch('https://cdn.jsdelivr.net/gh/ulascan54/flow-bulk-tools@main/src/flow-download.js').then(r => r.text()).then(eval);
```

```js
fetch('https://cdn.jsdelivr.net/gh/ulascan54/flow-bulk-tools@main/src/flow-delete.js').then(r => r.text()).then(eval);
```

> If the page's security policy blocks this (you'll see a `Content Security Policy` error in the console), use Option B.

### Option B — copy & paste

Open [`src/flow-download.js`](src/flow-download.js) or [`src/flow-delete.js`](src/flow-delete.js), click **Copy raw file**, paste it into the console and press Enter.

### Option C — ZIP

Grab the ZIP from the [latest release](https://github.com/ulascan54/flow-bulk-tools/releases/latest) (or **Code → Download ZIP**), unzip, open a script in any text editor and paste it into the console.

## Options

Set `window.flowBulkConfig` **before** running a script:

```js
// flow-download.js
window.flowBulkConfig = { quality: '720p', maxTries: 5 };

// flow-delete.js
window.flowBulkConfig = { keep: ['clip-01', 'clip-02'], onlyDownloaded: true };
```

| Option | Script | Default | Meaning |
|---|---|---|---|
| `quality` | download | `'1080p'` | Label of the quality item in the Download submenu (`'1080p'`, `'720p'`, `'270p'`). |
| `waitDownloadMs` | download | `120000` | How long to wait for an upscale + download to start before retrying. |
| `maxTries` | download | `3` | Attempts per video. |
| `gapMs` | download | `1500` | Pause between videos. |
| `keep` | delete | `[]` | Video names that must never be deleted. |
| `onlyDownloaded` | delete | `false` | Only delete videos that `flow-download.js` recorded as downloaded in this project. |

**Stop a running script:** `window.__flowStop = true`

**Forget what was downloaded in this project:**
```js
localStorage.removeItem('flowDownloaded:' + location.pathname)
```

## Tips

- Chrome may ask *"This site wants to download multiple files"* — click **Allow**.
- Keep the tab running. Chrome throttles hidden tabs, so minimizing the window or switching to another desktop can stall the script. To avoid that on macOS, quit Chrome completely (`Cmd + Q`) and start it with:
  ```bash
  open -a "Google Chrome" --args --disable-background-timer-throttling --disable-renderer-backgrounding --disable-backgrounding-occluded-windows
  ```
  and keep the Mac awake with `caffeinate -di` while it runs.
- The download script detects that a download *started*; it cannot see whether Chrome finished writing the file. Check your Downloads folder after a big run.

## How it works

Flow is an Angular Material app. The scripts find video tiles (`flow-grid-tile-container` that contain a `flow-video-tile`), open the tile's ⋮ menu, and pick menu items by their icon (`download`, `delete`) or label (`1080p`). To confirm a download, `flow-download.js` briefly hooks anchor clicks and `window.open` on the page so it can see the file request Flow fires.

If Google changes Flow's UI, the selectors may need an update — please open an issue.

## Disclaimer

Not affiliated with or endorsed by Google. Use on your own projects and at your own risk. "Move to trash" is reversible from the project's Trash; permanent deletion is never performed by these scripts.

## License

[MIT](LICENSE)

---

## Türkçe

Google Flow projesindeki videoları tarayıcı konsolundan **toplu indirir** ve **toplu siler**. Kurulum ya da eklenti gerekmez.

**Kullanım:** Flow proje sayfasını aç → `F12` → **Console**. İlk seferde `allow pasting` yazıp Enter'a bas. Sonra:

- **İndirme:**
  ```js
  fetch('https://cdn.jsdelivr.net/gh/ulascan54/flow-bulk-tools@main/src/flow-download.js').then(r => r.text()).then(eval);
  ```
- **Silme (çöp kutusuna taşır):**
  ```js
  fetch('https://cdn.jsdelivr.net/gh/ulascan54/flow-bulk-tools@main/src/flow-delete.js').then(r => r.text()).then(eval);
  ```

Sayfa bunu engellerse dosyayı açıp içeriğini konsola yapıştır, ya da [son sürümden](https://github.com/ulascan54/flow-bulk-tools/releases/latest) ZIP'i indir.

- İndirme script'i her videonun indirmesi gerçekten başlayana kadar bekler, başlamazsa 3 kez tekrar dener. İndirdiklerini hatırlar, tekrar çalıştırınca sadece inmeyenleri indirir.
- Silme script'i başlamadan onay ister. Videolar kalıcı silinmez, projenin **Trash** bölümüne gider.
- Durdurmak için: `window.__flowStop = true`
- Ayarlar için yukarıdaki **Options** tablosuna bak.
