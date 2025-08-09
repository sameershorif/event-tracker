import { useEffect, useState } from 'react'
import api from '@/services/api'
import { Link } from 'react-router-dom'

export default function MyAttending() {
    const [events, setEvents] = useState<any[]>([])

    useEffect(() => {
        api.get('/events/me/attending').then(r => setEvents(r.data))
    }, [])

    return (
        <div>
            <h2>Events I’m Going To</h2>
            <ul>
                {events.map((e:any) => (
                    <li key={e._id}>
                        <Link to={`/events/${e._id}`}>{e.name}</Link> — {new Date(e.dateTime).toLocaleString()}
                    </li>
                ))}
            </ul>
        </div>
    )
}
