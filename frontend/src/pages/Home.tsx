import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '@/services/api'

type Event = {
    _id: string
    name: string
    category: string
    dateTime: string
    locationName: string
}

export default function Home() {
    const [events, setEvents] = useState<Event[]>([])
    const [category, setCategory] = useState('')
    const [from, setFrom] = useState('')
    const [to, setTo] = useState('')
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        setLoading(true)
        const params: any = {}
        if (category) params.category = category
        if (from) params.from = from
        if (to) params.to = to
        api.get('/events', { params }).then(r => setEvents(r.data)).finally(() => setLoading(false))
    }, [category, from, to])

    return (
        <div className="space-y-5">
            <div className="flex items-end justify-between gap-3">
                <h1 className="text-2xl font-bold text-brand-600 mb-6">Discover events</h1>
                <Link to="/create" className="btn btn-ghost">Create event</Link>
            </div>

            <div className="flex flex-wrap items-end gap-3 rounded-2xl border bg-white p-4 shadow-sm">
                <div className="grid gap-1">
                    <label className="text-xs text-gray-600">Category</label>
                    <select className="select min-w-[180px]" value={category} onChange={e=>setCategory(e.target.value)}>
                        <option value="">All</option>
                        <option>music</option><option>study</option><option>sports</option>
                        <option>clubs</option><option>workshops</option><option>other</option>
                    </select>
                </div>
                <div className="grid gap-1">
                    <label className="text-xs text-gray-600">From</label>
                    <input className="input" type="date" value={from} onChange={e=>setFrom(e.target.value)} />
                </div>
                <div className="grid gap-1">
                    <label className="text-xs text-gray-600">To</label>
                    <input className="input" type="date" value={to} onChange={e=>setTo(e.target.value)} />
                </div>
            </div>

            {events.length === 0 ? (
                <div className="card text-center">
                    <p className="text-gray-600">No events match your filters yet.</p>
                </div>
            ) : (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {events.map(e => (
                        <Link key={e._id} to={`/events/${e._id}`} className="card transition hover:shadow-md">
                            <div className="flex items-center justify-between">
                                <h3 className="text-lg font-semibold">{e.name}</h3>
                                <span className="badge">{e.category}</span>
                            </div>
                            <div className="mt-2 text-sm text-gray-600">
                                {new Date(e.dateTime).toLocaleString()}
                            </div>
                            <div className="mt-1 text-sm text-gray-700">{e.locationName}</div>
                        </Link>
                    ))}
                </div>
            )}
        </div>
    )
}
