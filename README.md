# Tena's Hairline

Mobile-first web app for a wig and salon beauty brand. Plain HTML, CSS and JavaScript, no back end. Hosted on Vercel.

## Build plan
- [x] Phase 1: design, 3D motion, home page with product grid
- [x] Phase 2: cart, wishlist, WhatsApp checkout
- [x] Phase 3: product pages, recommendations, link thumbnails
- [x] Phase 4: About, team and contact pages (placeholder story and team)
- [ ] Phase 5: real photos, polish, launch on Vercel

## Share links
Every product has its own address (`/p/product-id`) with a preview picture, name and price for WhatsApp and social media.
Vercel runs `node build.js`, which creates these in `public/`.
- Use a `.jpg` or `.png` product photo under 600KB, at least 300px wide.
- Optional: put a special preview picture at `assets/share/product-id.jpg`. It is used instead of the product photo.
- **When you replace a sample product with a real one, delete its old file in `assets/share/`.**
- `siteUrl` in `js/config.js` must match your live address. Update it if you get your own domain.

## Install to phone
`js/install.js` shows the install pop-up (again one day after "Not now"). `sw.js` helps the app open on a weak connection.

## Editing
- Products: `js/products.js`
- About story, team, address and hours: `js/content.js`
- Team photos: `assets/img/team/`
- Phone number and social links: `js/config.js` (also written into `index.html` and `contact.html`)
- Photos: `assets/img/products/`. A product with no `price` line shows no price and asks the customer to confirm it on WhatsApp.

## Run on your computer
Run `node build.js`, then `npx serve public` (or deploy to Vercel to test the share links).
