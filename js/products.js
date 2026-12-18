/*
  YOUR PRODUCTS: this is the only file you edit to add or change products.

  id        short unique name, lowercase with hyphens (used in links, so don't change it later)
  name      product name
  category  the filter button it appears under (a new name creates a new filter)
  price     number in naira, no commas. LEAVE THE PRICE LINE OUT to show no price
  info      one short line about the product
  image     path to the photo, e.g. "assets/img/products/body-wave.jpg" (portrait 4:5 looks best)

  For link previews, also put a 1200x630 picture at assets/share/<id>.jpg.
  Set SAMPLE_MODE to true only if you add made-up test products.
*/
window.SAMPLE_MODE = false;

window.PRODUCTS = [
  { id: "curly-bob-wig", name: "Curly bob wig", category: "Curly", info: "Bouncy curls, shoulder length, lace front", image: "assets/img/products/curly-bob-wig.jpg" },
  { id: "kinky-straight-wig", name: "Kinky straight wig", category: "Kinky", info: "Natural kinky-straight texture, lace front", image: "assets/img/products/kinky-straight-wig.jpg" },
  { id: "kinky-blowout-wig", name: "Kinky blowout wig", category: "Kinky", info: "Full, voluminous texture in soft dark brown", image: "assets/img/products/kinky-blowout-wig.jpg" },
  { id: "long-curly-wig", name: "Long curly wig", category: "Curly", info: "Defined full-length curls, lace front", image: "assets/img/products/long-curly-wig.jpg" },
  { id: "kinky-bob-wig", name: "Kinky bob wig", category: "Kinky", info: "Layered, bouncy kinky bob", image: "assets/img/products/kinky-bob-wig.jpg" },
  { id: "black-kinky-straight-wig", name: "Black kinky straight wig", category: "Kinky", info: "Long, glossy black, middle part", image: "assets/img/products/black-kinky-straight-wig.jpg" },
  { id: "ombre-burgundy-curly-wig", name: "Ombre burgundy curly wig", category: "Curly", info: "Black roots melting into burgundy curls", image: "assets/img/products/ombre-burgundy-curly-wig.jpg" },
  { id: "honey-highlight-body-wave", name: "Honey highlight body wave", category: "Body wave", price: 340000, info: "5x5 bounce, Piano colour, 24 inches", image: "assets/img/products/honey-highlight-body-wave.jpg" },
  { id: "hd-lace-body-wave", name: "HD lace body wave wig", category: "Body wave", price: 285000, info: "HD lace, soft body waves, 16 inches", image: "assets/img/products/hd-lace-body-wave.jpg" },
  { id: "deep-wave-bob-wig", name: "Deep wave bob wig", category: "Curly", price: 150000, info: "Full deep-wave bob, lace front", image: "assets/img/products/deep-wave-bob-wig.jpg" },
  { id: "honey-brown-wave-wig", name: "Honey brown wave wig", category: "Body wave", info: "Soft waves with honey highlights, lace front", image: "assets/img/products/honey-brown-wave-wig.jpg" }
];
