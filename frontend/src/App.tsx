import { Routes, Route, NavLink, Link, Navigate } from 'react-router-dom'
import Home from './pages/Home'
import EventPage from './pages/EventPage'
import Login from './pages/Login'
import Register from './pages/Register'
import Create from './pages/Create'
import Edit from './pages/Edit'
import MyCreated from './pages/MyCreated'
import MyAttending from './pages/MyAttending'
import { AuthProvider, useAuth } from './auth/AuthContext'
import CalendarPage from './pages/CalendarPage'

function PrivateRoute({ children }: { children: JSX.Element }) {
    const { token } = useAuth()
    return token ? children : <Navigate to="/login" replace />
}

function Nav() {
    const { token, setToken } = useAuth()

    const linkClass = ({ isActive }: { isActive: boolean }) =>
        ['btn btn-ghost', isActive ? 'border-brand-200' : ''].join(' ')

    return (
        <header className="sticky top-0 z-20 border-b bg-white/75 backdrop-blur">
            <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
                <Link to="/" className="flex items-center gap-2">
                    <div className="grid h-8 w-8 place-items-center rounded-xl bg-brand-600 text-white font-bold">ET</div>
                    <span className="text-lg font-semibold text-brand-600">Event Tracker</span>
                </Link>
                <nav className="flex items-center gap-2">
                    <NavLink className={linkClass} to="/calendar">Calendar</NavLink>
                    <NavLink className={linkClass} to="/">Browse</NavLink>
                    <NavLink className={linkClass} to="/me/attending">Attending</NavLink>
                    <NavLink className={linkClass} to="/me/created">My Events</NavLink>

                    <Link className="btn btn-ghost" to="/create">Create</Link>
                    {!token ? (
                        <>
                            <NavLink className={linkClass} to="/login">Login</NavLink>
                            <NavLink className={linkClass} to="/register">Register</NavLink>
                        </>
                    ) : (
                        <button className="btn btn-ghost" onClick={() => setToken(null)}>Logout</button>
                    )}
                </nav>
            </div>
        </header>
    )
}

export default function App() {
    return (
        <AuthProvider>
            <Nav />
            <main className="mx-auto max-w-6xl px-4 py-6">
                <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/events/:id" element={<EventPage />} />
                    <Route path="/events/:id/edit" element={<PrivateRoute><Edit /></PrivateRoute>} />
                    <Route path="/create" element={<PrivateRoute><Create /></PrivateRoute>} />
                    <Route path="/me/created" element={<PrivateRoute><MyCreated /></PrivateRoute>} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />
                    <Route path="/me/attending" element={<PrivateRoute><MyAttending /></PrivateRoute>} />
                    <Route path="/calendar" element={<CalendarPage />} />  {/* New calendar route */}
                </Routes>
            </main>
            <footer className="border-t bg-white">
                <div className="mx-auto max-w-6xl px-4 py-6 text-sm text-gray-500">
                    © {new Date().getFullYear()} Event Tracker
                </div>
            </footer>
        </AuthProvider>
    )
}
