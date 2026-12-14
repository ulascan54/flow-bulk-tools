<p align="center">
  <img src="assets/logo.svg" width="128" alt="flow-bulk-tools logo – bulk download Google Flow videos">
</p>

<h1 align="center">flow-bulk-tools</h1>

<p align="center">
  <b>Bulk download all videos from Google Flow in 1080p — and bulk delete them — in one click.</b><br>
  A free, open-source browser console script for <b>Google Flow</b> (Google Labs' AI filmmaking tool powered by <b>Veo</b>).<br>
  No extension, no install, no login sharing.
</p>

<p align="center">
  <a href="https://github.com/ulascan54/flow-bulk-tools/stargazers"><img src="https://img.shields.io/github/stars/ulascan54/flow-bulk-tools?style=flat&color=8a3ffc" alt="GitHub stars"></a>
  <a href="https://github.com/ulascan54/flow-bulk-tools/releases/latest"><img src="https://img.shields.io/github/v/release/ulascan54/flow-bulk-tools?color=4f7cff" alt="Latest release"></a>
  <a href="LICENSE"><img src="https://img.shields.io/github/license/ulascan54/flow-bulk-tools?color=6a5cff" alt="MIT license"></a>
  <img src="https://img.shields.io/badge/works%20in-Chrome%20%7C%20Edge%20%7C%20Brave-4f7cff" alt="Works in Chrome, Edge, Brave">
  <img src="https://img.shields.io/badge/dependencies-0-success" alt="Zero dependencies">
</p>

<p align="center">
  <a href="#-quick-start">Quick start</a> ·
  <a href="https://github.com/ulascan54/flow-bulk-tools/releases/latest">Download ZIP</a> ·
  <a href="#-faq">FAQ</a> ·
  <a href="#-türkçe">Türkçe</a>
</p>

---

## 😩 The problem

Google Flow has no **"Download all"** button. To export a project you have to open **⋮ → Download → 1080p** on every single clip and wait for the upscale — dozens or hundreds of times. Cleaning up a project means **⋮ → Move to trash**, one video at a time.

## ✨ The fix

| | Script | What it does |
|---|---|---|
| ⬇️ | [`flow-download.js`](src/flow-download.js) | **Bulk download every video** in a Flow project in **1080p** (or 720p / 270p). Waits until each download really starts, **retries failed ones automatically**, and **remembers what it already downloaded** — run it again and it only grabs the missing clips. |
| 🗑️ | [`flow-delete.js`](src/flow-delete.js) | **Bulk delete / move all videos to Trash** as fast as the UI allows. Asks for confirmation first. Can keep a list of clips, or delete only clips that were already downloaded. |

- ✅ Works with **any number of videos** (auto-scrolls the virtualized grid)
- ✅ **1080p upscaled** downloads, not the low-res preview
- ✅ **Zero dependencies**, ~150 lines each, easy to read before running
- ✅ Runs **locally in your own browser tab** — nothing is sent anywhere
- ✅ Safe delete: videos go to Flow's **Trash** and can be restored

## 🚀 Quick start

1. Open your project on **[Google Flow](https://labs.google/flow)**.
2. Open DevTools → **Console** (`F12`, or `Cmd + Option + J` on macOS).
3. First time only: Chrome blocks pasting — type `allow pasting` and press Enter.
4. Paste one line and press Enter:

**Download all videos (1080p):**
```js
fetch('https://cdn.jsdelivr.net/gh/ulascan54/flow-bulk-tools@main/src/flow-download.js').then(r => r.text()).then(eval);
```

**Move all videos to Trash:**
```js
fetch('https://cdn.jsdelivr.net/gh/ulascan54/flow-bulk-tools@main/src/flow-delete.js').then(r => r.text()).then(eval);
```

> **Blocked by Content Security Policy?** Open [`src/flow-download.js`](src/flow-download.js) or [`src/flow-delete.js`](src/flow-delete.js), click **Copy raw file**, and paste it into the console instead. Or grab the **[ZIP from the latest release](https://github.com/ulascan54/flow-bulk-tools/releases/latest)**.

## ⚙️ Options

Set `window.flowBulkConfig` **before** running a script:

```js
// download in 720p, up to 5 attempts per clip
window.flowBulkConfig = { quality: '720p', maxTries: 5 };

// delete everything except two clips, and only clips already downloaded
window.flowBulkConfig = { keep: ['clip-01', 'clip-02'], onlyDownloaded: true };
```

| Option | Script | Default | Meaning |
|---|---|---|---|
| `quality` | download | `'1080p'` | Quality item in the Download submenu: `'1080p'`, `'720p'`, `'270p'`. |
| `waitDownloadMs` | download | `120000` | Max wait for the 1080p upscale + download to start before retrying. |
| `maxTries` | download | `3` | Attempts per video. |
| `gapMs` | download | `1500` | Pause between videos. |
| `keep` | delete | `[]` | Video names that must never be deleted. |
| `onlyDownloaded` | delete | `false` | Only delete videos `flow-download.js` recorded as downloaded in this project. |

**Stop a running script:** `window.__flowStop = true`

**Forget the download history of this project:**
```js
localStorage.removeItem('flowDownloaded:' + location.pathname)
```

## 💡 Tips

- Chrome may ask *"This site wants to download multiple files"* — click **Allow**.
- **Running in the background:** Chrome throttles hidden tabs, so minimizing the window or switching desktops can pause the script. On macOS, quit Chrome (`Cmd + Q`) and relaunch it with:
  ```bash
  open -a "Google Chrome" --args --disable-background-timer-throttling --disable-renderer-backgrounding --disable-backgrounding-occluded-windows
  ```
  Keep the Mac awake during long runs with `caffeinate -di`.
- The download script detects that a download *started*; it can't see whether Chrome finished writing the file. Check your Downloads folder after a big batch and simply run it again for anything missing.

## ❓ FAQ

<details>
<summary><b>How do I download all videos from Google Flow at once?</b></summary>

Open the project, open the browser console and run `flow-download.js` (see <a href="#-quick-start">Quick start</a>). It clicks Download → 1080p on every clip for you, one after another, and retries any that fail.
</details>

<details>
<summary><b>Does it download the 1080p upscaled version?</b></summary>

Yes. By default it picks <b>1080p</b> in Flow's Download menu, which triggers Flow's own upscale. Use <code>quality: '720p'</code> or <code>'270p'</code> for faster, smaller files.
</details>

<details>
<summary><b>Some videos didn't download. What now?</b></summary>

Just run the script again. It remembers which clips were already downloaded in this project and only retries the rest. Failed clips are also listed at the end of each run.
</details>

<details>
<summary><b>How do I delete all videos in a Flow project?</b></summary>

Run <code>flow-delete.js</code>. It moves every video to the project's Trash after you confirm. Use <code>keep</code> to protect specific clips or <code>onlyDownloaded: true</code> to only remove clips you've already saved.
</details>

<details>
<summary><b>Is it safe? Does it access my Google account?</b></summary>

The scripts only click buttons on the page you already have open, exactly as you would. They don't read cookies, call private APIs or send data anywhere. Each file is short — read it before you run it.
</details>

<details>
<summary><b>It stopped working after a Flow update.</b></summary>

Flow's UI may have changed. Please <a href="https://github.com/ulascan54/flow-bulk-tools/issues">open an issue</a> with the console output and it'll be fixed.
</details>

<details>
<summary><b>Does it work with Veo 3 / images / other browsers?</b></summary>

It works for any <b>video</b> in a Flow project, whichever Veo model generated it. Images are skipped. Tested approach targets Chromium browsers (Chrome, Edge, Brave, Arc).
</details>

## 🛠️ How it works

Flow is an Angular Material app. The scripts find video tiles (`flow-grid-tile-container` containing `flow-video-tile`), open each tile's ⋮ menu and choose menu items by icon (`download`, `delete`) or label (`1080p`). To confirm a download really started, `flow-download.js` listens for the file request Flow fires (anchor clicks / `window.open`) on the page.

## 🤝 Contributing

Issues and pull requests are welcome — especially selector fixes after Flow UI updates.

## ⭐ Support

If this saved you an afternoon of clicking, **[give it a star](https://github.com/ulascan54/flow-bulk-tools/stargazers)** — it helps other Flow creators find it.

## ⚠️ Disclaimer

Not affiliated with, endorsed by or sponsored by Google. "Google Flow" and "Veo" are trademarks of Google LLC. Use on your own projects and at your own risk. "Move to trash" is reversible from the project's Trash; these scripts never delete permanently.

## 📄 License

[MIT](LICENSE)

---

## 🇹🇷 Türkçe

**Google Flow'daki tüm videoları tek seferde 1080p indir, toplu sil.** Eklenti ya da kurulum gerekmez, tarayıcı konsolunda çalışır.

**Kullanım:** Flow proje sayfasını aç → `F12` → **Console**. İlk seferde `allow pasting` yazıp Enter'a bas. Sonra:

**Tüm videoları indir (1080p):**
```js
fetch('https://cdn.jsdelivr.net/gh/ulascan54/flow-bulk-tools@main/src/flow-download.js').then(r => r.text()).then(eval);
```

**Tüm videoları çöpe taşı:**
```js
fetch('https://cdn.jsdelivr.net/gh/ulascan54/flow-bulk-tools@main/src/flow-delete.js').then(r => r.text()).then(eval);
```

Sayfa bunu engellerse dosyayı açıp içeriğini konsola yapıştır, ya da [son sürümden](https://github.com/ulascan54/flow-bulk-tools/releases/latest) ZIP'i indir.

- İndirme script'i her videonun indirmesi gerçekten başlayana kadar bekler, başlamazsa 3 kez tekrar dener. İndirdiklerini hatırlar, tekrar çalıştırınca sadece inmeyenleri indirir.
- Silme script'i başlamadan onay ister. Videolar kalıcı silinmez, projenin **Trash** bölümüne gider.
- Durdurmak için: `window.__flowStop = true`
- Ayarlar için yukarıdaki **Options** tablosuna bak.

Faydalı olduysa ⭐ vermeyi unutma!
