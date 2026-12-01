(function () {
  for (const id of ["address", "hours"]) {
    const box = document.getElementById(id), text = window.ABOUT[id];
    if (text) { box.append(text); box.hidden = false; }
  }
  document.getElementById("form").addEventListener("submit", e => {
    e.preventDefault();
    const f = e.target.elements, name = f.namedItem("name").value.trim(), message = f.namedItem("message").value.trim();
    if (!message) return f.namedItem("message").focus();
    const url = Store.whatsapp(`Hello ${window.BRAND.name}, I am asking about: ${f.namedItem("topic").value}\n\n${message}` +
      (name ? `\n\nName: ${name}` : ""));
    const tab = window.open(url, "_blank");
    if (tab) tab.opener = null; else location.href = url;
  });
})();
