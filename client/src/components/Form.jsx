import { useId, useState } from 'react'

/** Sends a form and shows what went wrong next to the right input. */
export function useForm(start, send) {
  const [values, setValues] = useState(start)
  const [state, setState] = useState({ busy: false, message: '', fields: {}, done: false })
  const set = (name, value) => { setValues((now) => ({ ...now, [name]: value })); setState((now) => ({ ...now, done: false, message: '', fields: { ...now.fields, [name]: undefined } })) }
  const submit = async (event) => {
    event.preventDefault()
    const form = event.currentTarget
    setState({ busy: true, message: '', fields: {}, done: false })
    try { await send(values); setState({ busy: false, message: '', fields: {}, done: true }) } catch (error) {
      setState({ busy: false, message: error.message, fields: error.fields ?? {}, done: false })
      window.requestAnimationFrame(() => form.querySelector('[aria-invalid="true"]')?.focus())
    }
  }
  const bind = (name) => ({ name, value: values[name] ?? '', problem: state.fields[name], onChange: (value) => set(name, value) })
  return { values, setValues, set, submit, bind, ...state }
}

export function Field({ label, hint, problem, value, onChange, options, lines, ...rest }) {
  const id = useId()
  const props = { id, value, onChange: (event) => onChange(event.target.value), 'aria-invalid': problem ? true : undefined, 'aria-describedby': problem || hint ? `${id}-note` : undefined, ...rest }
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {options ? <select {...props}><option value="" disabled>Choose</option>{options.map((option) => <option key={option}>{option}</option>)}</select>
        : lines ? <textarea rows={lines} {...props} /> : <input type="text" {...props} />}
      {(problem || hint) && <p id={`${id}-note`} className={problem ? 'wrong' : 'hint'}>{problem ?? hint}</p>}
    </div>
  )
}

export function AddressFields({ form, countries }) {
  return (
    <>
      <Field label="Full name" autoComplete="name" {...form.bind('recipient')} />
      <Field label="Street and number" autoComplete="street-address" {...form.bind('line1')} />
      <div className="two">
        <Field label="Postal code" autoComplete="postal-code" {...form.bind('postalCode')} />
        <Field label="City" autoComplete="address-level2" {...form.bind('city')} />
      </div>
      <Field label="Country" autoComplete="country-name" options={countries} {...form.bind('country')} />
    </>
  )
}
