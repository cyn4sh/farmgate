import { Link, NavLink } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { user, logout } = useAuth()

  return (
    <header className="sticky top-0 z-20 border-b border-leaf-700/40 bg-leaf-900/95 text-cream backdrop-blur">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
        <Link to="/" className="font-display text-2xl">
          FarmGate
        </Link>
        <div className="flex items-center gap-5 text-sm font-semibold">
          <NavLink to="/listings" className="hover:text-sun">
            Browse
          </NavLink>
          {user ? (
            <>
              <span className="hidden text-leaf-200 sm:inline">
                Hi, {user.name}
              </span>
              <button
                onClick={logout}
                className="rounded-full border border-cream/40 px-4 py-1.5 hover:border-sun hover:text-sun"
              >
                Log out
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className="hover:text-sun">
                Log in
              </NavLink>
              <Link
                to="/register"
                className="rounded-full bg-sun px-4 py-1.5 text-soil-950"
              >
                Join
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  )
}