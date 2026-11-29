import { useState } from 'react'
import { toast } from 'react-toastify'
import { useNavigate } from 'react-router-dom'
import { CreditCard, Lock } from 'lucide-react'
import { CardElement, useStripe, useElements } from '@stripe/react-stripe-js'

import { useCart } from '../hooks/useCart'
import { useOrders } from '../hooks/useOrders'

const PaymentForm = () => {
  const stripe = useStripe()
  const elements = useElements()
  const navigateTo = useNavigate()
  const [errorMessage, setErrorMessage] = useState('')
  const [isProcessing, setIsProcessing] = useState(false)
  const { clearCart } = useCart()
  const { paymentIntent: clientSecret, toggleOrderStep } = useOrders()

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!stripe || !elements || isProcessing) return

    if (!clientSecret) {
      setErrorMessage('Session de paiement introuvable. Veuillez réessayer.')
      return
    }

    const cardElement = elements.getElement(CardElement)

    if (!cardElement) {
      setErrorMessage('Le formulaire de carte est indisponible.')
      return
    }

    setIsProcessing(true)
    setErrorMessage('')

    try {
      const { error, paymentIntent } = await stripe.confirmCardPayment(
        clientSecret,
        {
          payment_method: {
            card: cardElement,
          },
        },
      )

      if (error) {
        setErrorMessage(error.message || 'Le paiement a échoué.')
        return
      }

      if (paymentIntent?.status === 'succeeded') {
        toast.success('Paiement réussi !')
        clearCart()
        toggleOrderStep()
        navigateTo('/')
      } else {
        setErrorMessage(
          'Le paiement nécessite une action supplémentaire ou n’est pas terminé.',
        )
      }
    } catch {
      setErrorMessage('Une erreur inattendue est survenue. Réessayez.')
    } finally {
      setIsProcessing(false)
    }
  }

  return (
    <>
      <form onSubmit={handleSubmit} className="glass-panel">
        <div className="flex items-center space-x-3 mb-6">
          <div className="w-10 h-10 gradient-primary rounded-full flex items-center justify-center">
            <CreditCard className="w-6 h-6 text-primary-foreground" />
          </div>
          <h2 className="text-xl font-semibold text-foreground">
            Carte de Crédit
          </h2>
        </div>
        <div className="mb-6">
          <label className="block text-sm font-medium text-foreground mb-2">
            Détails de la Carte *
          </label>
          <div className="px-4 py-3 bg-secondary border border-border rounded-lg focus:outline-none text-foreground">
            <CardElement options={{ style: { base: { fontSize: '16px' } } }} />
          </div>
        </div>
        <div className="flex items-center space-x-2 mb-6 p-4 bg-secondary/50 rounded-lg">
          <Lock className="w-5 h-5 text-green-500" />
          <span className="text-sm text-muted-foreground">
            Vos informations sont cryptées et sécurisées.
          </span>
        </div>
        <button
          type="submit"
          disabled={!stripe || isProcessing}
          className="flex justify-center items-center gap-2 w-full py-3 gradient-primary text-primary-foreground rounded-lg hover:glow-on-hover animate-smooth font-semibold"
        >
          {isProcessing ? (
            <>
              <div
                className={`w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin`}
              />
              <span className="text-white">En Cours...</span>
            </>
          ) : (
            'Valider le Paiement'
          )}
        </button>
        {errorMessage && (
          <p className="mt-4 text-sm text-red-500">{errorMessage}</p>
        )}
      </form>
    </>
  )
}

export default PaymentForm
