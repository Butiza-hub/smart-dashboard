import { Routes, Route, NavLink, Link, useLocation } from 'react-router-dom'
import Landing from './pages/Landing.jsx'
import Time from './pages/Time.jsx'
import Weather from './pages/Weather.jsx'
import News from './pages/News.jsx'
import Markets from './pages/Markets.jsx'
import Inspiration from './pages/Inspiration.jsx'
import Movies from './pages/Movies.jsx'
import Settings from './pages/Settings.jsx'
import FullscreenButton from './components/FullscreenButton.jsx'

const links = [
  ['Time', '/time'],
  ['Weather', '/weather'],
  ['News', '/news'],
  ['Markets', '/markets'],
  ['Inspiration', '/inspiration'],
  ['Movies', '/movies'],
  ['Settings', '/settings'],
]

const linkClass = ({ isActive }) => (isActive ? 'on' : '')

export default function App() {
  const { pathname } = useLocation()

  return (
    <>
      {pathname !== '/' && (
        <Link to="/" className="home-mark">
          Smart Dashboard
        </Link>
      )}

      <FullscreenButton />

      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/time" element={<Time />} />
        <Route path="/weather" element={<Weather />} />
        <Route path="/news" element={<News />} />
        <Route path="/markets" element={<Markets />} />
        <Route path="/inspiration" element={<Inspiration />} />
        <Route path="/movies" element={<Movies />} />
        <Route path="/settings" element={<Settings />} />
      </Routes>

      <nav className="nav">
        {links.map(([label, path]) => (
          <NavLink key={path} to={path} className={linkClass}>
            {label}
          </NavLink>
        ))}
      </nav>
    </>
  )
}