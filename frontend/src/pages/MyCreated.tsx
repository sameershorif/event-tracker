import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '@/services/api'

export default function MyCreated() {
    const [events, setEvents] = useState<any[]>([])

    useEffect(() => { api.get('/me/events').then(r => setEvents(r.data)) }, [])

    return (
        <div className="space-y-4">
            <h2 className="text-2xl font-bold text-brand-600 mb-6">My Events</h2>
            {events.length === 0 ? (
                <div className="card text-center">
                    <p className="text-gray-600">You haven’t created any events yet.</p>
                    <Link to="/create" className="btn btn-primary mt-3">Create your first</Link>
                </div>
            ) : (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {events.map((e:any) => (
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
