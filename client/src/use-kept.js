import { useEffect, useState } from 'react'

const START = 'online-store-'
/** State that is still there after a refresh. */
export function useKept(name, start) {
  const [value, setValue] = useState(() => { try { return JSON.parse(window.localStorage.getItem(START + name)) ?? start } catch { return start } })
  useEffect(() => { try { window.localStorage.setItem(START + name, JSON.stringify(value)) } catch { /* storage can be blocked */ } }, [name, value])
  return [value, setValue]
}
export const forget = () => { for (const name of Object.keys(window.localStorage)) if (name.startsWith(START)) window.localStorage.removeItem(name) }
