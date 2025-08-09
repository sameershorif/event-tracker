import { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import api from '@/services/api';
import { useAuth } from '@/auth/AuthContext';
import { getUserIdFromToken } from '@/auth/user';

export default function Edit() {
    const { id } = useParams<{ id: string }>();
    const nav = useNavigate();
    const { token } = useAuth();
    const myId = getUserIdFromToken(token);

    const [form, setForm] = useState({
        name: '',
        category: 'study',
        description: '',
        dateTime: '',
        locationName: '',
        latitude: '',
        longitude: ''
    });
    const [loading, setLoading] = useState(true);
    const [isOwner, setIsOwner] = useState<boolean | null>(null);
    const [msg, setMsg] = useState('');

    useEffect(() => {
        if (!id) return;
        setLoading(true);
        api.get(`/events/${id}`)
            .then(r => {
                const e = r.data;
                // Check ownership (creatorId may be string or populated doc)
                const ownerId = typeof e.creatorId === 'string' ? e.creatorId : e.creatorId?._id;
                setIsOwner(!!myId && ownerId === myId);

                setForm({
                    name: e.name || '',
                    category: e.category || 'study',
                    description: e.description || '',
                    dateTime: new Date(e.dateTime).toISOString().slice(0, 16), // for datetime-local
                    locationName: e.locationName || '',
                    latitude: e.latitude ?? '',
                    longitude: e.longitude ?? ''
                });
            })
            .catch(err => setMsg(err?.response?.data?.message || 'Failed to load event'))
            .finally(() => setLoading(false));
    }, [id, myId]);

    const submit = async (ev: React.FormEvent) => {
        ev.preventDefault();
        setMsg('');
        try {
            await api.patch(`/events/${id}`, {
                ...form,
                dateTime: new Date(form.dateTime).toISOString(),
                latitude: form.latitude === '' ? undefined : Number(form.latitude),
                longitude: form.longitude === '' ? undefined : Number(form.longitude)
            });
            nav(`/events/${id}`);
        } catch (err: any) {
            setMsg(err?.response?.data?.message || 'Failed to update');
        }
    };

    if (loading) return <p>Loading…</p>;
    if (isOwner === false) {
        return (
            <div>
                <h2>Forbidden</h2>
                <p>You can’t edit someone else’s event.</p>
                <Link to={`/events/${id}`}>Go back</Link>
            </div>
        );
    }

    return (
        <form onSubmit={submit} style={{ display: 'grid', gap: 8, maxWidth: 480 }}>
            <h2>Edit Event</h2>
            <input placeholder="Name" value={form.name} onChange={e=>setForm({ ...form, name: e.target.value })} />
            <select value={form.category} onChange={e=>setForm({ ...form, category: e.target.value })}>
                <option>music</option><option>study</option><option>sports</option>
                <option>clubs</option><option>workshops</option><option>other</option>
            </select>
            <textarea placeholder="Description" value={form.description} onChange={e=>setForm({ ...form, description: e.target.value })} />
            <input type="datetime-local" value={form.dateTime} onChange={e=>setForm({ ...form, dateTime: e.target.value })} />
            <input placeholder="Location" value={form.locationName} onChange={e=>setForm({ ...form, locationName: e.target.value })} />
            <div style={{ display:'flex', gap:8 }}>
                <input placeholder="Latitude (optional)" value={form.latitude} onChange={e=>setForm({ ...form, latitude: e.target.value })} />
                <input placeholder="Longitude (optional)" value={form.longitude} onChange={e=>setForm({ ...form, longitude: e.target.value })} />
            </div>
            <button type="submit">Save</button>
            {msg && <p style={{ color: 'crimson' }}>{msg}</p>}
        </form>
    );
}
