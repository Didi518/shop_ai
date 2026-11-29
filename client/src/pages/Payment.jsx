import { useState, useEffect } from 'react'
import { ArrowLeft, Check } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'

import { loadStripe } from '@stripe/stripe-js'
import { Elements } from '@stripe/react-stripe-js'

import { useCart } from '../hooks/useCart'
import { useAuth } from '../hooks/useAuth'
import { useOrders } from '../hooks/useOrders'
import PaymentForm from '../components/PaymentForm'

const Payment = () => {
  const navigate = useNavigate()
  const { cart } = useCart()
  const { authUser } = useAuth()
  const { orderStep, placeOrder } = useOrders()
  const [stripePromise, setStripePromise] = useState(null)
  const [shippingDetails, setShippingDetails] = useState({
    fullName: '',
    state: '',
    phone: '',
    address: '',
    city: '',
    zipCode: '',
    country: 'France',
  })

  useEffect(() => {
    loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY)
      .then((stripe) => setStripePromise(stripe))
      .catch((err) => console.error(err))
  }, [])

  if (!authUser) return navigate('/')

  const total = cart.reduce(
    (sum, item) => sum + Number(item.product.price) * item.quantity,
    0,
  )

  let totalWithTax = total * 1.2

  if (total <= 50) {
    totalWithTax += 2
  }

  const handlePlaceOrder = (e) => {
    e.preventDefault()

    const formData = new FormData()
    formData.append('full_name', shippingDetails.fullName)
    formData.append('state', shippingDetails.state)
    formData.append('phone', shippingDetails.phone)
    formData.append('address', shippingDetails.address)
    formData.append('city', shippingDetails.city)
    formData.append('pin_code', shippingDetails.zipCode)
    formData.append('country', shippingDetails.country)
    formData.append('orderedItems', JSON.stringify(cart))

    console.log([...formData.entries()])

    placeOrder(formData)
  }

  if (cart.length === 0) {
    return (
      <div className="min-h-screen pt-20 flex items-center justify-center">
        <div className="text-center glass-panel max-w-md">
          <h1 className="text-3xl font-bold text-foreground mb-4">
            Votre Panier est Vide
          </h1>
          <p className="text-muted-foreground mb-8">
            Ajoutez des articles à votre panier pour continuer le processus de
            paiement.
          </p>
          <Link
            to={`/produits`}
            className="inline-flex items-center space-x-2 px-6 py-3 rounded-lg text-primary-foreground gradient-primary hover:glow-on-hover animate-smooth font-semibold"
          >
            Découvrez nos Produits
          </Link>
        </div>
      </div>
    )
  }

  return (
    <>
      <div className="min-h-screen pt-20">
        <div className="container mx-auto px-4 py-8">
          <div className="max-w-4xl mx-auto">
            <div className="flex items-center space-x-4 mb-8">
              <Link
                to={'/panier'}
                className="p-2 glass-card hover:glow-on-hover animate-smooth"
              >
                <ArrowLeft className="w-5 h-5 text-primary" />
              </Link>
            </div>
            <div className="flex items-center justify-center mb-12">
              <div className="flex items-center space-x-4">
                <div
                  className={`flex items-center space-x-2 ${
                    orderStep >= 1 ? 'text-primary' : 'text-muted-foreground'
                  }`}
                >
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center ${
                      orderStep >= 1
                        ? 'gradient-primary text-primary-foreground'
                        : 'bg-secondary'
                    }`}
                  >
                    {orderStep > 1 ? <Check className="w-5 h-5" /> : '1'}
                  </div>
                  <span className="font-medium">Détails</span>
                </div>
                <div
                  className={`w-12 h-0 ${
                    orderStep >= 2 ? 'bg-primary' : 'bg-border'
                  }`}
                />
                <div
                  className={`flex items-center space-x-2 ${
                    orderStep >= 2 ? 'text-primary' : 'text-muted-foreground'
                  }`}
                >
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center ${
                      orderStep >= 2
                        ? 'gradient-primary text-primary-foreground'
                        : 'bg-secondary'
                    }`}
                  >
                    2
                  </div>
                  <span className="font-medium">Paiement</span>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2">
                {orderStep === 1 ? (
                  <form onSubmit={handlePlaceOrder} className="glass-panel">
                    <h2 className="text-xl font-semibold text-foreground mb-6">
                      Informations de Livraison
                    </h2>
                    <div className="mb-6">
                      <div>
                        <label className="block text-sm font-medium text-foreground mb-2">
                          Nom Complet *
                        </label>
                        <input
                          type="text"
                          required
                          value={shippingDetails.fullName}
                          onChange={(e) => {
                            setShippingDetails({
                              ...shippingDetails,
                              fullName: e.target.value,
                            })
                          }}
                          className="w-full px-4 py-3 bg-secondary border border-border rounded-lg text-foreground"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-2">
                        Adresse *
                      </label>
                      <input
                        type="text"
                        required
                        value={shippingDetails.address}
                        onChange={(e) => {
                          setShippingDetails({
                            ...shippingDetails,
                            address: e.target.value,
                          })
                        }}
                        className="w-full px-4 py-3 bg-secondary border border-border rounded-lg text-foreground"
                      />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4 mt-4">
                      <div>
                        <label className="block text-sm font-medium text-foreground mb-2">
                          Téléphone *
                        </label>
                        <input
                          type="tel"
                          required
                          value={shippingDetails.phone}
                          onChange={(e) => {
                            setShippingDetails({
                              ...shippingDetails,
                              phone: e.target.value,
                            })
                          }}
                          className="w-full px-4 py-3 bg-secondary border border-border rounded-lg text-foreground"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-foreground mb-2">
                          Code Postal *
                        </label>
                        <input
                          type="text"
                          required
                          value={shippingDetails.zipCode}
                          onChange={(e) => {
                            setShippingDetails({
                              ...shippingDetails,
                              zipCode: e.target.value,
                            })
                          }}
                          className="w-full px-4 py-3 bg-secondary border border-border rounded-lg text-foreground"
                        />
                      </div>
                    </div>
                    <div className="mb-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-2">
                        <div>
                          <label className="block text-sm font-medium text-foreground mb-2">
                            Ville *
                          </label>
                          <input
                            type="text"
                            required
                            value={shippingDetails.city}
                            onChange={(e) => {
                              setShippingDetails({
                                ...shippingDetails,
                                city: e.target.value,
                              })
                            }}
                            className="w-full px-4 py-3 bg-secondary border border-border rounded-lg text-foreground"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-foreground mb-2">
                            Pays *
                          </label>
                          <select
                            value={shippingDetails.country}
                            onChange={(e) => {
                              setShippingDetails({
                                ...shippingDetails,
                                country: e.target.value,
                              })
                            }}
                            className="w-full px-4 py-3 bg-secondary border border-border rounded-lg text-foreground"
                          >
                            <option value="France">France</option>
                          </select>
                        </div>
                      </div>
                    </div>
                    <button
                      type="submit"
                      className="w-full py-3 gradient-primary text-primary-foreground rounded-lg hover:glow-on-hover animate-smooth font-semibold"
                    >
                      Vers le Paiement
                    </button>
                  </form>
                ) : (
                  <>
                    <Elements stripe={stripePromise}>
                      <PaymentForm />
                    </Elements>
                  </>
                )}
              </div>
              <div className="lg:col-span-1">
                <div className="glass-panel sticky top-24">
                  <h2 className="text-xl font-semibold text-foreground">
                    Récapitulatif
                  </h2>
                  <div className="space-y-4 mb-6">
                    {cart.map((item) => {
                      return (
                        <div
                          key={item.product.id}
                          className="flex items-center space-x-3"
                        >
                          <img
                            src={item.product.images[0].url}
                            alt={item.product.name}
                            className="w-12 h-12 object-cover rounded"
                          />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-foreground truncate">
                              {item.product.name}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              Qté: {item.quantity}
                            </p>
                          </div>
                          <p className="text-sm font-semibold">
                            {Number(item.product.price) * item.quantity} €
                          </p>
                        </div>
                      )
                    })}
                  </div>
                  <div className="space-y-2 border-t border-[hsla(var(--glass-border))] pt-4">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Sous-total</span>
                      <span>{total.toFixed(2)} €</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Livraison</span>
                      <span className="text-green-500">
                        {totalWithTax >= 50 ? 'Gratuite' : '2.00 €'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Taxes</span>
                      <span>{(total * 0.2).toFixed(2)} €</span>
                    </div>
                    <div className="flex justify-between font-semibold text-lg mt-2 border-t border-[hsla(var(--glass-border))]">
                      <span>Total</span>
                      <span className="text-primary">
                        {totalWithTax.toFixed(2)} €
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

export default Payment
