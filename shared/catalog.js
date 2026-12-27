// The first products of a new shop. Prices are in cents. `garment` is the drawing used as the picture.
const LETTERS = ['XS', 'S', 'M', 'L', 'XL']
const WAISTS = ['26', '28', '30', '32', '34']
const ONE = ['One size']

const item = (garment, slug, name, category, price, colors, sizes, stock, description, details) => ({
  slug, name, category, price, garment, description, details, active: true,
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
  item('coat', 'long-wool-coat', 'Long wool coat', 'Outerwear', 28900, { Pine: '#23483c', Camel: '#b98a55', Ink: '#23253a' }, LETTERS, [[2, 4, 5, 3, 1], [1, 3, 0, 2, 2], [3, 5, 6, 4, 2]],
    'Double-breasted and long enough to keep your knees warm. The sleeves fit over a thick knit.', ['80% wool, 20% recycled polyamide', 'Falls just below the knee', 'Dry clean']),
  item('blazer', 'relaxed-blazer', 'Relaxed blazer', 'Outerwear', 16800, { Oat: '#cdb994', Ink: '#23253a' }, LETTERS, [[3, 4, 6, 4, 2], [2, 0, 3, 5, 1]],
    'Soft shoulders and two buttons. Wear it over a shirt for work, or over a tank on Saturday.', ['54% wool, 46% viscose', 'Two inside pockets', 'Dry clean']),
  item('overshirt', 'canvas-overshirt', 'Canvas overshirt', 'Outerwear', 10500, { Fern: '#66774a', Sand: '#d2bd92', Rust: '#a84f2e' }, LETTERS, [[4, 6, 8, 6, 3], [2, 4, 4, 1, 0], [3, 3, 5, 4, 2]],
    'Heavy cotton canvas that gets softer every year. Two chest pockets that fit a phone.', ['100% cotton canvas, 320 g', 'Cut loose, so take your usual size', 'Wash at 30 degrees']),
  item('cardigan', 'ribbed-cardigan', 'Ribbed cardigan', 'Knitwear', 9400, { Moss: '#7c8353', Berry: '#8c2f4b', Ecru: '#e6dcc4' }, LETTERS, [[3, 5, 5, 4, 2], [2, 4, 6, 3, 1], [0, 2, 3, 2, 0]],
    'A deep V and a wide rib that keeps its shape. Light enough to wear under a coat.', ['70% cotton, 30% lambswool', 'Horn-look buttons', 'Hand wash, dry flat']),
  item('shirt', 'sunday-shirt', 'Sunday shirt', 'Tops', 7800, { White: '#f4f3ee', Sky: '#a9c6df', Butter: '#f0d98a' }, LETTERS, [[5, 8, 9, 7, 4], [4, 6, 6, 5, 2], [1, 2, 4, 2, 1]],
    'Washed cotton poplin with a curved hem. It looks right without ironing.', ['100% organic cotton', 'One chest pocket', 'Wash at 40 degrees']),
  item('tank', 'jersey-tank', 'Jersey tank', 'Tops', 4200, { White: '#f4f3ee', Ink: '#23253a', Tomato: '#cf4630' }, LETTERS, [[6, 9, 9, 8, 5], [6, 8, 10, 7, 4], [2, 3, 5, 3, 0]],
    'A close-fitting tank in thick jersey, so it works alone as well as under things.', ['95% cotton, 5% elastane', 'Not see-through in white', 'Wash at 40 degrees']),
  item('trousers', 'wide-leg-trousers', 'Wide-leg trousers', 'Bottoms', 11200, { Stone: '#a79f90', Black: '#26262a' }, WAISTS, [[3, 5, 5, 4, 2], [4, 6, 7, 5, 3]],
    'High waist, two pleats and a straight wide leg. The hem is left long so you can take it up.', ['62% wool, 38% lyocell', 'Leg 84 cm in all sizes', 'Dry clean']),
  item('skirt', 'pleated-skirt', 'Pleated midi skirt', 'Bottoms', 9800, { Plum: '#5b2c51', Slate: '#5c6b7c' }, LETTERS, [[2, 4, 4, 3, 1], [1, 3, 5, 2, 1]],
    'Fixed pleats that stay sharp after washing. The waistband is flat in front and elastic at the back.', ['100% recycled polyester', 'Length 78 cm', 'Wash at 30 degrees']),
  item('dress', 'slip-dress', 'Bias slip dress', 'Dresses', 13600, { Olive: '#6d6b3a', Ink: '#23253a', Rose: '#d79a97' }, LETTERS, [[2, 3, 4, 2, 1], [3, 4, 4, 3, 1], [1, 2, 0, 1, 0]],
    'Cut on the bias, so it follows you instead of holding on. The straps can be shortened.', ['100% cupro', 'Length 118 cm', 'Hand wash']),
  item('tote', 'leather-tote', 'Leather tote', 'Accessories', 18500, { Cognac: '#a2592c', Black: '#26262a' }, ONE, [[7], [9]],
    'Fits a 15-inch laptop and still closes. The leather gets darker where you hold it.', ['Vegetable-tanned leather', '38 by 34 by 12 cm', 'Wipe with a dry cloth']),
  item('scarf', 'merino-scarf', 'Merino scarf', 'Accessories', 6200, { Rust: '#a84f2e', Oat: '#cdb994', Pine: '#23483c' }, ONE, [[12], [8], [3]],
    'Long enough to go round twice. Brushed on one side, smooth on the other.', ['100% merino wool', '190 by 45 cm', 'Hand wash']),
  item('beanie', 'rib-beanie', 'Rib beanie', 'Accessories', 3400, { Marigold: '#d99a26', Ink: '#23253a', Berry: '#8c2f4b' }, ONE, [[10], [14], [6]],
    'A thick fold-up beanie that covers your ears properly.', ['100% lambswool', 'Fits 54 to 61 cm', 'Hand wash']),
]
