import { useEffect, useState } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import api from '@/services/api'
import { useAuth } from '@/auth/AuthContext'
import { getUserIdFromToken } from '@/auth/user'

type Ev = {
    _id: string
    name: string
    category: string
    description?: string
    dateTime: string
    locationName: string
    latitude?: number
    longitude?: number
    creatorId?: string | { _id: string }
    attendees?: Array<string | { _id: string }>
}

function prettyDateTime(iso: string) {
    return new Date(iso).toLocaleString(undefined, {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    })
}

export default function EventPage() {
    const { id } = useParams()
    const [event, setEvent] = useState<Ev | null>(null)
    const [loading, setLoading] = useState(true)
    const [msg, setMsg] = useState('')
    const nav = useNavigate()
    const { token } = useAuth()
    const myId = getUserIdFromToken(token)

    const isOwner =
        event &&
        myId &&
        (event.creatorId === myId ||
            (typeof event.creatorId === 'object' && event.creatorId?._id === myId))

    useEffect(() => {
        if (!id) return
        setLoading(true)
        api
            .get(`/events/${id}`)
            .then((r) => setEvent(r.data))
            .finally(() => setLoading(false))
    }, [id])

    const attend = async () => {
        if (!id) return
        try {
            await api.post(`/events/${id}/attend`)
            setMsg('You are attending ')
            // refresh attendees count
            const r = await api.get(`/events/${id}`)
            setEvent(r.data)
        } catch (e: any) {
            setMsg(e?.response?.data?.message || 'Failed')
        }
    }

    const unattend = async () => {
        if (!id) return
        try {
            await api.post(`/events/${id}/unattend`)
            setMsg('You left the event')
            const r = await api.get(`/events/${id}`)
            setEvent(r.data)
        } catch (e: any) {
            setMsg(e?.response?.data?.message || 'Failed')
        }
    }

    const remove = async () => {
        if (!id) return
        if (!confirm('Delete this event?')) return
        try {
            await api.delete(`/events/${id}`)
            nav('/me/created')
        } catch (e: any) {
            setMsg(e?.response?.data?.message || 'Failed to delete')
        }
    }

    const copyLink = async () => {
        try {
            await navigator.clipboard.writeText(window.location.href)
            setMsg('Link copied!')
            setTimeout(() => setMsg(''), 1200)
        } catch {
            setMsg('Could not copy link')
        }
    }

    if (loading) {
        return (
            <div className="space-y-3">
                <div className="card">
                    <div className="animate-pulse space-y-3">
                        <div className="h-6 w-2/3 rounded-xl bg-gray-200" />
                        <div className="h-4 w-1/2 rounded-xl bg-gray-200" />
                        <div className="h-24 w-full rounded-xl bg-gray-200" />
                    </div>
                </div>
            </div>
        )
    }

    if (!event) return <p>Not found.</p>

    const attendeeCount = event.attendees?.length ?? 0
    const hasCoords =
        typeof event.latitude === 'number' && typeof event.longitude === 'number'

    return (
        <div className="space-y-4">
            {/* Breadcrumb */}
            <div className="text-sm text-gray-600">
                <Link to="/" className="hover:underline">
                    Events
                </Link>{' '}
                / <span className="text-gray-800">{event.name}</span>
            </div>

            <div className="card space-y-4">
                {/* Title & meta */}
                <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                        <h2 className="text-2xl font-semibold">{event.name}</h2>
                        <div className="mt-1 text-sm text-gray-600">
                            {prettyDateTime(event.dateTime)} · {event.locationName}
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <span className="badge">{event.category}</span>
                        <span className="badge">
              {attendeeCount} {attendeeCount === 1 ? 'attendee' : 'attendees'}
            </span>
                        <button className="btn btn-ghost" onClick={copyLink} title="Copy link">
                            Share
                        </button>
                    </div>
                </div>

                {/* Description */}
                {event.description && (
                    <p className="text-gray-800 leading-relaxed">{event.description}</p>
                )}

                {/* Actions */}
                <div className="mt-2 flex flex-wrap gap-2">
                    {token ? (
                        <>
                            <button className="btn btn-ghost" onClick={attend}>
                                I’m going
                            </button>
                            <button className="btn btn-ghost" onClick={unattend}>
                                I’m not going
                            </button>
                        </>
                    ) : (
                        <span className="text-sm text-gray-600">Login to RSVP.</span>
                    )}

                    {isOwner && (
                        <>
                            <Link to={`/events/${id}/edit`} className="btn btn-ghost">
                                Edit
                            </Link>
                            <button className="btn btn-danger" onClick={remove}>
                                Delete
                            </button>
                        </>
                    )}
                </div>

                {/* Optional map/coords */}
                {hasCoords && (
                    <div className="pt-2">
                        <a
                            className="btn btn-ghost"
                            href={`https://www.openstreetmap.org/?mlat=${event.latitude}&mlon=${event.longitude}#map=16/${event.latitude}/${event.longitude}`}
                            target="_blank"
                            rel="noreferrer"
                            title="Open in map"
                        >
                            View on map
                        </a>
                    </div>
                )}
            </div>

            {msg && <p className="text-sm text-gray-700">{msg}</p>}
        </div>
    )
}
