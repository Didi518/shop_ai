import { Users, Target, Award, Heart } from 'lucide-react'

const About = () => {
  const values = [
    {
      icon: Heart,
      title: "Client d'abord",
      description:
        'Nous plaçons nos clients au cœur de tout ce que nous faisons.',
    },
    {
      icon: Award,
      title: 'Produits de Qualité',
      description:
        'Nous nous assurons que tous les produits répondent à nos standards élevés.',
    },
    {
      icon: Users,
      title: 'Communauté',
      description: 'Nous construisons des relations durables avec nos clients.',
    },
    {
      icon: Target,
      title: 'Innovation',
      description:
        'Amélioration constante de notre plateforme et de nos services.',
    },
  ]

  return (
    <div className="min-h-screen bg-background pt-20">
      <div className="max-w-4xl mx-auto px-4 py-16">
        <div className="text-center mb-16">
          <h1 className="text-4xl font-bold text-foreground mb-6">
            À propos de ShopMate
          </h1>
          <p className="text-xl text-muted-foreground">
            Votre plateforme de commerce électronique de confiance pour des
            produits et service exceptionnels.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
          {values.map((value, index) => (
            <div
              key={index}
              className="bg-secondary rounded-xl p-6 text-center"
            >
              <div className="w-16 h-16 mx-auto mb-4 bg-primary/10 rounded-full flex items-center justify-center">
                <value.icon className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-xl font-semibold text-foreground mb-2">
                {value.title}
              </h3>
              <p className="text-muted-foreground">{value.description}</p>
            </div>
          ))}
        </div>

        <div className="bg-secondary rounded-xl p-8">
          <h2 className="text-2xl font-bold text-foreground mb-4">
            Notre Histoire
          </h2>
          <p className="text-muted-foreground leading-relaxed">
            Fondée avec une vision de rendre les achats en ligne simples et
            agréables, ShopMate est devenu une plateforme de confiance pour des
            milliers de clients dans le monde entier. Nous croyons que chacun
            mérite d’avoir accès à des produits de qualité à des prix
            équitables, soutenus par un service client exceptionnel.
          </p>
        </div>
      </div>
    </div>
  )
}

export default About
