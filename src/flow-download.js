/*!
 * flow-bulk-tools · flow-download.js
 * Bulk-download every video in a Google Flow project (⋮ → Download → quality).
 * - Waits until the browser actually starts each download, retries if it doesn't.
 * - Remembers what it downloaded (per project) and skips those on the next run.
 * Stop at any time:  window.__flowStop = true
 * MIT License · https://github.com/ulascan54/flow-bulk-tools
 */
(async () => {
  const cfg = Object.assign({
    quality: '1080p',          // '1080p' | '720p' | '270p'
    waitDownloadMs: 120000,    // max wait for upscale + download start
    maxTries: 3,               // attempts per video
    gapMs: 1500,               // pause between videos
  }, window.flowBulkConfig || {});

  // Per-project memory. Reset with: localStorage.removeItem('flowDownloaded:' + location.pathname)
  const LS_KEY = 'flowDownloaded:' + location.pathname;
  const saved = new Set(JSON.parse(localStorage.getItem(LS_KEY) || '[]'));
  const markDone = n => { saved.add(n); localStorage.setItem(LS_KEY, JSON.stringify([...saved])); };

  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const waitFor = async (fn, timeout = 8000, step = 150) => {
    const start = Date.now();
    while (Date.now() - start < timeout) {
      if (window.__flowStop) return null;
      const v = fn();
      if (v) return v;
      await sleep(step);
    }
    return null;
  };

  // --- Hook: detect that a download really started ---
  if (!window.__flowDlHooked) {
    window.__flowDlHooked = true;
    window.__flowDlEvents = [];
    const rec = (el, href, name) => {
      if (el?.closest?.('[role="menuitem"]')) return; // ignore our own menu clicks
      window.__flowDlEvents.push({ t: Date.now(), href: String(href || ''), name: name || '' });
    };
    const isDl = a => a.download || /^blob:|^data:/.test(a.href || '');
    const oClick = HTMLAnchorElement.prototype.click;
    HTMLAnchorElement.prototype.click = function () { if (isDl(this)) rec(this, this.href, this.download); return oClick.apply(this, arguments); };
    const oDispatch = EventTarget.prototype.dispatchEvent;
    EventTarget.prototype.dispatchEvent = function (e) {
      if (this instanceof HTMLAnchorElement && e?.type === 'click' && isDl(this)) rec(this, this.href, this.download);
      return oDispatch.apply(this, arguments);
    };
    const oOpen = window.open;
    window.open = function (u) { rec(null, u, ''); return oOpen.apply(this, arguments); };
    document.addEventListener('click', e => { const a = e.target.closest?.('a'); if (a && isDl(a)) rec(a, a.href, a.download); }, true);
  }
  const events = () => window.__flowDlEvents;

  const menuItems = () => [...document.querySelectorAll('.cdk-overlay-container [role="menuitem"]')];
  const itemByIcon = icon => menuItems().find(b => b.querySelector('mat-icon')?.textContent.trim() === icon);
  const itemByLabel = txt => menuItems().find(b => b.querySelector('.label')?.textContent.trim() === txt);
  const closeMenus = async () => {
    document.querySelectorAll('.cdk-overlay-backdrop').forEach(b => b.click());
    await waitFor(() => !document.querySelector('.mat-mdc-menu-panel'), 3000);
    await sleep(300);
  };
  const tileKey = t => t.getAttribute('aria-label') || t.querySelector('img.thumbnail')?.src || '';

  const tryDownload = async (tile, name) => {
    const before = events().length;
    const moreBtn = tile.querySelector('flow-video-hotbar button[aria-haspopup="menu"]');
    if (!moreBtn) throw 'menu button not found';
    moreBtn.click();
    const dl = await waitFor(() => itemByIcon('download'));
    if (!dl) throw 'Download item not found';
    dl.dispatchEvent(new MouseEvent('mouseenter', { bubbles: true }));
    dl.click();
    const q = await waitFor(() => itemByLabel(cfg.quality));
    if (!q) throw cfg.quality + ' not found';
    if (q.disabled || q.getAttribute('aria-disabled') === 'true') throw cfg.quality + ' disabled';
    q.click();
    await sleep(300);
    await closeMenus();
    const ok = await waitFor(
      () => events().slice(before).find(e => !e.name || e.name.startsWith(name)),
      cfg.waitDownloadMs, 500);
    if (!ok) throw 'download did not start (timeout)';
  };

  const scroller = document.querySelector('.page-container');
  const seen = new Set();
  const ok = [], skipped = [], failed = [];
  let idle = 0;
  window.__flowStop = false;

  console.log(`📋 Already downloaded in this project: ${saved.size} (will be skipped)`);
  scroller?.scrollTo(0, 0);
  await sleep(1000);

  while (idle < 4 && !window.__flowStop) {
    const tile = [...document.querySelectorAll('flow-grid-tile-container')]
      .find(t => t.querySelector('flow-video-tile') && !seen.has(tileKey(t)));
    if (!tile) {
      idle++;
      scroller?.scrollBy(0, scroller.clientHeight * 0.8);
      await sleep(1200);
      continue;
    }
    idle = 0;
    const name = tileKey(tile);
    seen.add(name);

    if (saved.has(name)) { skipped.push(name); console.log(`⏭️ ${name} already downloaded, skipped`); continue; }

    tile.scrollIntoView({ block: 'center' });
    await sleep(500);

    let success = false;
    for (let i = 1; i <= cfg.maxTries && !window.__flowStop; i++) {
      try {
        await tryDownload(tile, name);
        success = true;
        break;
      } catch (e) {
        console.warn(`⚠️ ${name}: ${e} (try ${i}/${cfg.maxTries})`);
        await closeMenus();
        await sleep(3000);
      }
    }
    if (success) { markDone(name); ok.push(name); console.log(`✅ ${name} → ${cfg.quality} downloaded`); }
    else { failed.push(name); console.warn(`❌ ${name} failed`); }
    await sleep(cfg.gapMs);
  }

  console.log(`Done. Downloaded: ${ok.length}, skipped: ${skipped.length}, failed: ${failed.length}`, failed);
})();
