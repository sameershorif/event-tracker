import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '@/services/api'
import { downloadEventsCSV, type EventDTO } from "@/utils/exportCsv";

type Event = {
    _id: string
    name: string
    category: string
    dateTime: string
    locationName: string
}

export default function MyAttending() {
    const [events, setEvents] = useState<Event[]>([])
    const [loading, setLoading] = useState(true)
    const [msg, setMsg] = useState('')

    const load = async () => {
        setLoading(true)
        try {
            const r = await api.get('/events/me/attending')
            setEvents(r.data)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => { load() }, [])

    const unattend = async (id: string) => {
        try {
            await api.post(`/events/${id}/unattend`)
            setEvents(prev => prev.filter(e => e._id !== id))
            setMsg('Removed from your attending list')
            setTimeout(() => setMsg(''), 1200)
        } catch (e:any) {
            setMsg(e?.response?.data?.message || 'Failed to unattend')
        }
    }

    return (
        <div className="space-y-4">
            <div className="flex items-end justify-between">
                <button
                    className="btn"
                    onClick={() => downloadEventsCSV("my-attending.csv", events)}
                >
                    Export CSV
                </button>
                <h2 className="text-2xl font-bold text-brand-600 mb-6">I’m Attending</h2>
                <Link to="/" className="btn btn-ghost">Browse events</Link>
            </div>

            {msg && <p className="text-sm text-gray-700">{msg}</p>}

            {loading ? (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {[...Array(6)].map((_, i) => (
                        <div key={i} className="card animate-pulse space-y-2">
                            <div className="h-5 w-2/3 rounded-xl bg-gray-200" />
                            <div className="h-4 w-1/2 rounded-xl bg-gray-200" />
                            <div className="h-4 w-1/3 rounded-xl bg-gray-200" />
                        </div>
                    ))}
                </div>
            ) : events.length === 0 ? (
                <div className="card text-center">
                    <p className="text-gray-600">You’re not attending any events yet.</p>
                    <Link to="/" className="btn btn-primary mt-3">Find events</Link>
                </div>
            ) : (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {events.map(e => (
                        <div key={e._id} className="card">
                            <div className="flex items-center justify-between">
                                <h3 className="text-lg font-semibold">{e.name}</h3>
                                <span className="badge">{e.category}</span>
                            </div>
                            <div className="mt-2 text-sm text-gray-600">
                                {new Date(e.dateTime).toLocaleString()}
                            </div>
                            <div className="mt-1 text-sm text-gray-700">{e.locationName}</div>

                            <div className="mt-4 flex gap-2">
                                <Link to={`/events/${e._id}`} className="btn btn-ghost flex-1">Open</Link>
                                <button onClick={() => unattend(e._id)} className="btn btn-danger flex-1">Unattend</button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    )
}
