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

    useEffect(() => {
        const params: any = {}
        if (category) params.category = category
        if (from) params.from = from
        if (to) params.to = to
        api.get('/events', { params }).then(r => setEvents(r.data))
    }, [category, from, to])

    return (
        <div>
            <h1>Events</h1>
            <div style={{display:'flex', gap:8, margin:'12px 0'}}>
                <select value={category} onChange={e=>setCategory(e.target.value)}>
                    <option value="">All</option>
                    <option>music</option><option>study</option><option>sports</option>
                    <option>clubs</option><option>workshops</option><option>other</option>
                </select>
                <input type="date" value={from} onChange={e=>setFrom(e.target.value)} />
                <input type="date" value={to} onChange={e=>setTo(e.target.value)} />
            </div>

            <ul>
                {events.map(e => (
                    <li key={e._id}>
                        <Link to={`/events/${e._id}`}>{e.name}</Link> — {new Date(e.dateTime).toLocaleString()} — {e.category}
                    </li>
                ))}
            </ul>
        </div>
    )
}
