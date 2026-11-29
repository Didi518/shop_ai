import { Truck, Shield, Headphones, CreditCard } from 'lucide-react'

const FeatureSection = () => {
  const features = [
    {
      icon: Truck,
      title: 'Livraison Offerte',
      description:
        'Livraison gratuite sur les commandes supérieures à $50 dans le monde entier',
    },
    {
      icon: Shield,
      title: 'Paiement Sécurisé',
      description: 'Paiement 100% sécurisé avec cryptage SSL',
    },
    {
      icon: Headphones,
      title: 'Assistance Client 24/7',
      description: 'Assistance client dédiée disponible à tout moment',
    },
    {
      icon: CreditCard,
      title: 'Retours Faciles',
      description:
        "Politique de retour de 30 jours pour votre tranquillité d'esprit",
    },
  ]

  return (
    <section className="py-16">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {features.map((feature, index) => (
          <div
            key={index}
            className="glass-card p-6 text-center hover:glow-on-hover animate-smooth"
          >
            <div className="w-16 h-16 mx-auto mb-4 gradient-primary rounded-full flex items-center justify-center">
              <feature.icon className="w-8 h-8 text-primary-foreground" />
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">
              {feature.title}
            </h3>
            <p className="text-muted-foreground">{feature.description}</p>
          </div>
        ))}
      </div>
    </section>
  )
}

export default FeatureSection
