import { useEffect } from 'react'
import { NAME } from '../../shared/brand.js'

export const useTitle = (title) => useEffect(() => { document.title = title ? `${title}, ${NAME}` : NAME }, [title])
