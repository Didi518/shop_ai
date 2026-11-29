import { Link } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import {
  X,
  Home,
  Package,
  Info,
  HelpCircle,
  ShoppingCart,
  List,
  Phone,
} from 'lucide-react'

import { useAuth } from '../../hooks/useAuth'
import { usePopup } from '../../hooks/usePopup'

const Sidebar = () => {
  const dispatch = useDispatch()
  const { authUser } = useAuth()

  const menuItems = [
    { name: 'Accueil', icon: Home, path: '/' },
    { name: 'Articles', icon: Package, path: '/produits' },
    { name: 'Présentation', icon: Info, path: '/presentation' },
    { name: 'FAQ', icon: HelpCircle, path: '/faq' },
    { name: 'Contact', icon: Phone, path: '/contact' },
    { name: 'Panier', icon: ShoppingCart, path: '/panier' },
    authUser && { name: 'Commandes', icon: List, path: '/commandes' },
  ]

  const { isSidebarOpen, toggleSidebar } = usePopup()
  if (!isSidebarOpen) return null

  return (
    <>
      <div
        className="fixed inset-0 bg-black-50 backdrop-blur-sm z-40"
        onClick={toggleSidebar}
      />
      <div className="fixed left-0 top-0 h-full w-80 z-50 glass-panel animate-slide-in-left">
        <div className="flex items-center justify-between p-6 border-b border-[hsla(var(--glass-border))]">
          <h2 className="text-xl font-semibold text-primary">Menu</h2>
          <button
            onClick={toggleSidebar}
            className="p-2 rounded-lg glass-card hover:glow-on-hover animate-smooth"
          >
            <X className="w-5 h-5 text-primary" />
          </button>
        </div>
        <nav className="p-6">
          <ul className="space-y-2">
            {menuItems.filter(Boolean).map((item) => {
              return (
                <li key={item.name}>
                  <Link
                    to={item.path}
                    onClick={toggleSidebar}
                    className="flex items-center space-x-3 p-3 rounded-lg glass-card hover:glow-on-hover animate-smooth text-foreground hover:text-primary group"
                  >
                    <item.icon className="w-5 h-5 group-hover:text-primary" />
                    <span className="font-medium">{item.name}</span>
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>
      </div>
    </>
  )
}

export default Sidebar
