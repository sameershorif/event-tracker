import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '@/services/api';

export default function MyCreated() {
    const [events, setEvents] = useState<any[]>([]);

    useEffect(() => {
        api.get('/me/events').then(r => setEvents(r.data));
    }, []);

    return (
        <div>
            <h2>My Created Events</h2>
            {events.length === 0 ? <p>No events yet.</p> : (
                <ul>
                    {events.map((e:any) => (
                        <li key={e._id}>
                            <Link to={`/events/${e._id}`}>{e.name}</Link>
                            {' — '}{new Date(e.dateTime).toLocaleString()}
                            {' — '}
                            <Link to={`/events/${e._id}/edit`} style={{ marginLeft: 8 }}>Edit</Link>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}
