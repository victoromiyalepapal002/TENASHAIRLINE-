// Builds the site into public/ and gives every product its own link with a preview picture.
// Vercel runs this automatically. On your computer: node build.js
const fs = require("fs"), path = require("path"), vm = require("vm"), crypto = require("crypto");
const out = path.join(__dirname, "public");
const read = f => fs.readFileSync(path.join(__dirname, f), "utf8");
const fail = m => { console.error("\nBuild stopped: " + m + "\n"); process.exit(1); };

const window = {};
for (const f of ["js/config.js", "js/products.js"]) vm.runInNewContext(read(f), { window }, { filename: f });
const { BRAND: B, PRODUCTS: products, SAMPLE_MODE: sample } = window;

const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;
let site = B.siteUrl || (host && "https://" + host);
if (!site && process.env.VERCEL) fail('set siteUrl in js/config.js to your website address, e.g. "https://your-site.vercel.app"');
site = (site || "http://localhost:8000").replace(/\/+$/, "");

const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const naira = n => "₦" + n.toLocaleString("en-NG");

function shareImage(id, fallback) {
  const file = [`assets/share/${id}.jpg`, fallback].find(f => f && /\.(jpe?g|png)$/i.test(f) && fs.existsSync(path.join(__dirname, f)));
  if (!file) fail(`"${id}" needs a .jpg or .png picture for its link preview (WhatsApp cannot show other types).`);
  const data = fs.readFileSync(path.join(__dirname, file));
  if (data.length > 600 * 1024) console.warn(`Warning: ${file} is over 600KB, so WhatsApp may not show it. Make it smaller.`);
  // the ?v= part changes when the picture changes, so apps fetch the new one
  return `${site}/${encodeURI(file)}?v=${crypto.createHash("md5").update(data).digest("hex").slice(0, 8)}`;
}

function tags({ title, description, url, image, alt, price }) {
  const meta = (key, value) => `<meta ${key.startsWith("twitter:") ? "name" : "property"}="${key}" content="${esc(value)}">`;
  return [
    `<link rel="canonical" href="${esc(url)}">`,
    meta("og:type", price ? "product" : "website"), meta("og:site_name", B.name),
    meta("og:title", title), meta("og:description", description), meta("og:url", url),
    meta("og:image", image), meta("og:image:alt", alt),
    ...(price ? [meta("product:price:amount", price), meta("product:price:currency", "NGN")] : []),
    meta("twitter:card", "summary_large_image"), meta("twitter:title", title),
    meta("twitter:description", description), meta("twitter:image", image)
  ].join("\n  ");
}

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(path.join(out, "p"), { recursive: true });
for (const f of ["css", "js", "assets", "manifest.webmanifest"])
  fs.cpSync(path.join(__dirname, f), path.join(out, f), { recursive: true });

const home = read("index.html");
if (!home.includes("<!--share-->")) fail("index.html has lost its <!--share--> line.");
fs.writeFileSync(path.join(out, "index.html"), home.replace("<!--share-->", () => tags({
  title: `${B.name}: wigs and beauty`,
  description: "Shop wigs, cosmetics and hair care. Order on WhatsApp.",
  url: site + "/", image: shareImage("home"), alt: `${B.name} logo`
})));

for (const [name, title] of [["cart", "Your cart"], ["wishlist", "Your wishlist"]]) {
  const page = read(name + ".html");
  if (!page.includes("<!--share-->")) fail(`${name}.html has lost its <!--share--> line.`);
  fs.writeFileSync(path.join(out, name + ".html"), page.replace("<!--share-->", () => tags({
    title: `${title} | ${B.name}`, description: "Shop wigs, cosmetics and hair care. Order on WhatsApp.",
    url: `${site}/${name}`, image: shareImage("home"), alt: `${B.name} logo`
  })));
}

const template = read("product.html");
const seen = new Set();
for (const p of products) {
  if (!/^[a-z0-9-]+$/.test(p.id) || seen.has(p.id)) fail(`product id "${p.id}" must be unique, using only lowercase letters, numbers and hyphens.`);
  seen.add(p.id);
  if (!Number.isFinite(p.price)) fail(`"${p.id}" needs a price written as a plain number.`);
  if (!fs.existsSync(path.join(__dirname, p.image))) fail(`"${p.id}": picture not found at ${p.image}`);
  const url = `${site}/p/${p.id}`, price = naira(p.price);
  const message = `Hello ${B.name}, I want to order:\n${p.name}\nPrice: ${price}\n${p.info}` +
    (sample ? "\n(sample listing)" : "") + `\n${url}`;
  const values = {
    SHARE: tags({
      title: `${p.name}, ${price}`,
      description: `${sample ? "Sample listing. " : ""}${p.info}. Order on WhatsApp.`,
      url, image: shareImage(p.id, p.image), alt: p.name, price: p.price
    }),
    ID: p.id, TITLE: esc(`${p.name} | ${B.name}`), NAME: esc(p.name), PRICE: esc(price), INFO: esc(p.info),
    IMAGE: esc("../" + p.image), URL: esc(url),
    ORDER: esc(`https://wa.me/${B.whatsapp}?text=${encodeURIComponent(message)}`),
    SAMPLE: sample ? "" : "hidden"
  };
  fs.writeFileSync(path.join(out, "p", p.id + ".html"), template.replace(/\{\{(\w+)\}\}/g, (_, k) => values[k]));
}
console.log(`Built home, cart, wishlist and ${products.length} product pages for ${site}`);
