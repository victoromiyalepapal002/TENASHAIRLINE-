/* "Install app" pop-up and button. Browsers always ask the visitor to approve an install. */
(function () {
  const root = new URL("../", document.currentScript.src);
  if ("serviceWorker" in navigator && location.protocol !== "file:")
    navigator.serviceWorker.register(new URL("sw.js", root)).catch(() => {});

  const standalone = matchMedia("(display-mode: standalone)");
  if (standalone.matches || navigator.standalone) return; // already opened as an app

  const SNOOZE = 24 * 60 * 60 * 1000; // after "Not now", ask again in a day
  const KEY = "tenas-install";
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
  const write = v => { try { localStorage.setItem(KEY, JSON.stringify({ ...read(), ...v })); } catch {} };

  const ua = navigator.userAgent;
  const ios = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const android = /Android/.test(ua);
  const inApp = /Instagram|FBAN|FBAV|TikTok|musical_ly|BytedanceWebview|Snapchat|; wv\)/i.test(ua);
  let prompt = null;

  const dialog = document.createElement("dialog");
  dialog.className = "install";
  dialog.setAttribute("aria-labelledby", "install-title");
  dialog.innerHTML = `
    <div class="install-icon"><img src="${new URL("assets/img/icon-192.png", root)}" alt="" width="88" height="88"></div>
    <h2 id="install-title" tabindex="-1" autofocus>Get the Tena's Hairline app</h2>
    <p class="install-lead">Add the shop to your home screen and open it in one tap.</p>
    <ol class="install-steps" hidden></ol>
    <button type="button" class="btn gold install-go">Install app</button>
    <button type="button" class="install-later">Not now</button>`;
  const opener = document.createElement("button");
  opener.type = "button"; opener.className = "get"; opener.hidden = true;
  opener.setAttribute("aria-label", "Install app");
  opener.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11m-4.5-4.5L12 15l4.5-4.5M5 20h14"/></svg><span>Install app</span>`;
  document.body.append(dialog);
  document.querySelector(".bar").append(opener);

  const steps = dialog.querySelector("ol"), go = dialog.querySelector(".install-go");
  function fill() {
    // with a browser prompt one tap is enough; otherwise show the steps for this phone
    const list = prompt ? [] :
      inApp ? ["Open the menu (⋯ or ⋮) at the top of this screen", "Choose “Open in browser”", "Tap “Install app” there"] :
      ios ? ["Tap the Share button in your browser (it may be under ⋯)", "Choose “Add to Home Screen” (scroll or tap “View more” if needed)", "Tap “Add”"] :
      ["Open your browser menu (⋮)", "Choose “Install app” or “Add to Home screen”", "Confirm"];
    steps.replaceChildren(...list.map(t => Object.assign(document.createElement("li"), { textContent: t })));
    steps.hidden = !list.length;
    go.textContent = prompt ? "Install app" : "Got it";
  }
  const open = () => { fill(); if (!dialog.open) dialog.showModal(); };
  const later = () => { write({ later: Date.now() }); dialog.close(); };

  opener.onclick = open;
  dialog.querySelector(".install-later").onclick = later;
  dialog.addEventListener("cancel", () => write({ later: Date.now() }));   // Esc or Android back
  dialog.addEventListener("click", e => e.target === dialog && later());     // tap outside
  go.onclick = async () => {
    if (!prompt) return later();
    const p = prompt; prompt = null;
    dialog.close();
    p.prompt();
    const { outcome } = await p.userChoice;
    if (outcome !== "accepted") { write({ later: Date.now() }); fill(); }
  };

  // don't interrupt someone filling in the cart or contact form
  const busy = () => document.querySelector("form#form") || document.querySelector("dialog[open]");
  function schedule(delay) {
    setTimeout(() => {
      const s = read();
      if (!opener.hidden && !s.installed && !busy() && Date.now() - (s.later || 0) > SNOOZE) open();
    }, delay);
  }

  addEventListener("beforeinstallprompt", e => {
    e.preventDefault(); prompt = e;
    write({ installed: false }); // the browser offers it, so it isn't installed
    opener.hidden = false;
    if (dialog.open) fill(); else schedule(2500);
  });
  addEventListener("appinstalled", () => { write({ installed: true }); opener.hidden = true; dialog.close(); });

  if ((ios || android) && !read().installed) { opener.hidden = false; schedule(4000); }
})();
