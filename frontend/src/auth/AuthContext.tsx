import { createContext, useContext, useEffect, useState } from 'react'

type AuthCtx = {
    token: string | null
    setToken: (t: string | null) => void
}
const Ctx = createContext<AuthCtx>({ token: null, setToken: () => {} })

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [token, setTokenState] = useState<string | null>(() => localStorage.getItem('token'))
    const setToken = (t: string | null) => {
        setTokenState(t)
        if (t) localStorage.setItem('token', t)
        else localStorage.removeItem('token')
    }
    useEffect(() => {}, [token])
    return <Ctx.Provider value={{ token, setToken }}>{children}</Ctx.Provider>
}

export const useAuth = () => useContext(Ctx)
