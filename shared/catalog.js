// The first products of a new shop. Prices are in cents. The first colour is the one in the photo.
// `garment` is the drawing that stands in when a piece has no photo, or when the photo does not load.
// `who` is for the menu, and `was` is the price before a sale, or 0.
const LETTERS = ['XS', 'S', 'M', 'L', 'XL']
const SMALL = ['XS', 'S', 'M', 'L']
const WAISTS = ['26', '28', '30', '32', '34']
const ONE = ['One size']
const SHOES = ['39', '40', '41', '42', '43', '44', '45']

/** Free photos from Unsplash. `crop` moves the frame closer to the piece. */
const photo = (id, crop = '') => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=900&ar=77:100&q=80${crop}`
const close = (x, y, zoom) => `&crop=focalpoint&fp-x=${x}&fp-y=${y}&fp-z=${zoom}`

const item = (garment, image, slug, name, label, category, price, colors, sizes, stock, description, details, { who = 'Women', was = 0, fit = 'True to size' } = {}) => ({
  slug, name, label, category, who, price, was, fit, garment, image, description, details, active: true,
  colors: Object.entries(colors).map(([label, hex]) => ({ name: label, hex })),
  sizes,
  stock: Object.fromEntries(Object.keys(colors).flatMap((color, row) => sizes.map((size, column) => [variantId(color, size), stock[row]?.[column] ?? 0]))),
})

/** Names one colour in one size, so stock can be counted for each. Safe as a database key. */
export function variantId(color, size) {
  return `${color}-${size}`.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}

export const CATEGORIES = ['Outerwear', 'Knitwear', 'Tops', 'Bottoms', 'Dresses', 'Shoes', 'Accessories']
export const GARMENTS = ['coat', 'blazer', 'overshirt', 'cardigan', 'shirt', 'tank', 'trousers', 'skirt', 'dress', 'tote', 'scarf', 'beanie', 'none']
export const PEOPLE = ['Women', 'Men', 'Unisex']
export const FITS = ['Runs small', 'True to size', 'Runs large']

export const CATALOG = [
  item('blazer', photo('1747817230326-acb50b5cb9bf'), 'relaxed-blazer', 'The relaxed blazer', 'New arrival', 'Outerwear', 16800, { Oat: '#b5a28d', Ink: '#23252b' }, LETTERS, [[2, 4, 6, 4, 2], [2, 0, 3, 5, 1]],
    'A softly structured blazer with an easy, everyday shape. Cut from a breathable wool blend with a wide shoulder and deep pockets.', ['54% wool, 46% viscose', 'Two buttons, two inside pockets', 'Dry clean'], { fit: 'Runs large' }),
  item('coat', photo('1787436025265-bcad6b5bd1ce'), 'wool-coat', 'Double-breasted wool coat', 'New arrival', 'Outerwear', 24900, { Slate: '#6d7480', Camel: '#b98a55' }, LETTERS, [[2, 4, 5, 4, 2], [1, 3, 4, 0, 2]],
    'A warm coat in soft melange wool. Short enough for the bike, smart enough for a dinner.', ['70% wool, 30% recycled polyester', 'Two outside and two inside pockets', 'Dry clean'], { who: 'Men' }),
  item('cardigan', photo('1749603947065-4b3d3a336c97', close(0.5, 0.55, 1.15)), 'crew-cardigan', 'Merino crew cardigan', 'New arrival', 'Knitwear', 8900, { Poppy: '#c8202f', Navy: '#24304a' }, SMALL, [[4, 6, 5, 3], [3, 5, 5, 2]],
    'A short, fine cardigan with a round neck. Wear it buttoned as a sweater or open over a shirt.', ['100% merino wool', 'Shell buttons', 'Hand wash, dry flat']),
  item('trousers', photo('1687825515654-23620796760c', close(0.55, 0.7, 1.6)), 'wide-leg-trouser', 'Wide-leg trouser', 'Everyday', 'Bottoms', 11200, { Olive: '#4b6b3c', Black: '#26262a' }, WAISTS, [[3, 5, 5, 4, 2], [4, 6, 7, 5, 3]],
    'A high-rise trouser with a generous leg and a drawstring waist. Comfort for long days.', ['100% lyocell', 'Leg 84 cm in all sizes', 'Wash at 30 degrees']),
  item('none', photo('1777987601447-266e128de448', close(0.53, 0.53, 1.3)), 'penny-loafers', 'Penny loafers', 'New arrival', 'Shoes', 17900, { Chestnut: '#a04a22', Black: '#26262a' }, SHOES, [[2, 3, 5, 6, 5, 3, 1], [1, 3, 4, 5, 4, 2, 0]],
    'Hand-polished leather loafers with a stitched sole, so a shoemaker can renew it.', ['Calf leather, leather lining', 'Stitched rubber sole', 'Use shoe trees and cream'], { who: 'Men' }),
  item('dress', photo('1613415873569-02bfdd371106', close(0.5, 0.47, 1.35)), 'slip-dress', 'Bias-cut slip dress', 'Bestseller', 'Dresses', 13600, { Champagne: '#c9bfb2', Ink: '#23252b' }, SMALL, [[2, 3, 4, 2], [3, 4, 0, 3]],
    'A fluid slip dress that moves with you, finished with adjustable straps and a soft sheen.', ['100% cupro', 'Length 118 cm', 'Hand wash'], { fit: 'Runs small' }),
  item('shirt', photo('1627686011747-74adda3d2343', close(0.58, 0.52, 1.3)), 'linen-shirt', 'Band collar linen shirt', 'Bestseller', 'Tops', 8200, { Sand: '#d8cfbd', White: '#f4f3ee' }, LETTERS, [[4, 7, 8, 6, 3], [3, 5, 6, 4, 2]],
    'Washed linen with a band collar. It creases, and it looks better for it.', ['100% European linen', 'Curved hem, to wear out or tucked in', 'Wash at 30 degrees'], { who: 'Men' }),
  item('tote', photo('1624687943971-e86af76d57de'), 'leather-tote', 'Everyday leather tote', 'Made to last', 'Accessories', 18500, { Cognac: '#a2592c', Black: '#26262a' }, ONE, [[7], [9]],
    'A generous leather tote for workdays, weekends, and everything between. It gets darker where you hold it.', ['Vegetable-tanned leather', '36 by 38 by 10 cm', 'Wipe with a dry cloth'], { who: 'Unisex' }),
  item('none', photo('1791166115612-270474edbb86', close(0.53, 0.68, 1.6)), 'wide-jeans', 'High-rise wide jeans', 'New arrival', 'Bottoms', 10900, { 'Light blue': '#9db8cf', 'Dark blue': '#33465f' }, WAISTS, [[4, 6, 7, 5, 3], [3, 5, 6, 4, 0]],
    'Rigid cotton denim with a high waist and a wide, straight leg. They give a little after a week.', ['100% cotton denim', 'Leg 82 cm in all sizes', 'Wash inside out at 30 degrees'], { fit: 'Runs small' }),
  item('none', photo('1615943168243-5b2503679e47', close(0.52, 0.55, 1.35)), 'denim-jacket', 'Sherpa denim jacket', 'The edit', 'Outerwear', 13900, { Denim: '#5b87b8', Black: '#26262a' }, LETTERS, [[3, 5, 6, 5, 3], [2, 4, 4, 3, 1]],
    'A classic denim jacket, lined with soft pile up to the collar.', ['Cotton denim, recycled polyester lining', 'Four pockets', 'Wash at 30 degrees'], { who: 'Men', was: 17500 }),
  item('cardigan', photo('1687275166011-5f5b7af0d568'), 'knit-cardigan', 'Studio knit cardigan', 'Soft layers', 'Knitwear', 9400, { Moss: '#4f7a66', Ecru: '#e6dcc4' }, SMALL, [[3, 5, 5, 4], [0, 2, 3, 2]],
    'A soft cardigan with a deep V and big buttons, made for layering across the seasons.', ['70% cotton, 30% lambswool', 'Ribbed cuffs and hem', 'Hand wash, dry flat']),
  item('none', photo('1789110520324-9e4d30ad899b'), 'polka-skirt', 'Polka dot midi skirt', 'New arrival', 'Bottoms', 7900, { 'Cherry dot': '#a31f2d', 'Ink dot': '#23252b' }, SMALL, [[3, 5, 5, 3], [2, 4, 4, 2]],
    'A light A-line skirt with a row of covered buttons and a slit that opens when you walk.', ['100% viscose', 'Length 80 cm', 'Wash at 30 degrees']),
  item('none', photo('1606246521962-399c38ab3d0e', close(0.6, 0.6, 1.15)), 'crew-knit', 'Heavy rib crewneck', 'Soft layers', 'Knitwear', 11500, { Ecru: '#ddd6c6', Navy: '#24304a' }, LETTERS, [[3, 5, 7, 6, 3], [2, 5, 6, 4, 2]],
    'A thick rib sweater that keeps its shape at the neck and cuffs, year after year.', ['100% cotton, heavy rib', 'Reinforced elbows', 'Hand wash, dry flat'], { who: 'Men' }),
  item('none', photo('1584036553516-bf83210aa16c', close(0.5, 0.48, 1.2)), 'browline-sunglasses', 'Browline sunglasses', 'Everyday', 'Accessories', 6900, { Black: '#26262a', Tortoise: '#6b4226' }, ONE, [[11], [8]],
    'A dark brow and thin metal rims. The lenses go from dark to light, so you can still read a menu.', ['UV400 lenses', 'With a hard case', 'Width 142 mm'], { who: 'Unisex' }),
  item('none', photo('1785798456504-ef4b435b866f', close(0.42, 0.42, 1.25)), 'rib-turtleneck', 'Ribbed turtleneck', 'Soft layers', 'Knitwear', 7400, { Cream: '#ece6d8', Black: '#26262a' }, SMALL, [[5, 7, 6, 4], [4, 6, 6, 3]],
    'A close, soft turtleneck that fits under everything in the shop.', ['60% cotton, 40% modal', 'Extra long cuffs', 'Wash at 30 degrees']),
  item('none', photo('1777987601423-f350ac29b3e9'), 'chelsea-boots', 'Leather Chelsea boots', 'Made to last', 'Shoes', 21900, { Espresso: '#4c2a1c', Black: '#26262a' }, SHOES, [[2, 3, 4, 5, 4, 2, 2], [1, 2, 4, 4, 3, 2, 1]],
    'Slim Chelsea boots in burnished leather, with a stitched sole and strong elastic.', ['Calf leather', 'Heel 2.5 cm', 'Use shoe trees and cream'], { who: 'Men', fit: 'Runs large' }),
  item('shirt', photo('1760552070057-db7adfeddc39', close(0.5, 0.52, 1.15)), 'cotton-shirt', 'Sunday cotton shirt', 'Bestseller', 'Tops', 7800, { White: '#f4f3ee', Sky: '#a9c6df' }, LETTERS, [[5, 8, 9, 7, 4], [4, 6, 6, 5, 2]],
    'Crisp organic cotton, a curved hem, and a roomy fit you will reach for every week.', ['100% organic cotton', 'One chest pocket', 'Wash at 40 degrees']),
  item('coat', photo('1773955130654-88b0f92118d2'), 'cotton-trench', 'Short cotton trench', 'The edit', 'Outerwear', 12900, { White: '#eef0f3', Stone: '#b9ab93' }, SMALL, [[2, 4, 4, 2], [3, 4, 5, 3]],
    'A light double-breasted trench for spring evenings, with a wide collar and deep pockets.', ['100% cotton', 'Horn-look buttons', 'Wash at 30 degrees'], { was: 16500 }),
  item('none', photo('1791631064348-0337580f80d1'), 'stripe-shirt', 'Striped camp shirt', 'Everyday', 'Tops', 7600, { 'Rust stripe': '#a8574a', 'Navy stripe': '#33465f' }, LETTERS, [[4, 6, 7, 5, 3], [3, 5, 6, 5, 2]],
    'Wide stripes, a loose cut and one pocket. Good over a T-shirt, good on its own.', ['100% cotton', 'Relaxed shoulders', 'Wash at 40 degrees'], { who: 'Men', fit: 'Runs large' }),
  item('scarf', photo('1609803384069-19f3e5a70e75'), 'merino-scarf', 'Merino fine scarf', 'Giftable', 'Accessories', 6200, { 'Berry stripe': '#8c2f4b', Oat: '#cdb994' }, ONE, [[8], [14]],
    'An airy merino scarf with a long fringe and enough length to style in many ways.', ['100% merino wool', '190 by 45 cm', 'Hand wash'], { who: 'Unisex', was: 7800 }),
  item('overshirt', photo('1557272891-6a7e15eee009', close(0.47, 0.47, 1.75)), 'utility-overshirt', 'Canvas utility overshirt', 'The edit', 'Outerwear', 10500, { Fern: '#5f6b52', Sand: '#d2bd92' }, LETTERS, [[4, 6, 8, 6, 3], [2, 4, 4, 1, 0]],
    'A durable cotton canvas overshirt with generous pockets, a drawcord waist and a relaxed workwear attitude.', ['100% cotton canvas', 'Snap and zip front', 'Wash at 30 degrees'], { was: 13000 }),
  item('trousers', photo('1771092358890-0db24db44e56', close(0.5, 0.74, 2)), 'tailored-trouser', 'Straight tailored trouser', 'Bestseller', 'Bottoms', 11900, { Black: '#26262a', Charcoal: '#4d4f55' }, ['30', '32', '34', '36', '38'], [[3, 6, 7, 5, 3], [2, 4, 5, 4, 2]],
    'A clean black trouser with a straight leg and a bit of stretch, for work and for after.', ['64% wool, 34% polyester, 2% elastane', 'Hem left long to take up', 'Dry clean'], { who: 'Men' }),
  item('none', photo('1639818023520-ab4c21c5892b', close(0.46, 0.6, 1.9)), 'wrap-skirt', 'Linen wrap skirt', 'Everyday', 'Bottoms', 8600, { Sage: '#a5a592', White: '#f1efe8' }, SMALL, [[3, 4, 4, 2], [2, 3, 0, 1]],
    'A wrap skirt with a soft ruffle along the edge. The tie lets you move the waist a full size.', ['55% linen, 45% viscose', 'Length 78 cm', 'Wash at 30 degrees'], { was: 11000 }),
  item('none', photo('1711443982852-b3df5c563448'), 'braided-belt', 'Braided leather belt', 'Giftable', 'Accessories', 5400, { Brown: '#6d3a22', Black: '#26262a' }, ['80', '90', '100', '110'], [[4, 7, 6, 3], [3, 5, 5, 2]],
    'Braided by hand, so the buckle closes at any point and there are no holes to wear out.', ['Full-grain leather', '3.5 cm wide', 'Brushed steel buckle'], { who: 'Men' }),
  item('tank', photo('1598554793905-075f7b355cd9'), 'jersey-tank', 'Soft jersey tank', 'Essential', 'Tops', 4200, { White: '#f4f3ee', Ink: '#23252b' }, LETTERS, [[6, 9, 9, 8, 5], [6, 8, 10, 7, 4]],
    'The foundation layer: soft jersey, a clean neckline, and a loose sleeveless cut.', ['100% cotton', 'Not see-through in white', 'Wash at 40 degrees']),
  item('beanie', photo('1590700722775-9c8e16cb3b7e', close(0.53, 0.36, 1.2)), 'rib-beanie', 'Rib fold beanie', 'Giftable', 'Accessories', 2900, { Flame: '#e0431c', Navy: '#24304a' }, ONE, [[16], [12]],
    'A thick rib beanie with a deep fold. The colour does the talking.', ['100% lambswool', 'Fits 54 to 61 cm', 'Hand wash'], { who: 'Unisex' }),
]
