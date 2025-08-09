import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '@/services/api'

export default function Create() {
    const [form, setForm] = useState({
        name: '', category: 'study', description: '',
        dateTime: '', locationName: '', latitude: '', longitude: ''
    })
    const [msg, setMsg] = useState('')
    const nav = useNavigate()

    const submit = async (e: React.FormEvent) => {
        e.preventDefault()
        setMsg('')
        try {
            const r = await api.post('/events', {
                ...form,
                dateTime: new Date(form.dateTime).toISOString(),
                latitude: form.latitude === '' ? undefined : Number(form.latitude),
                longitude: form.longitude === '' ? undefined : Number(form.longitude),
            })
            nav(`/events/${r.data._id}`)
        } catch (err: any) {
            setMsg(err?.response?.data?.message || 'Failed to create')
        }
    }

    return (
        <form onSubmit={submit} className="card grid gap-3 max-w-2xl">
            <h2 className="text-xl font-semibold">Create Event</h2>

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
