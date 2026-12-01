# Tena's Hairline

Mobile-first web app for a wig and salon beauty brand. Plain HTML, CSS and JavaScript, no back end. Hosted on Vercel.

## Build plan
- [x] Phase 1: design, 3D motion, home page with product grid
- [x] Phase 2: cart, wishlist, WhatsApp checkout
- [ ] Phase 3: recommendations (product pages and link thumbnails are done)
- [ ] Phase 4: About, team and contact pages
- [ ] Phase 5: real photos, polish, launch on Vercel

## Share links
Every product has its own address (`/p/product-id`) with a preview picture, name and price for WhatsApp and social media.
Vercel runs `node build.js`, which creates these in `public/`.
- Use a `.jpg` or `.png` product photo under 600KB, at least 300px wide.
- Optional: put a special preview picture at `assets/share/product-id.jpg`. It is used instead of the product photo.
- **When you replace a sample product with a real one, delete its old file in `assets/share/`.**
- With your own domain, you can set `siteUrl` in `js/config.js`.

## Editing
- Products: `js/products.js`
- Phone number and social links: `js/config.js` (also written into `index.html` as fallbacks)
- Photos: `assets/img/products/`

## Run on your computer
Run `node build.js`, then `npx serve public` (or deploy to Vercel to test the share links).
