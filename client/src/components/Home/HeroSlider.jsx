import { Link } from 'react-router-dom'
import React, { useState, useEffect } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'

const HeroSlider = () => {
  const [currentSlide, setCurrentSlide] = useState(0)

  const slides = [
    {
      id: 1,
      title: 'Électronique Premium',
      subtitle: 'Découvrez les dernières innovations technologiques',
      description:
        "Jusqu'à -50% sur les casques haut de gamme, les montres connectées et plus encore",
      image: './electronics.jpg',
      cta: 'Électronique',
      url: '/produits?category=Electronique',
    },
    {
      id: 2,
      title: 'Mode Tendance',
      subtitle: 'Le style rencontre le confort',
      description:
        "Nouvelles arrivées de vêtements de créateurs et d'accessoires",
      image: './fashion.jpg',
      cta: 'Mode',
      url: '/produits?category=Mode',
    },
    {
      id: 3,
      title: 'Maison & Jardin',
      subtitle: 'Transformez votre espace',
      description: 'De superbes meubles et décorations pour chaque intérieur',
      image: './furniture.jpg',
      cta: 'Maison & Jardin',
      url: `/produits?category=Maison_Jardin`,
    },
  ]

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length)
    }, 8000)
    return () => clearInterval(timer)
  }, [])

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % slides.length)
  }

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length)
  }

  const slide = slides[currentSlide]

  return (
    <div className="relative h-[70vh] overflow-hidden rounded-2xl">
      <div className="relative h-full">
        <div
          className="absolute inset-0 bg-cover bg-center transition-all duration-1000"
          style={{ backgroundImage: `url(${slide.image})` }}
        />
        <div className="absolute inset-0 glass" />
        <div className="relative h-full flex items-center justify-center text-center px-6">
          <div className="max-w-3xl animate-fade-in-up">
            <h3 className="text-lg font-medium text-primary mb-2">
              {slide.subtitle}
            </h3>
            <h1 className="text-5xl md:text-7xl font-bold text-foreground mb-4">
              {slide.title}
            </h1>
            <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              {slide.description}
            </p>
            <Link
              to={slide.url}
              className="px-8 py-4 gradient-primary text-primary-foreground rounded-lg hover:glow-on-hover animate-smooth font-semibold text-lg"
            >
              {slide.cta}
            </Link>
          </div>
        </div>
      </div>

      <button
        onClick={prevSlide}
        className="hidden sm:block absolute left-6 top-1/2 transform -translate-y-1/2 p-3 glass-card hover:glow-on-hover animate-smooth"
      >
        <ChevronLeft className="w-6 h-6 text-primary" />
      </button>
      <button
        onClick={nextSlide}
        className="hidden sm:block absolute right-6 top-1/2 transform -translate-y-1/2 p-3 glass-card hover:glow-on-hover animate-smooth"
      >
        <ChevronRight className="w-6 h-6 text-primary" />
      </button>

      <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 flex space-x-3">
        {slides.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentSlide(index)}
            className={`w-3 h-3 rounded-full transition-all duration-300 ${
              index === currentSlide
                ? 'bg-primary glow-primary'
                : 'bg-white/30 hover:bg-white/50'
            }`}
          />
        ))}
      </div>
    </div>
  )
}

export default HeroSlider
