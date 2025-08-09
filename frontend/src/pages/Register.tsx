import { useState } from 'react'
import api from '@/services/api'
import { useNavigate } from 'react-router-dom'

export default function Register() {
    const [name, setName] = useState('')
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [msg, setMsg] = useState('')
    const nav = useNavigate()

    const submit = async (e: React.FormEvent) => {
        e.preventDefault()
        setMsg('')
        try {
            await api.post('/auth/register', { name, email, password })
            setMsg('Registered. You can login now.')
            setTimeout(()=>nav('/login'), 600)
        } catch (err: any) {
            setMsg(err?.response?.data?.message || 'Registration failed')
        }
    }

    return (
        <form onSubmit={submit} style={{display:'grid', gap:8, maxWidth:320}}>
            <h2>Register</h2>
            <input placeholder="Name" value={name} onChange={e=>setName(e.target.value)} />
            <input placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} />
            <input placeholder="Password" type="password" value={password} onChange={e=>setPassword(e.target.value)} />
            <button type="submit">Register</button>
            {msg && <p>{msg}</p>}
        </form>
    )
}
