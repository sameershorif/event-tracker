import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import api from '@/services/api'
import { useAuth } from '@/auth/AuthContext'

export default function Register() {
    const [form, setForm] = useState({ name: '', email: '', password: '' })
    const [msg, setMsg] = useState('')
    const { setToken } = useAuth()
    const navigate = useNavigate()

    const submit = async (e: React.FormEvent) => {
        e.preventDefault()
        try {
            await api.post('/auth/register', form)
            const res = await api.post('/auth/login', { email: form.email, password: form.password })
            setToken(res.data.token)
            navigate('/')
        } catch (err: any) {
            setMsg(err?.response?.data?.message || 'Registration failed')
        }
    }

    return (
        <div className="mx-auto max-w-md space-y-6">
            <h1 className="text-2xl font-bold text-center text-brand-600">Register</h1>

            {msg && <div className="rounded-xl bg-red-50 p-3 text-red-600">{msg}</div>}

            <form onSubmit={submit} className="card space-y-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700">Name</label>
                    <input
                        type="text"
                        className="input mt-1"
                        value={form.name}
                        onChange={e => setForm({ ...form, name: e.target.value })}
                        required
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700">Email</label>
                    <input
                        type="email"
                        className="input mt-1"
                        value={form.email}
                        onChange={e => setForm({ ...form, email: e.target.value })}
                        required
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700">Password</label>
                    <input
                        type="password"
                        className="input mt-1"
                        value={form.password}
                        onChange={e => setForm({ ...form, password: e.target.value })}
                        required
                    />
                </div>
                <button type="submit" className="btn btn-primary w-full">Register</button>
            </form>

            <p className="text-center text-sm text-gray-600">
                Already have an account?{' '}
                <Link to="/login" className="text-brand-600 hover:underline">Log in here</Link>
            </p>
        </div>
    )
}
