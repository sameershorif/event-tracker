import { Calendar, dateFnsLocalizer } from 'react-big-calendar';
import format from 'date-fns/format';
import parse from 'date-fns/parse';
import startOfWeek from 'date-fns/startOfWeek';
import getDay from 'date-fns/getDay';
import enGB from 'date-fns/locale/en-GB';
import { useState, useEffect } from 'react';
import api from '@/services/api';
import 'react-big-calendar/lib/css/react-big-calendar.css'
import '@/styles/calendar.css'

const locales = { 'en-GB': enGB };
const localizer = dateFnsLocalizer({ format, parse, startOfWeek, getDay, locales });

export default function CalendarPage() {
    const [events, setEvents] = useState([]);

    useEffect(() => {
        api.get('/events').then(res => {
            const formatted = res.data.map((e: any) => ({
                title: e.name,
                start: new Date(e.dateTime),
                end: new Date(new Date(e.dateTime).getTime() + 2 * 60 * 60 * 1000) // +2 hrs
            }));
            setEvents(formatted);
        });
    }, []);

    return (
        <div className="max-w-6xl mx-auto p-4">
            <h1 className="text-2xl font-bold text-brand-600 mb-6">Upcoming Events Calendar</h1>
            <Calendar
                localizer={localizer}
                events={events}
                startAccessor="start"
                endAccessor="end"
                style={{ height: 600 }}
            />
        </div>
    );
}
