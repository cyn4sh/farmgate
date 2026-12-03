import { Route, Routes } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import Navbar from './components/Navbar'
import HomePage from './pages/HomePage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import ListingsPage from './pages/ListingsPage'
import ListingDetailPage from './pages/ListingDetailPage'
import NewListingPage from './pages/NewListingPage'
import MyListingsPage from './pages/MyListingsPage'
import EnquiriesPage from './pages/EnquiriesPage'
import PricesPage from './pages/PricesPage'
import AdminPage from './pages/AdminPage'
import ProtectedRoute from './components/ProtectedRoute'

export default function App() {
  return (
    <AuthProvider>
      <Navbar />
      <main>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/listings" element={<ListingsPage />} />
          <Route path="/listings/:id" element={<ListingDetailPage />} />
          <Route path="/prices" element={<PricesPage />} />
          <Route path="/admin" element={<ProtectedRoute role="ADMIN"><AdminPage /></ProtectedRoute>} />
          <Route path="/listings/new" element={<ProtectedRoute role="FARMER"><NewListingPage /></ProtectedRoute>} />
          <Route path="/my-listings" element={<ProtectedRoute role="FARMER"><MyListingsPage /></ProtectedRoute>} />
          <Route path="/enquiries/incoming" element={<ProtectedRoute role="FARMER"><EnquiriesPage key="incoming" view="incoming" /></ProtectedRoute>} />
          <Route path="/my-enquiries" element={<ProtectedRoute role="BUYER"><EnquiriesPage key="mine" view="mine" /></ProtectedRoute>} />
        </Routes>
      </main>
    </AuthProvider>
  )
}