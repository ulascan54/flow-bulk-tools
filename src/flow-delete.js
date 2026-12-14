/*!
 * flow-bulk-tools · flow-delete.js
 * Bulk-move every video in a Google Flow project to Trash (⋮ → Move to trash).
 * Videos go to the project's Trash and can be restored from there.
 * Asks for confirmation before starting. Stop at any time:  window.__flowStop = true
 * MIT License · https://github.com/ulascan54/flow-bulk-tools
 */
(async () => {
  const cfg = Object.assign({
    keep: [],               // names to never delete, e.g. ['clip-01', 'clip-02']
    onlyDownloaded: false,  // true = delete only videos flow-download.js recorded as downloaded
  }, window.flowBulkConfig || {});

  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const waitFor = async (fn, timeout = 4000) => {
    const start = Date.now();
    while (Date.now() - start < timeout) {
      const v = fn();
      if (v) return v;
      await sleep(40);
    }
    return null;
  };

  const downloaded = new Set(JSON.parse(localStorage.getItem('flowDownloaded:' + location.pathname) || '[]'));
  const menuItems = () => [...document.querySelectorAll('.cdk-overlay-container [role="menuitem"]')];
  const itemByIcon = icon => menuItems().find(b => b.querySelector('mat-icon')?.textContent.trim() === icon);
  const closeMenus = () => document.querySelectorAll('.cdk-overlay-backdrop').forEach(b => b.click());
  const dialogBtn = () =>
    [...document.querySelectorAll('mat-dialog-container button, .mat-mdc-dialog-container button')]
      .find(b => /trash|delete|confirm|move|sil|çöp|onayla/i.test(b.textContent));

  const tileKey = t => t.getAttribute('aria-label') || t.querySelector('img.thumbnail')?.src || '';
  const shouldDelete = k => !cfg.keep.includes(k) && (!cfg.onlyDownloaded || downloaded.has(k));
  const videoTiles = () => [...document.querySelectorAll('flow-grid-tile-container')]
    .filter(t => t.querySelector('flow-video-tile'));

  const visible = videoTiles().filter(t => shouldDelete(tileKey(t))).length;
  if (!confirm(`${visible} videos visible (more may load while scrolling).\nAll of them will be moved to Trash. Continue?`)) {
    console.log('Cancelled.');
    return;
  }

  const scroller = document.querySelector('.page-container');
  const done = new Set();
  const failed = [];
  let moved = 0, idle = 0;
  let hasDialog = null; // learns on the first delete whether a confirm dialog appears
  window.__flowStop = false;
  const t0 = Date.now();

  scroller?.scrollTo(0, 0);
  await sleep(300);

  while (idle < 4 && !window.__flowStop) {
    const tile = videoTiles().find(t => { const k = tileKey(t); return !done.has(k) && shouldDelete(k); });
    if (!tile) {
      idle++;
      scroller?.scrollBy(0, scroller.clientHeight * 0.8);
      await sleep(600);
      continue;
    }
    idle = 0;
    const name = tileKey(tile);
    done.add(name);

    try {
      const moreBtn = tile.querySelector('flow-video-hotbar button[aria-haspopup="menu"]');
      if (!moreBtn) throw 'menu button not found';
      moreBtn.click();
      const del = await waitFor(() => itemByIcon('delete'));
      if (!del) throw 'Move to trash not found';
      del.click();

      if (hasDialog !== false) {
        const btn = await waitFor(dialogBtn, hasDialog ? 3000 : 800);
        if (btn) { btn.click(); hasDialog = true; } else if (hasDialog === null) hasDialog = false;
      }
      moved++;
      console.log(`🗑️ ${name} moved to trash (${moved})`);
    } catch (e) {
      console.warn(`❌ ${name}: ${e}`);
      failed.push(name);
      closeMenus();
    }
    await waitFor(() => !document.querySelector('.mat-mdc-menu-panel, mat-dialog-container'), 2000);
  }

  console.log(`Done in ${((Date.now() - t0) / 1000).toFixed(1)}s. Moved: ${moved}, failed: ${failed.length}`, failed);
})();
