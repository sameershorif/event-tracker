import { useEffect, useState } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import api from '@/services/api'
import { useAuth } from '@/auth/AuthContext'
import { getUserIdFromToken } from '@/auth/user'

export default function Edit() {
    const { id } = useParams<{ id: string }>()
    const nav = useNavigate()
    const { token } = useAuth()
    const myId = getUserIdFromToken(token)

    const [form, setForm] = useState({
        name: '', category: 'study', description: '',
        dateTime: '', locationName: '', latitude: '', longitude: ''
    })
    const [loading, setLoading] = useState(true)
    const [isOwner, setIsOwner] = useState<boolean | null>(null)
    const [msg, setMsg] = useState('')

    useEffect(() => {
        if (!id) return
        setLoading(true)
        api.get(`/events/${id}`)
            .then(r => {
                const e = r.data
                const ownerId = typeof e.creatorId === 'string' ? e.creatorId : e.creatorId?._id
                setIsOwner(!!myId && ownerId === myId)
                setForm({
                    name: e.name || '',
                    category: e.category || 'study',
                    description: e.description || '',
                    dateTime: new Date(e.dateTime).toISOString().slice(0, 16),
                    locationName: e.locationName || '',
                    latitude: e.latitude ?? '',
                    longitude: e.longitude ?? ''
                })
            })
            .catch(err => setMsg(err?.response?.data?.message || 'Failed to load event'))
            .finally(() => setLoading(false))
    }, [id, myId])

    const submit = async (ev: React.FormEvent) => {
        ev.preventDefault()
        setMsg('')
        try {
            await api.patch(`/events/${id}`, {
                ...form,
                dateTime: new Date(form.dateTime).toISOString(),
                latitude: form.latitude === '' ? undefined : Number(form.latitude),
                longitude: form.longitude === '' ? undefined : Number(form.longitude)
            })
            nav(`/events/${id}`)
        } catch (err: any) {
            setMsg(err?.response?.data?.message || 'Failed to update')
        }
    }

    if (loading) return <p>Loading…</p>
    if (isOwner === false) {
        return (
            <div className="card max-w-lg">
                <h2 className="text-xl font-semibold">Forbidden</h2>
                <p className="mt-2 text-gray-700">You can’t edit someone else’s event.</p>
                <Link to={`/events/${id}`} className="btn btn-ghost mt-3">Go back</Link>
            </div>
        )
    }

    return (
        <form onSubmit={submit} className="card grid gap-3 max-w-2xl">
            <h2 className="text-xl font-semibold">Edit Event</h2>

            <input className="input" placeholder="Name"
                   value={form.name} onChange={e=>setForm({...form, name:e.target.value})} />

            <select className="select" value={form.category}
                    onChange={e=>setForm({...form, category:e.target.value})}>
                <option>music</option><option>study</option><option>sports</option>
                <option>clubs</option><option>workshops</option><option>other</option>
            </select>

            <textarea className="textarea" placeholder="Description"
                      value={form.description} onChange={e=>setForm({...form, description:e.target.value})} />

            <div className="grid gap-3 sm:grid-cols-2">
                <div className="grid gap-1">
                    <label className="text-xs text-gray-600">Date & time</label>
                    <input className="input" type="datetime-local"
                           value={form.dateTime} onChange={e=>setForm({...form, dateTime:e.target.value})}/>
                </div>
                <div className="grid gap-1">
                    <label className="text-xs text-gray-600">Location</label>
                    <input className="input" placeholder="Location"
                           value={form.locationName} onChange={e=>setForm({...form, locationName:e.target.value})}/>
                </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
                <input className="input" placeholder="Latitude (optional)"
                       value={form.latitude} onChange={e=>setForm({...form, latitude: e.target.value})}/>
                <input className="input" placeholder="Longitude (optional)"
                       value={form.longitude} onChange={e=>setForm({...form, longitude: e.target.value})}/>
            </div>

            <div className="mt-2">
                <button className="btn btn-primary" type="submit">Save</button>
            </div>

            {msg && <p className="text-sm text-red-600">{msg}</p>}
        </form>
    )
}
