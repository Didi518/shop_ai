import { Link } from 'react-router-dom'
import { Plus, Minus, Trash2, ArrowRight } from 'lucide-react'

import { useCart } from '../hooks/useCart'
import { useAuth } from '../hooks/useAuth'

const Cart = () => {
  const { authUser } = useAuth()
  const { cart, removeFromCart, updateCartQuantity } = useCart()

  const updateQuantity = (id, quantity) => {
    if (quantity <= 0) {
      removeFromCart(id)
    } else {
      updateCartQuantity(id, quantity)
    }
  }

  let total = 0

  if (cart) {
    total = cart.reduce(
      (sum, item) => sum + item.product.price * item.quantity,
      0,
    )
  }

  let cartItemsCount = 0
  if (cart) {
    cartItemsCount = cart.reduce((sum, item) => sum + item.quantity, 0)
  }

  if (cart.length === 0) {
    return (
      <div className="min-h-screen pt-20 flex items-center justify-center">
        <div className="text-center glass-panel max-w-md">
          <h1 className="text-3xl font-bold text-foreground mb-4">
            Votre Panier est Vide
          </h1>
          <p className="text-muted-foreground mb-8">
            Il semble que rien n'ait été ajouté dans votre panier pour le
            moment.
          </p>
          <Link
            to={`/produits`}
            className="inline-flex items-center space-x-2 px-6 py-3 rounded-lg text-primary-foreground gradient-primary hover:glow-on-hover animate-smooth font-semibold"
          >
            <span>Continuer les Achats</span> <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </div>
    )
  }

  const shipping = total >= 50 ? 0 : 2
  const taxes = total * 0.2
  const grandTotal = total + shipping + taxes

  return (
    <>
      <div className="min-h-screen pt-20">
        <div className="container mx-auto px-4 py-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-foreground mb-2">
              Panier d'Achats
            </h1>
            <p className="text-muted-foreground">
              {cartItemsCount} article{cartItemsCount > 1 ? 's' : ''}
            </p>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-4">
              {cart.map((item) => {
                return (
                  <div key={item.product.id} className="glass-card p-6">
                    <div className="flex flex-col md:flex-row md:items-center space-y-4 md:space-y-0 md:space-x-6">
                      <Link
                        to={`/produits/${item.product.id}`}
                        className="flex shrink-0"
                      >
                        <img
                          src={item.product.images[0].url}
                          alt={item.product.name}
                          className="w-24 h-24 object-cover rounded-lg hover:scale-105 transition-transform"
                        />
                      </Link>
                      <div className="flex-1 min-w-0">
                        <Link
                          to={`/produits/${item.product.id}`}
                          className="block hover:text-primary transition-colors"
                        >
                          <h3 className="text-lg font-semibold text-foreground mb-1">
                            {item.product.name}
                          </h3>
                        </Link>
                        <p className="text-muted-foreground text-sm mb-2">
                          Categorie: {item.product.category}
                        </p>
                        <div className="flex items-center space-x-2">
                          <span className="text-xl font-bold text-primary">
                            {item.product.price} €
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center space-x-4">
                        <div className="flex items-center space-x-2">
                          <button
                            disabled={item.quantity === 1}
                            onClick={() =>
                              updateQuantity(item.product.id, item.quantity - 1)
                            }
                            className="p-2 glass-card hover:glow-on-hover animate-smooth"
                          >
                            <Minus className="w-4 h-4" />
                          </button>
                          <span className="w-12 text-center font-semibold text-lg">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() =>
                              updateQuantity(item.product.id, item.quantity + 1)
                            }
                            className="p-2 glass-card hover:glow-on-hover animate-smooth"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        </div>
                        <button
                          onClick={() => removeFromCart(item.product.id)}
                          className="p-2 glass-card hover:glow-on-hover animate-smooth text-destructive"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold text-foreground">
                          {(item.product.price * item.quantity).toFixed(2)} €
                        </p>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
            <div className="lg:col-span-1">
              <div className="glass-panel sticky top-24">
                <h2 className="text-xl font-semibold text-foreground mb-6">
                  Résumé de la Commande
                </h2>
                <div className="space-y-4 mb-6">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">
                      Sous-total ({cartItemsCount} article
                      {cartItemsCount > 1 ? 's' : ''})
                    </span>
                    <span className="font-semibold">{total.toFixed(2)} €</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Livraison</span>
                    <span className="font-semibold text-green-500">
                      {total >= 50 ? 'Offerte' : '2 €'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Taxes</span>
                    <span className="font-semibold">
                      {(total * 0.2).toFixed(2)} €
                    </span>
                  </div>
                  <div className="border-t border-[hsla(var(--glass-border))] pt-4">
                    <div className="flex justify-between">
                      <span className="text-lg font-semibold">Total:</span>
                      <span>{grandTotal.toFixed(2)} €</span>
                    </div>
                  </div>
                </div>
                {authUser && (
                  <Link
                    to={'/paiement'}
                    className="w-full block text-center py-4 gradient-primary text-primary-foreground rounded-lg hover:glow-on-hover animate-smooth font-semibold mb-4"
                  >
                    Vers le Règlement
                  </Link>
                )}
                <Link
                  to={'/produits'}
                  className="w-full block text-center py-4 bg-secondary text-foreground rounded-lg animate-smooth font-semibold mb-4 border-border hover:bg-accent"
                >
                  Continuer les Achats
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

export default Cart
