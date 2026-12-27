import { useEffect } from 'react'

export const useTitle = (title) => useEffect(() => { document.title = title ? `${title}, North / Form` : 'North / Form' }, [title])
