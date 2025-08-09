import { Routes, Route, Link, Navigate } from 'react-router-dom'
import Home from './pages/Home'
import EventPage from './pages/EventPage'
import Login from './pages/Login'
import Register from './pages/Register'
import Create from './pages/Create'
import MyAttending from './pages/MyAttending'
import { AuthProvider, useAuth } from './auth/AuthContext'
import MyCreated from './pages/MyCreated';
import Edit from './pages/Edit';

function PrivateRoute({ children }: { children: JSX.Element }) {
    const { token } = useAuth()
    return token ? children : <Navigate to="/login" replace />
}

export default function App() {
    return (
        <AuthProvider>
            <nav style={{display:'flex', gap:12, padding:10, borderBottom:'1px solid #ddd'}}>
                <Link to="/">Events</Link>
                <Link to="/create">Create</Link>
                <Link to="/me/attending">My Attending</Link>
                <Link to="/login">Login</Link>
                <Link to="/register">Register</Link>
                <Link to="/me/created">My Events</Link>
            </nav>

            <div style={{padding:16}}>
                <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/events/:id" element={<EventPage />} />
                    <Route path="/create" element={<PrivateRoute><Create /></PrivateRoute>} />
                    <Route path="/me/attending" element={<PrivateRoute><MyAttending /></PrivateRoute>} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />
                    <Route path="/me/created" element={<PrivateRoute><MyCreated /></PrivateRoute>} />
                    <Route path="/events/:id/edit" element={<PrivateRoute><Edit /></PrivateRoute>} />
                </Routes>
            </div>
        </AuthProvider>
    )
}
