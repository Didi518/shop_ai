import { useEffect } from 'react'
import { Loader } from 'lucide-react'
import { ToastContainer } from 'react-toastify'
import { BrowserRouter, Routes, Route } from 'react-router-dom'

import { useAuth } from './hooks/useAuth'
import { useProducts } from './hooks/useProducts'
import { ThemeProvider } from './contexts/ThemeContext'

import Navbar from './components/Layout/Navbar'
import Footer from './components/Layout/Footer'
import Sidebar from './components/Layout/Sidebar'
import LoginModal from './components/Layout/LoginModal'
import CartSidebar from './components/Layout/CartSidebar'
import ProfilePanel from './components/Layout/ProfilePanel'
import SearchOverlay from './components/Layout/SearchOverlay'

import FAQ from './pages/FAQ'
import Cart from './pages/Cart'
import Index from './pages/Home'
import About from './pages/About'
import Orders from './pages/Orders'
import Payment from './pages/Payment'
import Contact from './pages/Contact'
import Products from './pages/Products'
import NotFound from './pages/NotFound'
import ProductDetail from './pages/ProductDetail'

const App = () => {
  const { authUser, isCheckingAuth, getUser } = useAuth()
  const { products, fetchAllProducts } = useProducts()

  useEffect(() => {
    getUser()
  }, [getUser])

  useEffect(() => {
    fetchAllProducts({
      category: '',
      price: `0-1000`,
      search: '',
      ratings: '',
      availability: '',
      page: 1,
    })
  }, [fetchAllProducts])

  if ((isCheckingAuth && !authUser) || !products) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader className="size-10 animate-spin" />
      </div>
    )
  }

  return (
    <>
      <ThemeProvider>
        <BrowserRouter>
          <div className="min-h-screen bg-background">
            <Navbar />
            <Sidebar />
            <SearchOverlay />
            <CartSidebar />
            <ProfilePanel />
            <LoginModal />
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/mot-de-passe/nouveau/:token" element={<Index />} />
              <Route path="/produits" element={<Products />} />
              <Route path="/produits/:id" element={<ProductDetail />} />
              <Route path="/panier" element={<Cart />} />
              <Route path="/commandes" element={<Orders />} />
              <Route path="/paiement" element={<Payment />} />
              <Route path="/presentation" element={<About />} />
              <Route path="/faq" element={<FAQ />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
            <Footer />
          </div>
          <ToastContainer />
        </BrowserRouter>
      </ThemeProvider>
    </>
  )
}

export default App
