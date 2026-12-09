export const products = [
  {
    id: 'chateau-montclair', name: 'Château Montclair', style: 'Red',
    region: 'Bordeaux', country: 'France', vintage: '2019', price: 48,
    image: '/wine/1.webp', grape: 'Merlot & Cabernet Sauvignon',
    abv: '13.5%', body: 'Full-bodied, structured & velvety',
    serving: '16–18°C · Decant 30 min', cellar: 'Drink now through 2030',
    description: 'A generous Bordeaux blend with a dark-fruited core and a long, gently spiced finish.',
    notes: 'Blackcurrant, cedar and ripe plum with fine tannins.',
    pairing: 'Roast lamb with rosemary, or mushrooms braised in red wine.',
  },
  {
    id: 'domaine-de-la-rive', name: 'Domaine de la Rive', style: 'White',
    region: 'Burgundy', country: 'France', vintage: '2022', price: 38,
    image: '/wine/2.webp', grape: 'Chardonnay',
    abv: '13.0%', body: 'Medium-bodied, rounded & mineral',
    serving: '10–12°C · Chilled', cellar: 'Drink now through 2028',
    description: 'A round, expressive white Burgundy that brings together orchard fruit, fresh acidity and a little oak.',
    notes: 'Golden apple and lemon zest with hints of hazelnut.',
    pairing: 'Pan-seared scallops, roast chicken or a soft, nutty Comté.',
  },
  {
    id: 'tenuta-bellavista', name: 'Tenuta Bellavista', style: 'Red',
    region: 'Tuscany', country: 'Italy', vintage: '2020', price: 42,
    image: '/wine/3.webp', grape: 'Sangiovese',
    abv: '13.5%', body: 'Medium-bodied, bright & savory',
    serving: '16–17°C · Cellar cool', cellar: 'Drink now through 2029',
    description: 'A bright Tuscan red with the savory character of Sangiovese and enough freshness for a long dinner.',
    notes: 'Sour cherry, wild herbs and a touch of leather.',
    pairing: 'Tagliatelle with ragù, grilled eggplant or aged pecorino.',
  },
  {
    id: 'maison-aurore', name: 'Maison Aurore', style: 'Rosé',
    region: 'Provence', country: 'France', vintage: '2023', price: 29,
    image: '/wine/4.webp', grape: 'Grenache & Cinsault',
    abv: '12.5%', body: 'Light-bodied, crisp & dry',
    serving: '8–10°C · Well chilled', cellar: 'Best enjoyed young through 2026',
    description: 'A pale, dry Provence rosé with a light texture and the freshness of early summer fruit.',
    notes: 'Wild strawberry and pink grapefruit with a delicate herbal finish.',
    pairing: 'Grilled sea bass, salade niçoise or a chilled tomato salad.',
  },
  {
    id: 'maison-delorme', name: 'Maison Delorme', style: 'Sparkling',
    region: 'Champagne', country: 'France', vintage: 'NV', price: 68,
    image: '/wine/5.webp', grape: 'Chardonnay & Pinot Noir',
    abv: '12.0%', body: 'Crisp, fine-beaded & lively',
    serving: '7–9°C · Chilled', cellar: 'Ready to pour or hold 3–4 years',
    description: 'Fine bubbles carry citrus and brioche through this crisp, balanced non-vintage Champagne.',
    notes: 'Lemon curd, toasted brioche and green apple.',
    pairing: 'Oysters, crisp potato croquettes or a slice of triple-cream cheese.',
  },
  {
    id: 'clos-des-saules', name: 'Clos des Saules', style: 'White',
    region: 'Loire Valley', country: 'France', vintage: '2023', price: 32,
    image: '/wine/6.webp', grape: 'Sauvignon Blanc',
    abv: '12.5%', body: 'Light-bodied, zesty & aromatic',
    serving: '8–10°C · Well chilled', cellar: 'Drink now through 2027',
    description: 'A lively Loire Sauvignon Blanc with a clean mineral finish and bright aromatics.',
    notes: 'Gooseberry, lime and a hint of fresh-cut herbs.',
    pairing: 'Fresh goat cheese, asparagus tart or lemon-dressed trout.',
  },
]

export const money = amount => amount.toLocaleString('en-US', {
  style: 'currency', currency: 'USD', minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
})

const normalize = value => value.trim().normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

export const wineStyles = ['Red', 'White', 'Rosé', 'Sparkling']
export const wineCountries = [...new Set(products.map(wine => wine.country))]
export const matchStyle = value => wineStyles.find(style => normalize(style) === normalize(value))
export const matchCountry = value => wineCountries.find(country => normalize(country) === normalize(value))

export function selectWines({ q = '', style = '', sort = '', country = '' } = {}) {
  const query = normalize(q)
  const selection = matchStyle(style)
  const origin = matchCountry(country)
  const matches = products.filter(wine =>
    (!selection || wine.style === selection) &&
    (!origin || wine.country === origin) &&
    normalize([wine.name, wine.style, wine.region, wine.country, wine.grape, wine.vintage].join(' ')).includes(query)
  )
  if (sort === 'price-asc') matches.sort((a, b) => a.price - b.price)
  if (sort === 'price-desc') matches.sort((a, b) => b.price - a.price)
  if (sort === 'name') matches.sort((a, b) => a.name.localeCompare(b.name))
  return matches
}
