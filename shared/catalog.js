// The first products of a new shop. Prices are in cents. The first colour is the one in the photo.
// `garment` is the drawing that stands in when a piece has no photo, or when the photo does not load.
const LETTERS = ['XS', 'S', 'M', 'L', 'XL']
const SMALL = ['XS', 'S', 'M', 'L']
const WAISTS = ['26', '28', '30', '32', '34']
const ONE = ['One size']

/** Free photos from Unsplash. `crop` moves the frame closer to the piece. */
const photo = (id, crop = '') => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=900&ar=77:100&q=80${crop}`
const close = (x, y, zoom) => `&crop=focalpoint&fp-x=${x}&fp-y=${y}&fp-z=${zoom}`

const item = (garment, image, slug, name, label, category, price, colors, sizes, stock, description, details) => ({
  slug, name, label, category, price, garment, image, description, details, active: true,
  colors: Object.entries(colors).map(([label, hex]) => ({ name: label, hex })),
  sizes,
  stock: Object.fromEntries(Object.keys(colors).flatMap((color, row) => sizes.map((size, column) => [variantId(color, size), stock[row]?.[column] ?? 0]))),
})

/** Names one colour in one size, so stock can be counted for each. Safe as a database key. */
export function variantId(color, size) {
  return `${color}-${size}`.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}

export const CATEGORIES = ['Outerwear', 'Knitwear', 'Tops', 'Bottoms', 'Dresses', 'Accessories']
export const GARMENTS = ['coat', 'blazer', 'overshirt', 'cardigan', 'shirt', 'tank', 'trousers', 'skirt', 'dress', 'tote', 'scarf', 'beanie']

export const CATALOG = [
  item('blazer', photo('1747817230326-acb50b5cb9bf'), 'relaxed-blazer', 'The relaxed blazer', 'New arrival', 'Outerwear', 16800, { Oat: '#b5a28d', Ink: '#23252b' }, LETTERS, [[2, 4, 6, 4, 2], [2, 0, 3, 5, 1]],
    'A softly structured blazer with an easy, everyday shape. Cut from a breathable wool blend with a wide shoulder and deep pockets.', ['54% wool, 46% viscose', 'Cut large, so take one size down for a closer fit', 'Dry clean']),
  item('cardigan', photo('1687275166011-5f5b7af0d568'), 'knit-cardigan', 'Studio knit cardigan', 'Soft layers', 'Knitwear', 9400, { Moss: '#4f7a66', Ecru: '#e6dcc4' }, SMALL, [[3, 5, 5, 4], [0, 2, 3, 2]],
    'A soft cardigan with a deep V and big buttons, made for layering across the seasons.', ['70% cotton, 30% lambswool', 'Ribbed cuffs and hem', 'Hand wash, dry flat']),
  item('trousers', photo('1687825515654-23620796760c', close(0.55, 0.7, 1.6)), 'wide-leg-trouser', 'Wide-leg trouser', 'Everyday', 'Bottoms', 11200, { Olive: '#4b6b3c', Black: '#26262a' }, WAISTS, [[3, 5, 5, 4, 2], [4, 6, 7, 5, 3]],
    'A high-rise trouser with a generous leg and a drawstring waist. Comfort for long days.', ['100% lyocell', 'Leg 84 cm in all sizes', 'Wash at 30 degrees']),
  item('shirt', photo('1760552070057-db7adfeddc39', close(0.5, 0.52, 1.15)), 'cotton-shirt', 'Sunday cotton shirt', 'Bestseller', 'Tops', 7800, { White: '#f4f3ee', Sky: '#a9c6df' }, LETTERS, [[5, 8, 9, 7, 4], [4, 6, 6, 5, 2]],
    'Crisp organic cotton, a curved hem, and a roomy fit you will reach for every week.', ['100% organic cotton', 'One chest pocket', 'Wash at 40 degrees']),
  item('dress', photo('1613415873569-02bfdd371106', close(0.5, 0.47, 1.35)), 'slip-dress', 'Bias-cut slip dress', 'New arrival', 'Dresses', 13600, { Champagne: '#c9bfb2', Ink: '#23252b' }, SMALL, [[2, 3, 4, 2], [3, 4, 0, 3]],
    'A fluid slip dress that moves with you, finished with adjustable straps and a soft sheen.', ['100% cupro', 'Length 118 cm', 'Hand wash']),
  item('tote', photo('1624687943971-e86af76d57de'), 'leather-tote', 'Everyday leather tote', 'Made to last', 'Accessories', 18500, { Cognac: '#a2592c', Black: '#26262a' }, ONE, [[7], [9]],
    'A generous leather tote for workdays, weekends, and everything between. It gets darker where you hold it.', ['Vegetable-tanned leather', '36 by 38 by 10 cm', 'Wipe with a dry cloth']),
  item('scarf', photo('1609803384069-19f3e5a70e75'), 'merino-scarf', 'Merino fine scarf', 'Giftable', 'Accessories', 6200, { 'Berry stripe': '#8c2f4b', Oat: '#cdb994' }, ONE, [[8], [14]],
    'An airy merino scarf with a long fringe and enough length to style in many ways.', ['100% merino wool', '190 by 45 cm', 'Hand wash']),
  item('overshirt', photo('1557272891-6a7e15eee009', close(0.47, 0.47, 1.75)), 'utility-overshirt', 'Canvas utility overshirt', 'The edit', 'Outerwear', 10500, { Fern: '#5f6b52', Sand: '#d2bd92' }, LETTERS, [[4, 6, 8, 6, 3], [2, 4, 4, 1, 0]],
    'A durable cotton canvas overshirt with generous pockets, a drawcord waist and a relaxed workwear attitude.', ['100% cotton canvas', 'Snap and zip front', 'Wash at 30 degrees']),
  item('tank', photo('1598554793905-075f7b355cd9'), 'jersey-tank', 'Soft jersey tank', 'Essential', 'Tops', 4200, { White: '#f4f3ee', Ink: '#23252b' }, LETTERS, [[6, 9, 9, 8, 5], [6, 8, 10, 7, 4]],
    'The foundation layer: soft jersey, a clean neckline, and a loose sleeveless cut.', ['100% cotton', 'Not see-through in white', 'Wash at 40 degrees']),
]
