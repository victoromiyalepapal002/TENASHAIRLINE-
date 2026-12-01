// "Share" buttons: opens the phone's share menu, or copies the link if there isn't one.
document.addEventListener("click", async e => {
  const b = e.target.closest("[data-share]"); if (!b) return;
  const url = b.dataset.url || new URL("/", location.href).href;
  if (navigator.share) {
    try { await navigator.share({ title: b.dataset.title, url }); return; }
    catch (err) { if (err.name === "AbortError") return; }
  }
  const label = b.textContent;
  try { await navigator.clipboard.writeText(url); b.textContent = "Link copied"; }
  catch { prompt("Copy this link:", url); return; }
  setTimeout(() => b.textContent = label, 2000);
});
