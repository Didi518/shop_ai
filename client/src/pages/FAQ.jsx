import { useState } from 'react'
import { ChevronDown, ChevronUp } from 'lucide-react'

const FAQ = () => {
  const [openItems, setOpenItems] = useState({})

  const faqs = [
    {
      question: 'Comment passer une commande ?',
      answer:
        'Parcourez simplement nos produits, ajoutez des articles à votre panier et passez à l’étape du paiement. Suivez les instructions pour finaliser votre commande.',
    },
    {
      question: 'Quels modes de paiement acceptez-vous ?',
      answer:
        'Nous acceptons les principales cartes de crédit, PayPal et d’autres méthodes de paiement sécurisées.',
    },
    {
      question: 'Quels sont les délais de livraison ?',
      answer:
        'La livraison standard prend 3 à 5 jours ouvrables. Des options de livraison express sont disponibles lors du paiement.',
    },
    {
      question: 'Quelle est votre politique de retour ?',
      answer:
        'Nous proposons une politique de retour de 30 jours pour la plupart des articles. Les articles doivent être dans leur état d’origine et porter leurs étiquettes.',
    },
  ]

  const toggleItem = (index) => {
    setOpenItems((prev) => ({
      ...prev,
      [index]: !prev[index],
    }))
  }

  return (
    <div className="min-h-screen bg-background pt-20">
      <div className="max-w-3xl mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-foreground mb-4">
            Foire aux Questions (FAQ)
          </h1>
          <p className="text-xl text-muted-foreground">
            Trouver des réponses aux questions fréquentes
          </p>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, index) => (
            <div
              key={index}
              className="bg-secondary rounded-xl overflow-hidden"
            >
              <button
                onClick={() => toggleItem(index)}
                className="w-full px-6 py-4 text-left flex items-center justify-between hover:bg-primary/10 transition-colors"
              >
                <h3 className="font-semibold text-foreground">
                  {faq.question}
                </h3>
                {openItems[index] ? (
                  <ChevronUp className="w-5 h-5 text-foreground" />
                ) : (
                  <ChevronDown className="w-5 h-5 text-foreground" />
                )}
              </button>
              {openItems[index] && (
                <div className="px-6 pb-4">
                  <p className="text-muted-foreground">{faq.answer}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default FAQ
