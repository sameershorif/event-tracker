import { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import api from '@/services/api';
import { useAuth } from '@/auth/AuthContext';
import { getUserIdFromToken } from '@/auth/user';

export default function EventPage() {
    const { id } = useParams();
    const [event, setEvent] = useState<any>(null);
    const [msg, setMsg] = useState('');
    const nav = useNavigate();
    const { token } = useAuth();
    const myId = getUserIdFromToken(token);

    const isOwner = event && myId && (event.creatorId === myId || event.creatorId?._id === myId);

    useEffect(() => {
        if (!id) return;
        api.get(`/events/${id}`).then(r => setEvent(r.data));
    }, [id]);

    const attend = async () => {
        if (!id) return;
        try { await api.post(`/events/${id}/attend`); setMsg('You are attending ✔'); }
        catch (e:any) { setMsg(e?.response?.data?.message || 'Failed'); }
    };

    const unattend = async () => {
        if (!id) return;
        try { await api.post(`/events/${id}/unattend`); setMsg('You left the event'); }
        catch (e:any) { setMsg(e?.response?.data?.message || 'Failed'); }
    };

    const remove = async () => {
        if (!id) return;
        if (!confirm('Delete this event?')) return;
        try { await api.delete(`/events/${id}`); nav('/me/created'); }
        catch (e:any) { setMsg(e?.response?.data?.message || 'Failed to delete'); }
    };

    if (!event) return <p>Loading…</p>;

    return (
        <div>
            <h2>{event.name}</h2>
            <p>{event.description}</p>
            <p>{new Date(event.dateTime).toLocaleString()} — {event.locationName}</p>

            {token ? (
                <div style={{display:'flex', gap:8, marginBottom:8}}>
                    <button onClick={attend}>I’m going</button>
                    <button onClick={unattend}>I’m not going</button>
                </div>
            ) : <p>Login to RSVP.</p>}

            {isOwner && (
                <div style={{display:'flex', gap:8, marginBottom:8}}>
                    <Link to={`/events/${id}/edit`}><button>Edit</button></Link>
                    <button onClick={remove}>Delete</button>
                </div>
            )}

            {msg && <p>{msg}</p>}
        </div>
    );
}
