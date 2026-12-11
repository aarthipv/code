import { useEffect, useRef, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'

const assets = './on7/'
const activities = [
  { name: 'Yoga', note: 'Find your balance' },
  { name: 'Running', note: 'Go the distance' },
  { name: 'Training', note: 'Build your strength' },
  { name: 'Lounge', note: 'Slow it down' },
  { name: 'Travel', note: 'Move between places' },
]
const feels = [
  { name: 'Compressive', note: 'A held-in feel with targeted support.', tone: 'bg-[#e8e4de]' },
  { name: 'Relaxed', note: 'An easy fit with room to move.', tone: 'bg-[#e6dccb]' },
  { name: 'Breathable', note: 'Airy knits for heat and high output.', tone: 'bg-[#e3e4dd]' },
  { name: 'Lightweight', note: 'Barely-there layers for every day.', tone: 'bg-[#e8e5e3]' },
]
const colors: Record<string, string> = { 'Midnight Navy': '#001a4b', Charcoal: '#404044', Sand: '#b7a58d', Ivory: '#eee8da', Olive: '#666953', Umber: '#795e50', Black: '#202020' }
const sizes = ['XS', 'S', 'M', 'L', 'XL']
const collections = {
  men: { heading: 'Men’s Collection', line: 'Purpose-built layers for the way you move.', categories: ['T-shirts', 'Tank Tops', 'Shorts', 'Joggers', 'Leggings', 'Jackets'] },
  women: { heading: 'Women’s Collection', line: 'Support, ease and a little room to breathe.', categories: ['Sports Bras', 'Leggings', 'Shorts', 'Tops', 'Jackets', 'Matching Sets'] },
  shop: { heading: 'Shop All', line: 'Considered essentials for all the ways you move.', categories: ['T-shirts', 'Tank Tops', 'Sports Bras', 'Leggings', 'Shorts', 'Tops', 'Joggers', 'Jackets', 'Matching Sets'] },
}
type Page = 'home' | keyof typeof collections
type Product = { id: number; name: string; group: 'men' | 'women'; category: string; price: number; colors: string[]; sizes: string[]; activity: string[]; feel: string; edit: 'Bestsellers' | 'New Arrivals'; description: string }
const products: Product[] = [
  { id: 1, name: 'Form High-Rise Legging', group: 'women', category: 'Leggings', price: 108, colors: ['Midnight Navy', 'Black', 'Umber'], sizes: sizes.slice(0, 4), activity: ['Yoga', 'Training'], feel: 'Compressive', edit: 'Bestsellers', description: 'A smooth high rise and four-way stretch that stays close without restricting your stride.' },
  { id: 2, name: 'Motion Training Tee', group: 'men', category: 'T-shirts', price: 64, colors: ['Midnight Navy', 'Charcoal', 'Ivory'], sizes: sizes.slice(1), activity: ['Running', 'Training'], feel: 'Breathable', edit: 'Bestsellers', description: 'A breathable everyday training tee with a clean neckline and a close, easy fit.' },
  { id: 3, name: 'Align Longline Bra', group: 'women', category: 'Sports Bras', price: 68, colors: ['Umber', 'Black', 'Sand'], sizes: sizes.slice(0, 4), activity: ['Yoga', 'Training'], feel: 'Compressive', edit: 'Bestsellers', description: 'A longline silhouette with gentle support and a wide underband that sits flat.' },
  { id: 4, name: 'Transit Tapered Jogger', group: 'men', category: 'Joggers', price: 128, colors: ['Black', 'Midnight Navy', 'Charcoal'], sizes: sizes.slice(1), activity: ['Lounge', 'Travel'], feel: 'Relaxed', edit: 'Bestsellers', description: 'An understated tapered jogger with an easy waistband for long days on the move.' },
  { id: 5, name: 'Ease Boxy Tee', group: 'women', category: 'Tops', price: 58, colors: ['Ivory', 'Black', 'Sand'], sizes, activity: ['Lounge', 'Travel'], feel: 'Relaxed', edit: 'New Arrivals', description: 'A softly structured boxy tee, cut to sit just at the waist.' },
  { id: 6, name: 'Pace Run Short', group: 'men', category: 'Shorts', price: 72, colors: ['Charcoal', 'Midnight Navy'], sizes: sizes.slice(1), activity: ['Running', 'Training'], feel: 'Lightweight', edit: 'New Arrivals', description: 'An airy running short with a clean hem and space for a full stride.' },
  { id: 7, name: 'Contour Zip Jacket', group: 'women', category: 'Jackets', price: 138, colors: ['Olive', 'Midnight Navy', 'Black'], sizes, activity: ['Running', 'Travel'], feel: 'Lightweight', edit: 'New Arrivals', description: 'A close-fitting layer with a stand collar and a smooth full-length zip.' },
  { id: 8, name: 'Transit Track Jacket', group: 'men', category: 'Jackets', price: 148, colors: ['Sand', 'Black', 'Midnight Navy'], sizes: sizes.slice(1), activity: ['Travel', 'Lounge'], feel: 'Relaxed', edit: 'New Arrivals', description: 'A minimal travel layer with room through the shoulders and a soft stand collar.' },
  { id: 9, name: 'Air Mesh Tank', group: 'men', category: 'Tank Tops', price: 54, colors: ['Sand', 'Charcoal', 'Ivory'], sizes: sizes.slice(1), activity: ['Training', 'Running'], feel: 'Breathable', edit: 'Bestsellers', description: 'An open-arm training tank with a soft hand and plenty of airflow.' },
  { id: 10, name: 'Pace Compression Tight', group: 'men', category: 'Leggings', price: 96, colors: ['Midnight Navy', 'Black'], sizes: sizes.slice(1), activity: ['Running', 'Training'], feel: 'Compressive', edit: 'New Arrivals', description: 'A streamlined full-length tight with a supportive fit for fast efforts.' },
  { id: 11, name: 'Form Studio Short', group: 'women', category: 'Shorts', price: 72, colors: ['Black', 'Midnight Navy', 'Umber'], sizes, activity: ['Yoga', 'Training'], feel: 'Lightweight', edit: 'Bestsellers', description: 'A clean, high-rise studio short that moves between warm-ups and cool-downs.' },
  { id: 12, name: 'Align Studio Set', group: 'women', category: 'Matching Sets', price: 158, colors: ['Sand', 'Umber', 'Midnight Navy'], sizes: sizes.slice(0, 4), activity: ['Yoga', 'Lounge'], feel: 'Breathable', edit: 'New Arrivals', description: 'A coordinated longline bra and high-rise legging with a smooth, breathable finish.' },
]
// Placeholder product content keyed by feel — replace with real product data (e.g. Shopify metafields).
const fabrics: Record<string, { fabric: string; details: string[] }> = {
  Compressive: { fabric: 'Sculpt knit: 76% recycled nylon, 24% elastane', details: ['Four-way stretch with a held-in, supportive feel', 'Sweat-wicking and quick-drying', 'Flatlock seams to reduce chafe', 'Squat-proof, opaque coverage'] },
  Relaxed: { fabric: 'Brushed jersey: 60% cotton, 40% recycled polyester', details: ['Soft, brushed inner face', 'Easy fit with room to move', 'Holds its shape wash after wash', 'Zipped or secure pockets for essentials'] },
  Breathable: { fabric: 'Air knit: 88% recycled polyester, 12% elastane', details: ['Open-knit zones for airflow', 'Moisture-wicking and fast-drying', 'Light stretch for full range of motion', 'Anti-odour finish'] },
  Lightweight: { fabric: 'Featherweight weave: 86% recycled polyester, 14% elastane', details: ['Barely-there weight', 'Water-repellent finish', 'Packs down small for travel', 'Reflective details for low light'] },
}
const care = 'Machine wash cold with like colours. Hang to dry. Do not iron prints or bond seams.'
const reviewsByFeel: Record<string, { name: string; rating: number; title: string; text: string }[]> = {
  Compressive: [
    { name: 'Maya', rating: 5, title: 'Stays put', text: 'Holds everything in place through a full class, and the waistband never digs in.' },
    { name: 'Jordan', rating: 4, title: 'Supportive but snug', text: 'Great support. I’m between sizes and sized up for a little more ease.' },
  ],
  Relaxed: [
    { name: 'Alex', rating: 5, title: 'Lives in my carry-on', text: 'Clean enough for travel, comfortable enough for a long flight.' },
    { name: 'Sam', rating: 4, title: 'Easy everyday fit', text: 'Soft, roomy and still looks put together. Runs very slightly long.' },
  ],
  Breathable: [
    { name: 'Daniel', rating: 5, title: 'Light and dry', text: 'Light enough for a run but has enough structure to wear the rest of the day.' },
    { name: 'Priya', rating: 5, title: 'Made for hot days', text: 'I barely notice it in the heat, and it dries quickly after a session.' },
  ],
  Lightweight: [
    { name: 'Chris', rating: 5, title: 'Barely there', text: 'So light I forget I’m wearing it. Packs into almost nothing.' },
    { name: 'Lena', rating: 4, title: 'Great layer', text: 'Ideal for early starts. I’d love one more colour option.' },
  ],
}
const sizeGuide = {
  women: { columns: ['Bust', 'Waist', 'Hip'], rows: { XS: ['78–82', '60–64', '86–90'], S: ['83–87', '65–69', '91–95'], M: ['88–92', '70–74', '96–100'], L: ['93–98', '75–80', '101–106'], XL: ['99–104', '81–86', '107–112'] } },
  men: { columns: ['Chest', 'Waist', 'Hip'], rows: { XS: ['84–88', '70–74', '84–88'], S: ['89–94', '75–79', '89–94'], M: ['95–100', '80–85', '95–100'], L: ['101–107', '86–92', '101–107'], XL: ['108–114', '93–99', '108–114'] } },
} as const
const slugify = (value: string) => value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const productPath = (product: Product) => `#/products/${slugify(product.name)}`
const productHref = (product: Product, color?: string) => `${productPath(product)}${color && color !== product.colors[0] ? `?${new URLSearchParams({ colour: color })}` : ''}`
const findProduct = (slug: string) => products.find(p => slugify(p.name) === slug)
const catalog = (page: keyof typeof collections = 'shop', key = '', value = '') => `#/${page}${key ? `?${new URLSearchParams({ [key]: value })}` : ''}`
function getRoute() {
  const [path = '', query] = window.location.hash.slice(2).split('?')
  const filters = new URLSearchParams(query)
  const hash = window.location.hash
  if (path.startsWith('products/')) return { page: 'product' as const, slug: decodeURIComponent(path.slice('products/'.length)), filters, hash }
  const page: Page = path === 'men' || path === 'women' || path === 'shop' ? path : 'home'
  return { page, slug: '', filters, hash }
}
const money = (value: number) => `$${value.toLocaleString('en-US')}`
const shell = 'mx-auto w-full max-w-[1600px] px-5 sm:px-9 lg:px-16'
const eyebrow = 'text-[12px] font-semibold uppercase tracking-[.22em]'
const heading = 'font-display text-[clamp(2.75rem,5vw,5rem)] leading-[.96] tracking-[-.045em]'
const action = 'inline-flex min-h-12 items-center justify-center gap-3 px-6 text-sm font-semibold transition-colors'
const dark = `${action} bg-ink text-white hover:bg-[#243c68]`
const outline = `${action} border border-ink text-ink hover:bg-ink hover:text-white`
const iconButton = 'relative inline-flex size-11 shrink-0 items-center justify-center hover:bg-black/5'
const field = 'min-h-11 w-full border border-[#b4b1a8] bg-transparent px-3 text-sm'

function Icon({ name, size = 20 }: { name: string; size?: number }) {
  const paths: Record<string, ReactNode> = {
    search: <><circle cx="10.8" cy="10.8" r="6.3" /><path d="m16 16 4 4" /></>,
    account: <><circle cx="12" cy="7.5" r="3.25" /><path d="M5 20v-2a7 7 0 0 1 14 0v2" /></>,
    bag: <><path d="M5 8h14l1 12H4L5 8Z" /><path d="M9 9V6a3 3 0 0 1 6 0v3" /></>,
    arrow: <><path d="M4 12h15m-6-6 6 6-6 6" /></>,
    diagonal: <path d="M6 18 18 6M7 6h11v11" />,
    down: <path d="M12 4v15m-5-5 5 5 5-5" />,
    close: <path d="m6 6 12 12M18 6 6 18" />,
    menu: <path d="M4 8h16M4 16h16" />,
    plus: <path d="M12 5v14M5 12h14" />,
    minus: <path d="M5 12h14" />,
    chevron: <path d="m6 9 6 6 6-6" />,
  }
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>
}
function Photo({ name, alt, className = '', eager = false }: { name: string; alt: string; className?: string; eager?: boolean }) {
  const [failed, setFailed] = useState(false)
  return failed ? <div role="img" aria-label={alt || 'ON7 editorial'} className={`${className} grid place-items-center bg-[#c9c2b6] text-ink`}><span className="text-2xl font-semibold tracking-[-.11em]">ON7</span></div> :
    <img className={className} src={`${assets}${name}.webp`} alt={alt} loading={eager ? 'eager' : 'lazy'} onError={() => setFailed(true)} />
}
function Wordmark({ className = '' }: { className?: string }) {
  return <a href="#/" aria-label="ON7 home" className={`inline-flex min-h-11 items-center font-bold leading-none tracking-[-.115em] ${className}`}>ON7</a>
}
function Swatches({ product, value, setValue }: { product: Product; value: string; setValue: (v: string) => void }) {
  return <div className="flex flex-wrap" aria-label="Colours">{product.colors.map(color => (
    <button key={color} type="button" title={color} aria-label={color} aria-pressed={color === value} onClick={() => setValue(color)} className="grid size-11 place-items-center">
      <span className={`size-[18px] rounded-full border border-black/25 ${color === value ? 'ring-1 ring-ink ring-offset-[3px]' : ''}`} style={{ background: colors[color] }} />
    </button>
  ))}</div>
}
function ProductCard({ product }: { product: Product }) {
  const [color, setColor] = useState(product.colors[0])
  const href = productHref(product, color)
  return <article>
    <a href={href} className="group relative block aspect-[.84] w-full overflow-hidden bg-[#dedbd6]" aria-label={`View ${product.name}`}>
      <Photo name={`p${product.id}`} alt={product.name} className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.035]" />
      <span className="absolute top-3 left-3 bg-paper px-2.5 py-1.5 text-xs font-semibold">{product.edit === 'Bestsellers' ? 'Bestseller' : 'New'}</span>
      <span className="absolute right-3 bottom-3 grid size-11 place-items-center bg-paper text-ink"><Icon name="arrow" size={18} /></span>
    </a>
    <div className="mt-3 flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1 text-sm">
      <a href={href} className="min-h-11 py-2 font-semibold hover:underline">{product.name}</a><span>{money(product.price)}</span>
    </div>
    <p className="text-sm text-muted">{color}</p>
    <div className="-ml-3"><Swatches product={product} value={color} setValue={setColor} /></div>
  </article>
}

function Home({ fit }: { fit: () => void }) {
  const [edit, setEdit] = useState<Product['edit']>('Bestsellers')
  return <>
    <section className="relative isolate flex min-h-[555px] items-center overflow-hidden bg-[#262b30] text-white sm:min-h-[575px] lg:min-h-[600px]">
      <Photo name="hero" alt="Athlete in navy activewear ascending a concrete staircase" eager className="absolute inset-0 -z-20 h-full w-full object-cover object-[67%_center] sm:object-[60%_center] lg:object-center" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-black/80 via-black/45 to-transparent sm:from-black/60 sm:via-black/10" />
      <div className={`${shell} pt-3 pb-16 sm:pb-12`}>
        <p className={`${eyebrow} mb-6 flex items-center gap-3 text-[#eee9e0]`}><span className="h-px w-7 bg-current" /> The movement collection</p>
        <h1 className="font-display text-[clamp(3.25rem,13vw,5.5rem)] leading-[.82] tracking-[-.055em] lg:text-[clamp(5.5rem,8vw,8.15rem)]">Movement,<br /><em className="font-normal">Refined.</em></h1>
        <p className="mt-7 max-w-[340px] text-sm leading-relaxed text-[#fbf8f3] sm:text-base">Elevated essentials for the way you move.<br className="hidden sm:block" /> From first light to the last mile.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <a href={catalog()} className={`${action} bg-paper text-ink hover:bg-[#e5ded0]`}>Shop Collection <Icon name="arrow" size={17} /></a>
          <button onClick={fit} className={`${action} border border-white/80 text-white hover:bg-white hover:text-ink`}>Find Your Fit</button>
        </div>
      </div>
      <div className={`${shell} pointer-events-none absolute inset-x-0 bottom-3 flex items-center justify-between sm:bottom-4`}>
        <a href="#/activity" aria-label="Scroll to shop by activity" className="pointer-events-auto grid size-11 place-items-center border border-white/55 hover:bg-white hover:text-ink"><Icon name="down" size={17} /></a>
        <span className={`${eyebrow} hidden text-white sm:block`}>01 / The art of movement</span>
      </div>
    </section>
    <section id="activity" className={`${shell} scroll-mt-20 pt-15 pb-16 sm:pt-19 sm:pb-22`}>
      <div className="mb-7 flex flex-wrap items-end justify-between gap-x-6 gap-y-3 sm:mb-9">
        <div><p className={`${eyebrow} mb-3 text-muted`}>01 / The activity edit</p><h2 className={heading}>Shop by Activity</h2></div>
        <a href={catalog()} className="inline-flex min-h-11 items-center gap-3 border-b border-ink text-sm font-semibold">Explore all <Icon name="arrow" size={17} /></a>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-5">
        {activities.map(({ name, note }) => <a href={catalog('shop', 'activity', name)} key={name} className="group relative isolate flex aspect-[.8] items-end overflow-hidden bg-[#484645] p-4 text-white sm:aspect-[.82] sm:p-5">
          <Photo name={name.toLowerCase()} alt="" className="absolute inset-0 -z-20 h-full w-full object-cover transition duration-500 group-hover:scale-[1.045]" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/85 via-black/10 to-transparent" />
          <div className="w-full"><div className="flex items-center justify-between gap-1"><h3 className="font-display text-3xl leading-none sm:text-4xl">{name}</h3><Icon name="diagonal" size={17} /></div><p className="mt-1.5 text-sm leading-snug">{note}</p></div>
        </a>)}
      </div>
    </section>
    <section className="border-y border-line bg-[#eeeae3]">
      <div className={`${shell} py-15 sm:py-20`}>
        <p className={`${eyebrow} mb-3 text-muted`}>02 / Fit and sensation</p>
        <h2 className={heading}>Shop by Feel</h2>
        <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {feels.map(({ name, note, tone }, i) => <a href={catalog('shop', 'feel', name)} key={name} className={`${tone} group border border-transparent p-5 hover:border-ink sm:p-6`}><div className="mb-8 flex items-center justify-between"><span className={eyebrow}>0{i + 1}</span><Icon name="diagonal" size={18} /></div><h3 className="font-display text-3xl">{name}</h3><p className="mt-2 text-sm text-muted">{note}</p></a>)}
        </div>
      </div>
    </section>
    <section className={`${shell} py-16 sm:py-24`}>
      <div className="flex flex-wrap items-end justify-between gap-4"><div><p className={`${eyebrow} mb-3 text-muted`}>03 / The ON7 edit</p><h2 className={heading}>In Rotation</h2></div><a href={catalog()} className="inline-flex min-h-11 items-center gap-3 border-b border-ink text-sm font-semibold">Shop all <Icon name="arrow" size={17} /></a></div>
      <div className="mt-5 mb-6 flex gap-5" aria-label="Featured product selection">{(['Bestsellers', 'New Arrivals'] as const).map(value => <button key={value} aria-pressed={edit === value} onClick={() => setEdit(value)} className={`min-h-11 border-b text-sm font-semibold ${edit === value ? 'border-ink' : 'border-transparent text-muted hover:border-muted'}`}>{value}</button>)}</div>
      <div className="grid grid-cols-2 gap-x-3 gap-y-5 sm:gap-x-5 lg:grid-cols-4">{products.filter(p => p.edit === edit).slice(0, 4).map(product => <ProductCard key={product.id} product={product} />)}</div>
    </section>
    <section id="story" className="grid scroll-mt-19 bg-ink text-paper md:grid-cols-2">
      <Photo name="fabric" alt="Close-up of folds in midnight navy performance knit" className="h-full min-h-[270px] w-full object-cover" />
      <div className="flex flex-col items-start justify-center px-6 py-14 sm:px-14 lg:p-20"><p className={`${eyebrow} mb-4`}>04 / Our philosophy</p><h2 className={heading}>Function,<br /><em>felt.</em></h2><p className="mt-6 max-w-md text-base leading-relaxed">We start with the feel: stretch that follows the body, breathable knits that let air in, and seams that stay out of the way. We pare back the rest.</p><a href={catalog('shop', 'feel', 'Breathable')} className="mt-5 inline-flex min-h-11 items-center gap-3 border-b text-sm font-semibold">Explore breathable pieces <Icon name="arrow" size={17} /></a></div>
    </section>
    <section id="sustainability" className={`${shell} grid scroll-mt-19 items-center gap-8 py-16 md:grid-cols-2 sm:py-24`}>
      <div className="max-w-md"><p className={`${eyebrow} mb-4 text-muted`}>05 / A lighter footprint</p><h2 className={heading}>Designed to<br /><em>stay in rotation.</em></h2><p className="mt-6 text-base leading-relaxed text-muted">Our approach to sustainability starts with pieces you can wear often and style together. Wash cool, air dry and care for the layers you already own.</p></div>
      <Photo name="women" alt="ON7 navy training layers styled on a stone terrace" className="aspect-[1.28] w-full object-cover object-[center_45%]" />
    </section>
    <section className="border-y border-line bg-[#eeeae3]">
      <div className={`${shell} py-14 text-center sm:py-19`}><p className={`${eyebrow} mb-4 text-muted`}>06 / The fitting room</p><h2 className={heading}>Worn on repeat</h2>
        <div className="mt-9 grid gap-7 text-left md:grid-cols-3">{[
          ['“The Form leggings stay put through an entire class, and the waistband never digs in.”', 'Maya', 'Form High-Rise Legging'],
          ['“The tee is light enough for a run but has enough structure to wear the rest of the day.”', 'Daniel', 'Motion Training Tee'],
          ['“Clean enough for travel, comfortable enough for a long flight.”', 'Alex', 'Transit Tapered Jogger'],
        ].map(([quote, name, item]) => <figure key={name} className="border-t border-[#a8a195] pt-5"><p className="text-base tracking-[.2em]" aria-label="5 out of 5 stars">★★★★★</p><blockquote className="mt-3 font-display text-[26px] leading-tight">{quote}</blockquote><figcaption className="mt-4 text-sm text-muted">{name} · {item}</figcaption></figure>)}</div><p className="mt-7 text-sm text-muted">Illustrative reviews for this storefront preview.</p>
      </div>
    </section>
  </>
}

function Collection({ page, routeFilters }: { page: keyof typeof collections; routeFilters: URLSearchParams }) {
  const { heading: title, line, categories } = collections[page]
  const [filter, setFilter] = useState(() => Object.fromEntries(routeFilters))
  const [sort, setSort] = useState('Featured')
  const update = (key: string, value: string) => setFilter(old => {
    const next = { ...old }
    if (value) next[key] = value
    else delete next[key]
    return next
  })
  const listed = products.filter(p =>
    (page === 'shop' || p.group === page) &&
    (!filter.category || p.category === filter.category) &&
    (!filter.edit || p.edit === filter.edit) &&
    (!filter.size || p.sizes.includes(filter.size)) &&
    (!filter.colour || p.colors.includes(filter.colour)) &&
    (!filter.activity || p.activity.includes(filter.activity)) &&
    (!filter.feel || p.feel === filter.feel) &&
    (!filter.price || (filter.price === 'Under $100' ? p.price < 100 : p.price >= 100)),
  ).sort((a, b) => sort === 'Price: low to high' ? a.price - b.price : sort === 'Price: high to low' ? b.price - a.price : sort === 'Newest' ? Number(b.edit === 'New Arrivals') - Number(a.edit === 'New Arrivals') || b.id - a.id : a.id - b.id)
  const filterFields: [string, string, string[]][] = [
    ['size', 'Size', sizes], ['colour', 'Colour', Object.keys(colors)], ['price', 'Price', ['Under $100', '$100 and above']], ['activity', 'Activity', activities.map(a => a.name)], ['feel', 'Feel', feels.map(f => f.name)],
  ]
  return <>
    <section className={`relative isolate flex min-h-[330px] items-center overflow-hidden sm:min-h-[410px] ${page === 'shop' ? 'bg-ink' : 'bg-[#32383c]'} text-white`}>
      <Photo name={page === 'shop' ? 'fabric' : page} alt={page === 'shop' ? 'Dark navy fabric folds' : `ON7 ${page}’s editorial campaign`} eager className={`absolute inset-y-0 right-0 -z-20 h-full object-cover ${page === 'shop' ? 'w-full object-center' : 'w-full object-[center_44%] md:w-[70%]'}`} />
      <div className={`absolute inset-0 -z-10 bg-gradient-to-r ${page === 'shop' ? 'from-[#001237] via-[#001237]/60' : 'from-[#1a222a] via-[#1a222a]/55'} to-black/10`} />
      <div className={`${shell} py-10`}><p className={`${eyebrow} mb-4`}>ON7 / {page === 'shop' ? 'The complete edit' : 'The movement collection'}</p><h1 className="font-display text-[clamp(3.55rem,8vw,7.3rem)] leading-[.9] tracking-[-.055em]">{title}</h1><p className="mt-5 max-w-xs text-base sm:max-w-none">{line}</p></div>
    </section>
    <section className={`${shell} py-9 sm:py-13`}>
      <nav aria-label="Breadcrumb" className="mb-5 flex items-center gap-2 text-sm text-muted"><a href="#/" className="inline-flex min-h-11 items-center hover:underline">Home</a><span aria-hidden="true">/</span><span aria-current="page">{title}</span></nav>
      <div aria-label="Product categories" className="flex flex-wrap gap-2 border-b border-line pb-6">{['All', ...categories].map(category => <button key={category} aria-pressed={category === (filter.category || 'All')} onClick={() => update('category', category === 'All' ? '' : category)} className={`min-h-11 border px-3.5 text-sm ${category === (filter.category || 'All') ? 'border-ink bg-ink text-white' : 'border-line hover:border-ink'}`}>{category}</button>)}</div>
      <div aria-label="Product edits" className="mt-4 flex flex-wrap gap-x-6">{['All Products', 'New Arrivals', 'Bestsellers'].map(edit => <button key={edit} aria-pressed={edit === (filter.edit || 'All Products')} onClick={() => update('edit', edit === 'All Products' ? '' : edit)} className={`min-h-11 border-b text-sm font-semibold ${edit === (filter.edit || 'All Products') ? 'border-ink' : 'border-transparent text-muted hover:border-muted'}`}>{edit}</button>)}</div>
      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {filterFields.map(([key, label, options]) => <label key={key} className="grid gap-1.5 text-sm font-semibold">{label}<select className={`${field} font-normal`} value={filter[key] || ''} onChange={e => update(key, e.target.value)}><option value="">Any {label.toLowerCase()}</option>{options.map(option => <option key={option}>{option}</option>)}</select></label>)}
        <label className="grid gap-1.5 text-sm font-semibold">Sort by<select className={`${field} font-normal`} value={sort} onChange={e => setSort(e.target.value)}>{['Featured', 'Newest', 'Price: low to high', 'Price: high to low'].map(option => <option key={option}>{option}</option>)}</select></label>
      </div>
      <div className="my-4 flex min-h-11 items-center justify-between gap-3 text-sm"><p role="status" className="text-muted">{listed.length} {listed.length === 1 ? 'piece' : 'pieces'}</p>{Object.keys(filter).length > 0 && <button className="min-h-11 underline underline-offset-4" onClick={() => setFilter({})}>Clear filters</button>}</div>
      {listed.length > 0 ? <div className="grid grid-cols-2 gap-x-3 gap-y-7 sm:grid-cols-3 sm:gap-x-5 xl:grid-cols-4">{listed.map(product => <ProductCard key={product.id} product={product} />)}</div> : <div className="border border-line py-16 text-center"><p className="font-display text-3xl">No pieces match these filters.</p><button className={`${outline} mt-4`} onClick={() => setFilter({})}>Clear filters</button></div>}
    </section>
  </>
}

function Stars({ rating, size = 'text-sm' }: { rating: number; size?: string }) {
  return <span className={`${size} tracking-[.15em]`} aria-label={`${rating} out of 5 stars`}>{'★'.repeat(Math.round(rating))}<span className="text-line">{'★'.repeat(5 - Math.round(rating))}</span></span>
}

function ProductPage({ product, initialColor, add }: { product: Product; initialColor: string | null; add: (product: Product, color: string, size: string) => void }) {
  const [color, setColorState] = useState(initialColor && product.colors.includes(initialColor) ? initialColor : product.colors[0])
  const [size, setSize] = useState('')
  const [image, setImage] = useState(0)
  const [guideOpen, setGuideOpen] = useState(false)
  const guide = useRef<HTMLDetailsElement>(null)
  const collection = collections[product.group]
  const { fabric, details } = fabrics[product.feel]
  const reviews = reviewsByFeel[product.feel]
  const average = reviews.reduce((total, r) => total + r.rating, 0) / reviews.length
  const chart = sizeGuide[product.group]
  const gallery = [
    { name: `p${product.id}`, alt: `${product.name} in ${product.colors[0]}` },
    { name: 'fabric', alt: 'Close-up of ON7 performance knit' },
    { name: product.activity[0].toLowerCase(), alt: `ON7 ${product.activity[0].toLowerCase()} editorial` },
    { name: product.group, alt: `ON7 ${product.group}’s editorial` },
  ]
  const related = products
    .filter(p => p.id !== product.id)
    .map(p => ({ p, score: (p.group === product.group ? 2 : 0) + (p.category === product.category ? 2 : 0) + (p.feel === product.feel ? 1 : 0) + p.activity.filter(a => product.activity.includes(a)).length }))
    .sort((a, b) => b.score - a.score || a.p.id - b.p.id)
    .slice(0, 4)
    .map(({ p }) => p)
  // Keep the selected colour in the URL so the page can be shared or bookmarked as-is, without adding history entries.
  const setColor = (next: string) => {
    setColorState(next)
    history.replaceState(null, '', productHref(product, next))
  }
  const openGuide = () => {
    setGuideOpen(true)
    requestAnimationFrame(() => guide.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
  }
  return <>
    <section className={`${shell} pt-4 pb-14 sm:pb-20`}>
      <nav aria-label="Breadcrumb" className="mb-4 flex flex-wrap items-center gap-x-2 text-sm text-muted">
        <a href="#/" className="inline-flex min-h-11 items-center hover:underline">Home</a><span aria-hidden="true">/</span>
        <a href={catalog(product.group)} className="inline-flex min-h-11 items-center hover:underline">{collection.heading}</a><span aria-hidden="true">/</span>
        <a href={catalog(product.group, 'category', product.category)} className="inline-flex min-h-11 items-center hover:underline">{product.category}</a><span aria-hidden="true">/</span>
        <span aria-current="page" className="text-ink">{product.name}</span>
      </nav>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-14">
        <div className="flex min-w-0 flex-col-reverse gap-3 sm:flex-row">
          <div className="flex gap-2 overflow-x-auto sm:w-20 sm:flex-col sm:overflow-visible" aria-label="Product images">
            {gallery.map((img, i) => <button key={img.name} type="button" onClick={() => setImage(i)} aria-label={`Show image ${i + 1}: ${img.alt}`} aria-pressed={image === i} className={`aspect-[.84] w-16 shrink-0 overflow-hidden border sm:w-full ${image === i ? 'border-ink' : 'border-transparent opacity-75 hover:opacity-100'}`}>
              <Photo name={img.name} alt="" className="h-full w-full object-cover" />
            </button>)}
          </div>
          <div className="relative flex-1 overflow-hidden bg-[#dedbd6]">
            <Photo key={gallery[image].name} name={gallery[image].name} alt={gallery[image].alt} eager className="aspect-[.84] h-full w-full object-cover" />
            <span className="absolute top-3 left-3 bg-paper px-2.5 py-1.5 text-xs font-semibold">{product.edit === 'Bestsellers' ? 'Bestseller' : 'New'}</span>
          </div>
        </div>
        <div className="lg:sticky lg:top-[100px] lg:self-start">
          <p className={`${eyebrow} text-muted`}>{product.category} · {product.feel}</p>
          <h1 className="mt-3 font-display text-[clamp(2.5rem,4.5vw,4rem)] leading-[.98] tracking-[-.04em]">{product.name}</h1>
          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1">
            <p className="text-xl font-semibold">{money(product.price)}</p>
            <a href="#reviews" onClick={e => { e.preventDefault(); document.getElementById('reviews')?.scrollIntoView({ behavior: 'smooth' }) }} className="inline-flex min-h-11 items-center gap-2 text-sm hover:underline"><Stars rating={average} /> {reviews.length} reviews</a>
          </div>
          <p className="mt-4 text-base leading-relaxed text-muted">{product.description}</p>

          <p className="mt-7 text-sm font-semibold">Colour: <span className="font-normal">{color}</span></p>
          <div className="-ml-3"><Swatches product={product} value={color} setValue={setColor} /></div>
          {color !== product.colors[0] && <p className="text-sm text-muted">Images show {product.colors[0]}.</p>}

          <fieldset className="mt-5">
            <div className="mb-2 flex items-center justify-between gap-3">
              <legend className="float-left text-sm font-semibold">Size{size ? `: ${size}` : ''}</legend>
              <button type="button" onClick={openGuide} className="min-h-11 text-sm underline underline-offset-4">Size guide</button>
            </div>
            <div className="clear-both flex flex-wrap gap-2">{product.sizes.map(s => <button key={s} type="button" aria-pressed={size === s} onClick={() => setSize(s)} className={`h-12 min-w-14 border px-3 text-sm ${size === s ? 'border-ink bg-ink text-white' : 'border-line hover:border-ink'}`}>{s}</button>)}</div>
          </fieldset>
          <button onClick={() => add(product, color, size)} disabled={!size} className={`${dark} mt-6 w-full disabled:bg-[#dedbd4] disabled:text-muted`}>{size ? 'Add to bag' : 'Select a size'} <Icon name="bag" size={18} /></button>
          <p className="mt-3 text-sm text-muted">Demo store: checkout is not available.</p>

          <div className="mt-8 border-t border-line">
            <details className="group border-b border-line" open>
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between text-sm font-semibold">Description <Icon name="chevron" size={16} /></summary>
              <div className="pb-5 text-sm leading-relaxed text-muted"><p>{product.description}</p><p className="mt-3">Made for {product.activity.join(' and ').toLowerCase()}, with a {product.feel.toLowerCase()} feel.</p></div>
            </details>
            <details className="group border-b border-line">
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between text-sm font-semibold">Fabric & technical details <Icon name="chevron" size={16} /></summary>
              <div className="pb-5 text-sm leading-relaxed text-muted"><p className="font-semibold text-ink">{fabric}</p><ul className="mt-3 list-disc space-y-1 pl-5">{details.map(d => <li key={d}>{d}</li>)}</ul><p className="mt-3"><span className="font-semibold text-ink">Care:</span> {care}</p></div>
            </details>
            <details ref={guide} className="group scroll-mt-24 border-b border-line" open={guideOpen} onToggle={e => setGuideOpen(e.currentTarget.open)}>
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between text-sm font-semibold">Size guide <Icon name="chevron" size={16} /></summary>
              <div className="pb-5">
                <p className="mb-3 text-sm text-muted">Body measurements in centimetres. Between sizes? Size up for a more relaxed fit.</p>
                <div className="overflow-x-auto"><table className="w-full text-left text-sm">
                  <thead><tr className="border-b border-line"><th scope="col" className="py-2 pr-3 font-semibold">Size</th>{chart.columns.map(c => <th key={c} scope="col" className="py-2 pr-3 font-semibold">{c}</th>)}</tr></thead>
                  <tbody>{product.sizes.map(s => <tr key={s} className={`border-b border-line/60 ${s === size ? 'bg-[#eeeae3]' : ''}`}><th scope="row" className="py-2 pr-3 font-semibold">{s}</th>{chart.rows[s as keyof typeof chart.rows].map((v, i) => <td key={i} className="py-2 pr-3 text-muted">{v}</td>)}</tr>)}</tbody>
                </table></div>
              </div>
            </details>
          </div>
        </div>
      </div>
    </section>

    <section id="reviews" className="scroll-mt-20 border-y border-line bg-[#eeeae3]">
      <div className={`${shell} py-14 sm:py-18`}>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div><p className={`${eyebrow} mb-3 text-muted`}>Customer reviews</p><h2 className={heading}>Worn on repeat</h2></div>
          <p className="flex items-center gap-3 text-sm"><span className="font-display text-4xl">{average.toFixed(1)}</span><span><Stars rating={average} /><br /><span className="text-muted">{reviews.length} reviews</span></span></p>
        </div>
        <div className="mt-8 grid gap-7 md:grid-cols-2">{reviews.map(r => <figure key={r.name} className="border-t border-[#a8a195] pt-5">
          <Stars rating={r.rating} size="text-base" />
          <p className="mt-3 font-semibold">{r.title}</p>
          <blockquote className="mt-2 font-display text-[24px] leading-tight">“{r.text}”</blockquote>
          <figcaption className="mt-4 text-sm text-muted">{r.name} · Verified style: {product.colors[0]}</figcaption>
        </figure>)}</div>
        <p className="mt-7 text-sm text-muted">Illustrative reviews for this storefront preview.</p>
      </div>
    </section>

    <section className={`${shell} py-16 sm:py-22`}>
      <div className="flex flex-wrap items-end justify-between gap-4"><div><p className={`${eyebrow} mb-3 text-muted`}>Pairs well with</p><h2 className={heading}>You May Also Like</h2></div><a href={catalog(product.group)} className="inline-flex min-h-11 items-center gap-3 border-b border-ink text-sm font-semibold">Shop {product.group === 'men' ? 'men' : 'women'} <Icon name="arrow" size={17} /></a></div>
      <div className="mt-8 grid grid-cols-2 gap-x-3 gap-y-5 sm:gap-x-5 lg:grid-cols-4">{related.map(p => <ProductCard key={p.id} product={p} />)}</div>
    </section>
  </>
}

function ProductNotFound() {
  return <section className={`${shell} py-24 text-center`}>
    <p className={`${eyebrow} mb-4 text-muted`}>Not found</p>
    <h1 className={heading}>We couldn’t find that piece.</h1>
    <p className="mt-4 text-muted">It may have sold out or moved. Explore the full collection instead.</p>
    <a href={catalog()} className={`${dark} mt-7`}>Shop all <Icon name="arrow" size={17} /></a>
  </section>
}

function Footer() {
  const [subscribed, setSubscribed] = useState(false)
  function newsletter(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setSubscribed(true)
  }
  return <footer className="bg-ink text-paper">
    <div className={`${shell} grid gap-9 py-13 sm:py-17 lg:grid-cols-[1.35fr_1fr]`}>
      <div><p className={`${eyebrow} mb-3`}>The ON7 letter</p><h2 className="font-display text-5xl leading-none tracking-tight">Between movements.</h2><p className="mt-4 text-sm text-[#eee9e0]">New collections, fabric notes and stories from the studio.</p>
        {subscribed ? <p role="status" className="mt-5 border border-white/50 p-3 text-sm">Thanks for trying the signup. Your email wasn’t saved or sent.</p> : <form onSubmit={newsletter} className="mt-5 flex max-w-lg flex-wrap gap-2"><label className="min-w-[170px] flex-1"><span className="sr-only">Email address</span><input className="min-h-12 w-full border border-white/65 px-3 text-sm placeholder:text-[#e0dcd3]" type="email" autoComplete="email" placeholder="Email address" required /></label><button className={`${action} bg-paper text-ink hover:bg-[#e5ded0]`}>Sign up <Icon name="arrow" size={17} /></button><p className="w-full text-sm text-[#eee9e0]">Preview only. Email addresses aren’t stored.</p></form>}
      </div>
      <div className="grid grid-cols-2 gap-5 lg:justify-self-end lg:gap-20">
        <div><h3 className={`${eyebrow} mb-2`}>Shop</h3>{[['Shop All', catalog()], ['Men', catalog('men')], ['Women', catalog('women')], ['Activities', '#/activity']].map(([name, href]) => <a href={href} key={name} className="flex min-h-11 items-center text-sm hover:underline">{name}</a>)}</div>
        <div><h3 className={`${eyebrow} mb-2`}>Discover</h3>{[['Our Story', '#/story'], ['Sustainability', '#/sustainability'], ['New Arrivals', catalog('shop', 'edit', 'New Arrivals')], ['Bestsellers', catalog('shop', 'edit', 'Bestsellers')]].map(([name, href]) => <a href={href} key={name} className="flex min-h-11 items-center text-sm hover:underline">{name}</a>)}</div>
      </div>
    </div>
    <div className="border-t border-white/25"><div className={`${shell} flex flex-wrap items-center justify-between gap-3 py-5`}><Wordmark className="text-4xl" /><p className="text-sm text-[#eee9e0]">© {new Date().getFullYear()} ON7 · Storefront preview</p></div></div>
  </footer>
}

type Panel = 'search' | 'account' | 'bag' | 'fit' | 'menu' | 'activities'
type BagItem = { product: Product; color: string; size: string; qty: number }
const bagKey = (i: Pick<BagItem, 'product' | 'color' | 'size'>) => `${i.product.id}/${i.color}/${i.size}`
const navigation = [['Shop', catalog()], ['Men', catalog('men')], ['Women', catalog('women')], ['Activities', '#/activity'], ['Our Story', '#/story']]

export default function App() {
  const [route, setRoute] = useState(getRoute)
  const [panel, setPanel] = useState<Panel | null>(null)
  const [search, setSearch] = useState('')
  const [fit, setFit] = useState(feels[0].name)
  const [bag, setBag] = useState<BagItem[]>([])
  const dialog = useRef<HTMLDialogElement>(null)
  const panelContent = useRef<HTMLDivElement>(null)
  const label = { search: 'Search ON7', account: 'Your account', bag: 'Shopping bag', fit: 'Find your fit', menu: 'Explore ON7', activities: 'Shop by Activity' }
  useEffect(() => {
    const onHash = () => { setRoute(getRoute()); setPanel(null) }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])
  useEffect(() => {
    const section = route.hash.slice(2)
    if (route.page === 'home' && ['activity', 'story', 'sustainability'].includes(section)) document.getElementById(section)?.scrollIntoView()
    else window.scrollTo(0, 0)
    if (route.page === 'product') {
      const current = findProduct(route.slug)
      document.title = current ? `${current.name} — ON7` : 'Product not found — ON7'
    } else document.title = route.page === 'home' ? 'ON7 — Movement, Refined.' : `${collections[route.page].heading} — ON7`
  }, [route])
  useEffect(() => {
    const el = dialog.current
    if (panel && el) {
      if (!el.open) el.showModal()
      panelContent.current?.scrollTo(0, 0)
      el.querySelector<HTMLElement>(panel === 'search' ? '#catalog-search' : '#dialog-heading')?.focus()
    } else if (el?.open) el.close()
  }, [panel])
  const add = (product: Product, color: string, size: string) => {
    if (!size) return
    const item = { product, color, size, qty: 1 }
    setBag(old => old.some(i => bagKey(i) === bagKey(item)) ? old.map(i => bagKey(i) === bagKey(item) ? { ...i, qty: i.qty + 1 } : i) : [...old, item])
    setPanel('bag')
  }
  const quantity = bag.reduce((total, item) => total + item.qty, 0)
  const searchValue = search.trim().toLowerCase()
  const matches = products.filter(p => {
    const terms = `${p.name} ${p.category} ${p.activity.join(' ')} ${p.colors.join(' ')} ${p.feel}`.toLowerCase()
    return searchValue.split(/\s+/).every(term => terms.includes(term) || term === p.group || term === `${p.group}s`)
  })
  return <>
    <a href="#main" onClick={e => { e.preventDefault(); document.getElementById('main')?.focus() }} className="sr-only z-50 bg-paper p-4 text-sm font-semibold focus:not-sr-only focus:fixed focus:top-2 focus:left-2">Skip to content</a>
    <header className="sticky top-0 z-20 border-b border-line bg-paper">
      <div className={`${shell} grid h-[70px] grid-cols-[1fr_auto_1fr] items-center sm:h-[74px]`}>
        <div className="flex items-center"><Wordmark className="text-[37px] sm:text-[42px]" /></div>
        <nav className="hidden items-center gap-7 md:flex lg:gap-9" aria-label="Main navigation">
          {navigation.map(([name, href]) => name === 'Activities' ? <button key={name} className="flex min-h-11 items-center gap-1 text-sm font-semibold hover:underline hover:underline-offset-5" onClick={() => setPanel('activities')} aria-haspopup="dialog">Activities <Icon name="chevron" size={13} /></button> : <a key={name} href={href} aria-current={route.hash.split('?')[0] === href ? 'page' : undefined} className={`inline-flex min-h-11 items-center text-sm font-semibold hover:underline underline-offset-5 ${route.hash.split('?')[0] === href ? 'underline' : ''}`}>{name}</a>)}
        </nav>
        <span className="md:hidden" />
        <div className="flex justify-end">
          <button className={iconButton} aria-label="Open search" onClick={() => { setSearch(''); setPanel('search') }}><Icon name="search" /></button>
          <button className={iconButton} aria-label="Account" onClick={() => setPanel('account')}><Icon name="account" /></button>
          <button className={iconButton} aria-label={`Shopping bag, ${quantity} ${quantity === 1 ? 'item' : 'items'}`} onClick={() => setPanel('bag')}><Icon name="bag" /><span className="absolute top-0.5 right-0 grid min-h-4 min-w-4 place-items-center rounded-full bg-ink px-[3px] text-xs leading-none text-white">{quantity}</span></button>
          <button className={`${iconButton} md:hidden`} aria-label="Open menu" onClick={() => setPanel('menu')}><Icon name="menu" /></button>
        </div>
      </div>
    </header>
    <main id="main" tabIndex={-1}>{route.page === 'product' ? (() => {
      const current = findProduct(route.slug)
      return current ? <ProductPage key={current.id} product={current} initialColor={route.filters.get('colour')} add={add} /> : <ProductNotFound />
    })() : route.page === 'home' ? <Home fit={() => setPanel('fit')} /> : <Collection key={route.hash} page={route.page} routeFilters={route.filters} />}</main>
    <Footer />
    <dialog ref={dialog} aria-labelledby="dialog-heading" onClose={() => setPanel(null)} onClick={e => { if (e.target === e.currentTarget) setPanel(null) }} className="fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-full max-w-[510px] border-l border-line bg-paper text-ink backdrop:bg-[#111827]/55">
      {panel && <div className="flex h-full flex-col">
        <div className="flex min-h-[76px] shrink-0 items-center justify-between gap-3 border-b border-line px-5 sm:px-7"><h2 id="dialog-heading" tabIndex={-1} className="font-display text-4xl leading-none">{label[panel]}</h2><button onClick={() => setPanel(null)} className={iconButton} aria-label="Close dialog"><Icon name="close" /></button></div>
        <div ref={panelContent} className="min-h-0 flex-1 overflow-y-auto px-5 py-6 sm:px-7">
          {panel === 'search' && <><label className="grid gap-2 text-sm font-semibold">Search the collection<input id="catalog-search" className={field} type="search" value={search} onChange={e => setSearch(e.target.value)} placeholder="Try leggings, navy or running" /></label><p role="status" className="mt-5 mb-2 text-sm text-muted">{searchValue ? `${matches.length} ${matches.length === 1 ? 'result' : 'results'}` : 'Popular pieces'}</p><div>{(searchValue ? matches : products.slice(0, 4)).map(p => <a key={p.id} href={productHref(p)} onClick={() => setPanel(null)} className="flex w-full items-center gap-4 border-b border-line py-3 text-left hover:bg-[#eeeae3]"><Photo name={`p${p.id}`} alt="" className="size-15 object-cover" /><span className="flex-1 text-sm font-semibold">{p.name}</span><span className="text-sm">{money(p.price)}</span><Icon name="arrow" size={17} /></a>)}</div></>}
          {panel === 'account' && <><p className="font-display text-3xl">Welcome to ON7.</p><p className="mt-3 text-sm leading-relaxed text-muted">This storefront preview doesn’t create accounts or save order history. You can browse the entire collection and try the shopping bag without signing in.</p><a href={catalog()} onClick={() => setPanel(null)} className={`${dark} mt-6`}>Explore the collection <Icon name="arrow" size={17} /></a></>}
          {panel === 'bag' && (bag.length === 0 ? <><p className="font-display text-3xl">Your bag is empty.</p><a href={catalog()} onClick={() => setPanel(null)} className={`${dark} mt-5`}>Shop the collection <Icon name="arrow" size={17} /></a></> : <>
            <ul>{bag.map(item => <li key={bagKey(item)} className="flex gap-4 border-b border-line py-4"><Photo name={`p${item.product.id}`} alt="" className="h-25 w-20 shrink-0 object-cover" /><div className="flex-1"><div className="flex justify-between gap-2 text-sm font-semibold"><span>{item.product.name}</span><span>{money(item.product.price * item.qty)}</span></div><p className="mt-1 text-sm text-muted">{item.color} / {item.size}</p><div className="flex items-center gap-1"><button className={iconButton} aria-label={`Decrease quantity of ${item.product.name}`} onClick={() => setBag(old => old.map(i => bagKey(i) === bagKey(item) ? { ...i, qty: i.qty - 1 } : i).filter(i => i.qty > 0))}><Icon name="minus" size={17} /></button><span className="text-sm" aria-label="Quantity">{item.qty}</span><button className={iconButton} aria-label={`Increase quantity of ${item.product.name}`} onClick={() => setBag(old => old.map(i => bagKey(i) === bagKey(item) ? { ...i, qty: i.qty + 1 } : i))}><Icon name="plus" size={17} /></button><button className="ml-auto min-h-11 text-sm underline" onClick={() => setBag(old => old.filter(i => bagKey(i) !== bagKey(item)))}>Remove</button></div></div></li>)}</ul>
            <div className="mt-6 flex justify-between font-semibold"><span>Subtotal</span><span>{money(bag.reduce((total, item) => total + item.qty * item.product.price, 0))}</span></div>
            <p className="mt-4 text-sm leading-relaxed text-muted">This is a demo bag. It resets when you reload, and checkout is not available.</p><button className={`${outline} mt-5 w-full`} onClick={() => setPanel(null)}>Continue browsing</button>
          </>)}
          {panel === 'fit' && <><p className="mb-5 text-base text-muted">Start with how you want your clothes to feel.</p><fieldset className="grid gap-2"><legend className="sr-only">Preferred feel</legend>{feels.map(({ name, note }) => <label key={name} className={`flex min-h-15 items-center gap-3 border px-3 py-2.5 ${fit === name ? 'border-ink bg-[#eeeae3]' : 'border-line'}`}><input className="size-5 shrink-0 accent-ink" type="radio" name="fit" checked={fit === name} onChange={() => setFit(name)} /><span><strong className="block text-sm">{name}</strong><span className="text-sm text-muted">{note}</span></span></label>)}</fieldset><a href={catalog('shop', 'feel', fit)} onClick={() => setPanel(null)} className={`${dark} mt-6 w-full`}>Show matching pieces <Icon name="arrow" size={17} /></a></>}
          {panel === 'menu' && <nav aria-label="Mobile navigation">{navigation.map(([name, href]) => <a key={name} href={href} onClick={() => setPanel(null)} className="flex min-h-15 items-center justify-between border-b border-line font-display text-3xl">{name}<Icon name="arrow" size={18} /></a>)}</nav>}
          {panel === 'activities' && <><div className="grid grid-cols-2 gap-3">{activities.map(({ name }) => <a key={name} href={catalog('shop', 'activity', name)} onClick={() => setPanel(null)} className="group relative isolate flex min-h-28 items-end overflow-hidden bg-[#414042] p-3 text-white"><Photo name={name.toLowerCase()} alt="" className="absolute inset-0 -z-20 h-full w-full object-cover transition group-hover:scale-105" /><div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/85 to-transparent" /><span className="font-display text-3xl">{name}</span></a>)}</div><a href="#/activity" onClick={() => setPanel(null)} className="mt-3 inline-flex min-h-11 items-center gap-2 text-sm font-semibold underline">See the activity edit <Icon name="arrow" size={17} /></a></>}
        </div>
      </div>}
    </dialog>
  </>
}
