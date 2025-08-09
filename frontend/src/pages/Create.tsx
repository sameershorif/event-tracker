import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '@/services/api';

export default function Create() {
    const [form, setForm] = useState({
        name: '',
        category: 'study',
        description: '',
        dateTime: '',
        locationName: ''
    });
    const [msg, setMsg] = useState('');
    const nav = useNavigate();

    const submit = async (e: React.FormEvent) => {
        e.preventDefault();
        setMsg('');

        console.log('token?', localStorage.getItem('token')); // debug — should print your JWT

        try {
            const r = await api.post('/events', {
                ...form,
                dateTime: new Date(form.dateTime).toISOString()
            });
            nav(`/events/${r.data._id}`);
        } catch (err: any) {
            setMsg(err?.response?.data?.message || 'Failed to create');
        }
    };

    return (
        <form onSubmit={submit} style={{ display: 'grid', gap: 8, maxWidth: 420 }}>
            <h2>Create Event</h2>
            <input placeholder="Name" value={form.name} onChange={e=>setForm({...form, name:e.target.value})} />
            <select value={form.category} onChange={e=>setForm({...form, category:e.target.value})}>
                <option>music</option>
                <option>study</option>
                <option>sports</option>
                <option>clubs</option>
                <option>workshops</option>
                <option>other</option>
            </select>
            <textarea placeholder="Description" value={form.description} onChange={e=>setForm({...form, description:e.target.value})}/>
            <input type="datetime-local" value={form.dateTime} onChange={e=>setForm({...form, dateTime:e.target.value})}/>
            <input placeholder="Location" value={form.locationName} onChange={e=>setForm({...form, locationName:e.target.value})}/>
            <button type="submit">Create</button>
            {msg && <p>{msg}</p>}
        </form>
    );
}
