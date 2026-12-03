import { Link, NavLink } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { user, logout } = useAuth()

  return (
    <header className="sticky top-0 z-20 border-b border-leaf-700/40 bg-leaf-900/95 text-cream backdrop-blur">
      <nav className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-4">
        <Link to="/" className="flex items-center gap-2 font-display text-2xl">
          <img src="/favicon.svg" alt="" className="h-9 w-9" />
          FarmGate
        </Link>
        <div className="flex flex-wrap items-center gap-4 text-sm font-semibold">
          <NavLink to="/listings" className="hover:text-sun">
            Browse
          </NavLink>
          <NavLink to="/prices" className="hover:text-sun">
            Prices
          </NavLink>
          {user?.role === 'ADMIN' && (
            <NavLink to="/admin" className="hover:text-sun">
              Admin
            </NavLink>
          )}
          {user?.role === 'FARMER' && (
            <>
              <NavLink to="/my-listings" className="hover:text-sun">
                My listings
              </NavLink>
              <NavLink to="/enquiries/incoming" className="hover:text-sun">
                Enquiries
              </NavLink>
            </>
          )}
          {user?.role === 'BUYER' && (
            <NavLink to="/my-enquiries" className="hover:text-sun">
              My enquiries
            </NavLink>
          )}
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