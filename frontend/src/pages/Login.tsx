import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import api from '@/services/api'
import { useAuth } from '@/auth/AuthContext'

export default function Login() {
    const [form, setForm] = useState({ email: '', password: '' })
    const [msg, setMsg] = useState('')
    const { setToken } = useAuth()
    const navigate = useNavigate()

    const submit = async (e: React.FormEvent) => {
        e.preventDefault()
        try {
            const res = await api.post('/auth/login', form)
            setToken(res.data.token)
            navigate('/')
        } catch (err: any) {
            setMsg(err?.response?.data?.message || 'Login failed')
        }
    }

    return (
        <div className="mx-auto max-w-md space-y-6">
            <h1 className="text-2xl font-bold text-center text-brand-600">Log In</h1>

            {msg && <div className="rounded-xl bg-red-50 p-3 text-red-600">{msg}</div>}

            <form onSubmit={submit} className="card space-y-4">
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
                <button type="submit" className="btn btn-primary w-full">Log In</button>
            </form>

            <p className="text-center text-sm text-gray-600">
                Don’t have an account?{' '}
                <Link to="/register" className="text-brand-600 hover:underline">Register here</Link>
            </p>
        </div>
    )
}
