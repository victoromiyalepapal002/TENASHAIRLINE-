(function () {
  const B = window.BRAND, products = window.PRODUCTS;
  const $ = s => document.querySelector(s);
  const naira = n => "₦" + n.toLocaleString("en-NG");
  const wa = text => `https://wa.me/${B.whatsapp}?text=${encodeURIComponent(text)}`;
  const el = (tag, props = {}, ...kids) => {
    const n = Object.assign(document.createElement(tag), props);
    n.append(...kids); return n;
  };

  document.querySelectorAll("[data-wa]").forEach(a => a.href = wa(a.dataset.wa));
  document.querySelectorAll("[data-social]").forEach(a => a.href = B[a.dataset.social]);

  const grid = $("#grid"), chips = $("#chips"), search = $("#search"), empty = $("#empty");
  let category = "All";

  function card(p) {
    const url = Store.link(p.id);
    const msg = `Hello ${B.name}, I want to order:\n${p.name}\nPrice: ${naira(p.price)}\n${p.info}` +
      (window.SAMPLE_MODE ? "\n(sample listing)" : "") + `\n${url}`;
    const heart = el("button", { type: "button", className: "heart", innerHTML: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-8-4.7-8-10.6A4.4 4.4 0 0 1 12 6.9a4.4 4.4 0 0 1 8 2.5C20 15.3 12 20 12 20z"/></svg>' });
    heart.dataset.wish = p.id;
    heart.setAttribute("aria-label", `Save ${p.name} to wishlist`);
    const add = el("button", { type: "button", className: "btn order", textContent: "Add to cart" });
    add.dataset.add = p.id;
    add.setAttribute("aria-label", `Add ${p.name} to cart`);
    const share = el("button", { type: "button", className: "share", textContent: "Share" });
    Object.assign(share.dataset, { share: "", title: `${p.name}, ${naira(p.price)}`, url });
    share.setAttribute("aria-label", `Share ${p.name}`);
    return el("li", { className: "card" },
      el("div", { className: "photo" },
        el("a", { className: "arch", href: url }, el("img", { src: p.image, alt: p.name, loading: "lazy", width: 400, height: 500 })),
        heart),
      el("h3", {}, el("a", { href: url, textContent: p.name })),
      el("p", { className: "info", textContent: p.info }),
      el("p", { className: "price", textContent: naira(p.price) }),
      add,
      el("div", { className: "more" },
        el("a", { className: "share", href: wa(msg), target: "_blank", rel: "noopener", textContent: "Order now" }),
        share)
    );
  }
  function render() {
    const q = search.value.trim().toLowerCase();
    const list = products.filter(p => (category === "All" || p.category === category) &&
      `${p.name} ${p.info} ${p.category}`.toLowerCase().includes(q));
    grid.replaceChildren(...list.map(card));
    Store.refresh();
    empty.hidden = list.length > 0;
  }
  ["All", ...new Set(products.map(p => p.category))].forEach(name => {
    const b = el("button", { type: "button", textContent: name });
    b.setAttribute("aria-pressed", name === category);
    b.onclick = () => {
      category = name;
      chips.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x === b));
      render();
    };
    chips.append(b);
  });
  search.addEventListener("input", render);
  $("#sample-note").hidden = !window.SAMPLE_MODE;
  render();

  // 3D tilt on product photos
  if (matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)").matches) {
    grid.addEventListener("pointermove", e => {
      const a = e.target.closest(".arch"); if (!a) return;
      const r = a.getBoundingClientRect();
      a.style.transform = `perspective(700px) rotateY(${((e.clientX - r.left) / r.width - .5) * 14}deg) rotateX(${(.5 - (e.clientY - r.top) / r.height) * 12}deg)`;
    });
    grid.addEventListener("pointerout", e => {
      const a = e.target.closest(".arch"); if (a && !a.contains(e.relatedTarget)) a.style.transform = "";
    });
  }
  // highlight the current tab
  const tabs = document.querySelectorAll(".tabs a[href*='#home'], .tabs a[href*='#shop']");
  const mark = () => {
    const inShop = $("#shop").getBoundingClientRect().top < innerHeight * .45;
    tabs.forEach(t => (t.hash === (inShop ? "#shop" : "#home"))
      ? t.setAttribute("aria-current", "page") : t.removeAttribute("aria-current"));
  };
  addEventListener("scroll", mark, { passive: true }); mark();
})();
