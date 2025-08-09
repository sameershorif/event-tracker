import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '@/services/api'
import { useAuth } from '@/auth/AuthContext'

export default function Login() {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [error, setError] = useState('')
    const { setToken } = useAuth()
    const nav = useNavigate()

    const submit = async (e: React.FormEvent) => {
        e.preventDefault()
        setError('')
        try {
            const r = await api.post('/auth/login', { email, password })
            setToken(r.data.token)
            nav('/')
        } catch (err: any) {
            setError(err?.response?.data?.message || 'Login failed')
        }
    }

    return (
        <form onSubmit={submit} style={{display:'grid', gap:8, maxWidth:320}}>
            <h2>Login</h2>
            <input placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} />
            <input placeholder="Password" type="password" value={password} onChange={e=>setPassword(e.target.value)} />
            <button type="submit">Login</button>
            {error && <p style={{color:'crimson'}}>{error}</p>}
        </form>
    )
}
