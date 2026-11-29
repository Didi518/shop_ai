import { Menu, User, ShoppingCart, Sun, Moon, Search } from 'lucide-react'

import { useCart } from '../../hooks/useCart'
import { usePopup } from '../../hooks/usePopup'
import { useTheme } from '../../contexts/ThemeContext'

const Navbar = () => {
  const { theme, toggleTheme } = useTheme()
  const { cart } = useCart()
  const { toggleAuthPopup, toggleCart, toggleSearchBar, toggleSidebar } =
    usePopup()

  let cartItemsCount = 0
  if (cart && cart.length > 0) {
    cartItemsCount = cart.reduce((total, item) => total + item.quantity, 0)
  }

  return (
    <>
      <div className="fixed left-0 w-full top-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            <button
              onClick={toggleSidebar}
              className="p-2 rounded-lg hover:bg-secondary transition-colors"
            >
              <Menu className="w-6 h-6 text-foreground" />
            </button>
            <div className="flex-1 flex justify-center">
              <h1 className="text-2xl font-bold text-primary">ShopMate</h1>
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={toggleTheme}
                className="p-2 rounded-lg hover:bg-secondary transition-colors"
              >
                {theme === 'dark' ? (
                  <Sun className="w-5 h-5" />
                ) : (
                  <Moon className="w-5 h-5" />
                )}
              </button>
              <button
                onClick={toggleSearchBar}
                className="p-2 rounded-lg hover:bg-secondary transition-colors"
              >
                <Search className="w-5 h-5" />
              </button>
              <button
                onClick={toggleAuthPopup}
                className="p-2 rounded-lg hover:bg-secondary transition-colors"
              >
                <User className="w-5 h-5" />
              </button>
              <button
                onClick={toggleCart}
                className="relative p-2 rounded-lg hover:bg-secondary transition-colors"
              >
                <ShoppingCart className="w-5 h-5" />
                {cartItemsCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-primary text-primary-foreground text-xs rounded-full w-5 h-5 flex items-center justify-center">
                    {cartItemsCount}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

export default Navbar
