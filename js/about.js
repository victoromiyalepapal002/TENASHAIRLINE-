(function () {
  const A = window.ABOUT;
  const el = (tag, props = {}, ...kids) => {
    const n = Object.assign(document.createElement(tag), props);
    n.append(...kids); return n;
  };
  document.getElementById("placeholder").hidden = !A.placeholder;
  document.getElementById("story").replaceChildren(...A.story.map(t => el("p", { textContent: t })));
  document.getElementById("team").replaceChildren(...A.team.map(m => el("li", {},
    el("div", { className: "arch" + (m.photo ? "" : " nophoto") },
      el("img", { src: m.photo || "assets/img/mark.png", alt: m.photo ? m.name : "", loading: "lazy" })),
    el("h3", { textContent: m.name }),
    el("p", { textContent: m.role }))));
})();
