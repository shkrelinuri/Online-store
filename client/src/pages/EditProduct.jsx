import { useEffect, useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { CATEGORIES, FITS, GARMENTS, PEOPLE, variantId } from '../../../shared/catalog.js'
import { api } from '../api/index.js'
import { Field, useForm } from '../components/Form.jsx'
import { Garment } from '../components/Garment.jsx'
import { Nothing } from '../components/Nothing.jsx'
import { Picture } from '../components/Picture.jsx'
import { useShop } from '../shop-context.jsx'
import { useTitle } from '../use-title.js'

const NEW = { name: '', description: '', category: 'Tops', garment: 'shirt', image: '', label: '', who: 'Women', fit: 'True to size', was: '', price: '', colors: [{ name: 'Sky', hex: '#a9c6df' }], sizes: 'XS, S, M, L, XL', stock: {}, details: '', active: true }
const toForm = (product) => ({ ...product, image: product.image ?? '', label: product.label ?? '', who: product.who ?? 'Unisex', fit: product.fit ?? 'True to size', was: product.was ? String(product.was / 100) : '', price: String(product.price / 100), sizes: product.sizes.join(', '), details: (product.details ?? []).join('\n') })
const sizesOf = (text) => text.split(',').map((size) => size.trim()).filter(Boolean)

export default function EditProduct() {
  const { slug } = useParams()
  const { user, products } = useShop()
  useTitle(slug ? 'Edit a piece' : 'Add a piece')
  if (user === undefined || !products) return <p className="page" role="status">Loading</p>
  if (user?.role !== 'owner') return <Navigate to={user ? '/account' : '/sign-in'} replace />
  const product = slug && products.find((item) => item.slug === slug)
  if (slug && !product) return <Nothing title="This piece does not exist" />
  return <Editor product={product} />
}

function Editor({ product }) {
  const { loadProducts } = useShop()
  const navigate = useNavigate()
  const [look, setLook] = useState(0)
  // What the owner saw when the page opened, so sales in the meantime are not overwritten.
  const [seen, setSeen] = useState(product?.stock)
  const form = useForm(product ? toForm(product) : NEW, async (values) => {
    const cents = (value) => Math.round(Number(String(value).replace(',', '.')) * 100)
    const input = { ...values, price: cents(values.price), was: cents(values.was), sizes: sizesOf(values.sizes), details: values.details.split('\n'), seen }
    const saved = await (product ? api.changeProduct(product.slug, input) : api.addProduct(input))
    await loadProducts()
    if (!product) navigate(`/owner/${saved.slug}`, { replace: true })
    else { setSeen(saved.stock); form.setValues(toForm(saved)) }
  })
  const { values, set } = form
  const sizes = sizesOf(values.sizes)
  useEffect(() => { if (look >= values.colors.length) setLook(0) }, [look, values.colors.length])
  const setColor = (index, change) => set('colors', values.colors.map((color, other) => {
    if (other !== index) return color
    return { ...color, ...change }
  }))
  /** A renamed colour keeps its stock. */
  const rename = (index, name) => {
    const old = values.colors[index].name
    const stock = { ...values.stock }
    for (const size of sizes) { const [from, to] = [variantId(old, size), variantId(name, size)]; if (from !== to && from in stock) { stock[to] = stock[from]; delete stock[from] } }
    form.setValues((now) => ({ ...now, stock }))
    setColor(index, { name })
  }
  return (
    <form className="page editor" onSubmit={form.submit} noValidate>
      <div className="head"><h1>{product ? product.name : 'A new piece'}</h1><Link to="/owner?tab=pieces">Back to all pieces</Link></div>
      <div className="editor-look">
        <div className="frame"><Picture item={{ image: values.image.startsWith('https://') ? values.image : '', garment: values.garment }} color={values.colors[look]?.hex ?? '#a9c6df'} eager /></div>
        <Field label="Link to a photo" type="url" hint="Leave it empty to use the drawing." {...form.bind('image')} />
        <fieldset className="shapes"><legend>Drawing, for when there is no photo</legend>{GARMENTS.map((shape) => <label key={shape} title={shape}><input type="radio" name="garment" value={shape} checked={values.garment === shape} onChange={() => set('garment', shape)} aria-label={shape} />{shape === 'none' ? <span className="no-shape">None</span> : <Garment shape={shape} color={values.colors[look]?.hex ?? '#a9c6df'} />}</label>)}</fieldset>
      </div>
      <div className="editor-fields">
        <Field label="Name" {...form.bind('name')} />
        <Field label="Description" lines={3} {...form.bind('description')} />
        <Field label="Details, one on each line" lines={3} hint="Material, length, washing." {...form.bind('details')} />
        <div className="two"><Field label="Price in dollars" inputMode="decimal" {...form.bind('price')} /><Field label="Category" options={CATEGORIES} {...form.bind('category')} /></div>
        <div className="two"><Field label="Price before the sale" inputMode="decimal" hint="Leave it empty when there is no sale." {...form.bind('was')} /><Field label="For" options={PEOPLE} {...form.bind('who')} /></div>
        <Field label="Fit" options={FITS} {...form.bind('fit')} />
        <Field label="Label on the photo" hint="Such as Bestseller. New arrival also puts it under New arrivals." {...form.bind('label')} />
        <fieldset className="colors">
          <legend>Colours</legend>
          {values.colors.map((color, index) => (
            <div key={index}>
              <input type="color" aria-label={`Colour ${index + 1}`} value={color.hex} onFocus={() => setLook(index)} onChange={(event) => { setLook(index); setColor(index, { hex: event.target.value }) }} />
              <input type="text" aria-label={`Name of colour ${index + 1}`} value={color.name} onFocus={() => setLook(index)} onChange={(event) => rename(index, event.target.value)} />
              {values.colors.length > 1 && <button type="button" className="link" onClick={() => set('colors', values.colors.filter((_, other) => other !== index))}>Remove</button>}
            </div>
          ))}
          {form.fields.colors && <p className="wrong">{form.fields.colors}</p>}
          {values.colors.length < 8 && <button type="button" className="link" onClick={() => { setLook(values.colors.length); set('colors', [...values.colors, { name: '', hex: '#8c2f4b' }]) }}>Add a colour</button>}
        </fieldset>
        <Field label="Sizes, with commas between them" {...form.bind('sizes')} />
        {sizes.length > 0 && (
          <div className="table"><table className="counts">
            <caption>Pieces in stock</caption>
            <thead><tr><td />{sizes.map((size) => <th key={size} scope="col">{size}</th>)}</tr></thead>
            <tbody>{values.colors.map((color, row) => <tr key={row}><th scope="row"><i style={{ background: color.hex }} />{color.name || 'No name yet'}</th>{sizes.map((size) => { const id = variantId(color.name, size); return <td key={size}><input type="number" min="0" max="9999" aria-label={`${color.name}, ${size}`} value={values.stock[id] ?? 0} onChange={(event) => set('stock', { ...values.stock, [id]: event.target.value === '' ? '' : Number(event.target.value) })} /></td> })}</tr>)}</tbody>
          </table></div>
        )}
        {form.fields.stock && <p className="wrong">{form.fields.stock}</p>}
        <label className="check"><input type="checkbox" checked={values.active} onChange={(event) => set('active', event.target.checked)} />Show it in the shop</label>
        {form.message && <p className="notice" role="alert">{form.message}</p>}
        <div className="row"><button type="submit" className="main" disabled={form.busy}>{product ? 'Save changes' : 'Add to the shop'}</button>{form.done && <span className="saved" role="status">Saved</span>}{product && <Link to={`/shop/${product.slug}`}>See it in the shop</Link>}</div>
      </div>
    </form>
  )
}
