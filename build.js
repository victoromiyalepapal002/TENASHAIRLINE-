// Builds the site into public/ and gives every product its own link with a preview picture.
// Vercel runs this automatically. On your computer: node build.js
const fs = require("fs"), path = require("path"), vm = require("vm"), crypto = require("crypto");
const out = path.join(__dirname, "public");
const read = f => fs.readFileSync(path.join(__dirname, f), "utf8");
const fail = m => { console.error("\nBuild stopped: " + m + "\n"); process.exit(1); };

const window = {};
for (const f of ["js/config.js", "js/products.js", "js/content.js"]) vm.runInNewContext(read(f), { window }, { filename: f });
const { BRAND: B, PRODUCTS: products, SAMPLE_MODE: sample, ABOUT } = window;
for (const m of ABOUT.team)
  if (m.photo && !fs.existsSync(path.join(__dirname, m.photo))) fail(`team photo not found at ${m.photo}`);

const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;
let site = B.siteUrl || (host && "https://" + host);
if (!site && process.env.VERCEL) fail('set siteUrl in js/config.js to your website address, e.g. "https://your-site.vercel.app"');
site = (site || "http://localhost:8000").replace(/\/+$/, "");

const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const naira = n => "₦" + n.toLocaleString("en-NG");
const priced = p => Number.isFinite(p.price);

function shareImage(id, fallback) {
  const file = [`assets/share/${id}.jpg`, fallback].find(f => f && /\.(jpe?g|png)$/i.test(f) && fs.existsSync(path.join(__dirname, f)));
  if (!file) fail(`"${id}" needs a .jpg or .png picture for its link preview (WhatsApp cannot show other types).`);
  const data = fs.readFileSync(path.join(__dirname, file));
  if (data.length > 600 * 1024) console.warn(`Warning: ${file} is over 600KB, so WhatsApp may not show it. Make it smaller.`);
  // the ?v= part changes when the picture changes, so apps fetch the new one
  const url = `${site}/${encodeURI(file)}?v=${crypto.createHash("md5").update(data).digest("hex").slice(0, 8)}`;
  return { url, type: /\.png$/i.test(file) ? "image/png" : "image/jpeg", ...imageSize(data) };
}

// width and height of a PNG or JPG, so apps can lay the preview out on the first share
function imageSize(d) {
  if (d.readUInt32BE(0) === 0x89504e47) return { width: d.readUInt32BE(16), height: d.readUInt32BE(20) };
  for (let i = 2; i + 9 < d.length && d[i] === 0xff; i += 2 + d.readUInt16BE(i + 2))
    if (d[i + 1] >= 0xc0 && d[i + 1] <= 0xc3) return { width: d.readUInt16BE(i + 7), height: d.readUInt16BE(i + 5) };
  return {};
}

function tags({ title, description, url, image, alt, price }) {
  const meta = (key, value) => `<meta ${key.startsWith("twitter:") ? "name" : "property"}="${key}" content="${esc(value)}">`;
  return [
    `<link rel="canonical" href="${esc(url)}">`,
    meta("og:type", price ? "product" : "website"), meta("og:site_name", B.name),
    meta("og:title", title), meta("og:description", description), meta("og:url", url),
    meta("og:image", image.url), meta("og:image:secure_url", image.url), meta("og:image:type", image.type),
    ...(image.width ? [meta("og:image:width", image.width), meta("og:image:height", image.height)] : []),
    meta("og:image:alt", alt),
    ...(price ? [meta("product:price:amount", price), meta("product:price:currency", "NGN")] : []),
    meta("twitter:card", "summary_large_image"), meta("twitter:title", title),
    meta("twitter:description", description), meta("twitter:image", image.url)
  ].join("\n  ");
}

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(path.join(out, "p"), { recursive: true });
for (const f of ["css", "js", "assets", "manifest.webmanifest", "sw.js"])
  fs.cpSync(path.join(__dirname, f), path.join(out, f), { recursive: true });

const home = read("index.html");
if (!home.includes("<!--share-->")) fail("index.html has lost its <!--share--> line.");
fs.writeFileSync(path.join(out, "index.html"), home.replace("<!--share-->", () => tags({
  title: `${B.name}: wigs and beauty`,
  description: "Shop wigs, cosmetics and hair care. Order on WhatsApp.",
  url: site + "/", image: shareImage("home"), alt: `${B.name} logo`
})));

for (const [name, title, description] of [
  ["cart", "Your cart", "Review your cart and send your order on WhatsApp."],
  ["wishlist", "Your wishlist", "Products you have saved. Order on WhatsApp."],
  ["about", "About us", "Meet the wig and salon beauty brand and its team."],
  ["contact", "Contact us", "Reach us on WhatsApp, Instagram or TikTok."]
]) {
  const page = read(name + ".html");
  if (!page.includes("<!--share-->")) fail(`${name}.html has lost its <!--share--> line.`);
  fs.writeFileSync(path.join(out, name + ".html"), page.replace("<!--share-->", () => tags({
    title: `${title} | ${B.name}`, description,
    url: `${site}/${name}`, image: shareImage("home"), alt: `${B.name} logo`
  })));
}

const heart = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-8-4.7-8-10.6A4.4 4.4 0 0 1 12 6.9a4.4 4.4 0 0 1 8 2.5C20 15.3 12 20 12 20z"/></svg>';
// same category first, then the rest, four in total
const related = p => [...products.filter(x => x !== p && x.category === p.category),
  ...products.filter(x => x.category !== p.category)].slice(0, 4);
const card = p => `
        <li class="card">
          <div class="photo">
            <a class="arch" href="../p/${p.id}"><img src="${esc("../" + p.image)}" alt="${esc(p.name)}" loading="lazy" width="400" height="500"></a>
            <button type="button" class="heart" data-wish="${p.id}" aria-label="${esc(`Save ${p.name} to wishlist`)}">${heart}</button>
          </div>
          <h3><a href="../p/${p.id}">${esc(p.name)}</a></h3>
          <p class="info">${esc(p.info)}</p>
          ${priced(p) ? `<p class="price">${naira(p.price)}</p>` : ""}
          <button type="button" class="btn order" data-add="${p.id}" aria-label="${esc(`Add ${p.name} to cart`)}">Add to cart</button>
        </li>`;

const template = read("product.html");
const seen = new Set();
for (const p of products) {
  if (!/^[a-z0-9-]+$/.test(p.id) || seen.has(p.id)) fail(`product id "${p.id}" must be unique, using only lowercase letters, numbers and hyphens.`);
  seen.add(p.id);
  if (p.price !== undefined && !Number.isFinite(p.price)) fail(`"${p.id}": write the price as a plain number, or leave the price line out.`);
  if (!fs.existsSync(path.join(__dirname, p.image))) fail(`"${p.id}": picture not found at ${p.image}`);
}
for (const p of products) {
  const url = `${site}/p/${p.id}`, price = priced(p) ? naira(p.price) : "";
  const message = `Hello ${B.name}, I want to order:\n${p.name}${price ? `\nPrice: ${price}` : "\nPlease tell me the price."}\n${p.info}` +
    (sample ? "\n(sample listing)" : "") + `\n${url}`;
  const values = {
    SHARE: tags({
      title: p.name + (price ? `, ${price}` : ""),
      description: `${sample ? "Sample listing. " : ""}${p.info}. Order on WhatsApp.`,
      url, image: shareImage(p.id, p.image), alt: p.name, price: p.price
    }),
    ID: p.id, TITLE: esc(`${p.name} | ${B.name}`), NAME: esc(p.name), PRICE: price ? `<p class="price">${esc(price)}</p>` : "", SHARETITLE: esc(p.name + (price ? `, ${price}` : "")), INFO: esc(p.info),
    IMAGE: esc("../" + p.image), URL: esc(url),
    ORDER: esc(`https://wa.me/${B.whatsapp}?text=${encodeURIComponent(message)}`),
    SAMPLE: sample ? "" : "hidden",
    MORE: related(p).map(card).join(""),
    HASMORE: products.length > 1 ? "" : "hidden"
  };
  fs.writeFileSync(path.join(out, "p", p.id + ".html"), template.replace(/\{\{(\w+)\}\}/g, (_, k) => values[k]));
}
console.log(`Built home, cart, wishlist, about, contact and ${products.length} product pages for ${site}`);
