/*
  YOUR PRODUCTS — this is the only file you edit to add or change products.

  id        short unique name, lowercase with hyphens (used in links, so don't change it later)
  name      product name
  category  "Wigs", "Cosmetics", "Hair care" or "Accessories" (a new name creates a new filter)
  price     number in naira, no commas
  info      one short line about the product
  image     path to the photo, e.g. "assets/img/products/body-wave.jpg" (portrait 4:5 looks best)

  Everything below is SAMPLE data. Set SAMPLE_MODE to false once your real products are in.
*/
window.SAMPLE_MODE = true;

window.PRODUCTS = [
  { id: "body-wave-wig",  name: "Body wave wig",       category: "Wigs",        price: 120000, info: "Soft waves, 22 inches, lace front", image: "assets/img/products/wig-body-wave.svg" },
  { id: "straight-wig",   name: "Silky straight wig",  category: "Wigs",        price: 135000, info: "Sleek finish, 24 inches",           image: "assets/img/products/wig-straight.svg" },
  { id: "curly-wig",      name: "Deep curly wig",      category: "Wigs",        price: 98000,  info: "Full curls, 18 inches",             image: "assets/img/products/wig-curly.svg" },
  { id: "bob-wig",        name: "Burgundy bob wig",    category: "Wigs",        price: 65000,  info: "Short bob, 12 inches",              image: "assets/img/products/wig-bob.svg" },
  { id: "lip-gloss",      name: "Rose lip gloss",      category: "Cosmetics",   price: 4500,   info: "High shine, non-sticky",            image: "assets/img/products/lip-gloss.svg" },
  { id: "edge-control",   name: "Edge control",        category: "Hair care",   price: 5000,   info: "Firm hold for edges",               image: "assets/img/products/edge-control.svg" },
  { id: "hair-oil",       name: "Nourishing hair oil", category: "Hair care",   price: 7500,   info: "Light daily oil",                   image: "assets/img/products/hair-oil.svg" },
  { id: "wig-comb",       name: "Wide-tooth comb",     category: "Accessories", price: 2500,   info: "Gentle on wigs and curls",          image: "assets/img/products/wig-comb.svg" }
];
