import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { ChevronLeft, ChevronRight, Star, ShoppingCart } from 'lucide-react'

import { useCart } from '../../hooks/useCart'

const ProductSlider = ({ title, products }) => {
  const scrollRef = useRef(null)
  const { addToCart } = useCart()

  const scroll = (direction) => {
    if (scrollRef.current) {
      const scrollAmount = 344
      scrollRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth',
      })
    }
  }

  const handleAddToCart = (product, e) => {
    e.preventDefault()
    e.stopPropagation()

    addToCart(product, 1)
  }

  return (
    <>
      <section className="py-16">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-3xl font-bold text-foreground">{title}</h2>
          <div className="flex space-x-2">
            <button
              onClick={() => scroll('left')}
              className="p-2 glass-card hover:glow-on-hover animate-smooth"
            >
              <ChevronLeft className="w-6 h-6 text-primary" />
            </button>
            <button
              onClick={() => scroll('right')}
              className="p-2 glass-card hover:glow-on-hover animate-smooth"
            >
              <ChevronRight className="w-6 h-6 text-primary" />
            </button>
          </div>
        </div>
        <div
          ref={scrollRef}
          className="flex space-x-6 overflow-x-auto scrollbar-hide pb-4"
        >
          {products.map((product) => {
            const rating = Number(product.ratings) || 0
            return (
              <Link
                key={product.id}
                to={`/produits/${product.id}`}
                className="shrink-0 w-80 glass-card hover:glow-on-hover animate-smooth group"
              >
                <div className="relative overflow-hidden rounded-lg mb-4">
                  <img
                    src={product.images[0].url}
                    alt={product.name}
                    className="w-full h-48 object-cover group-hover:scale-110 transition-transform duration-300"
                  />
                  <div className="absolute top-3 left-3 flex flex-col space-y-2">
                    {new Date() - new Date(product.created_at) <
                      30 * 24 * 60 * 60 * 1000 && (
                      <span className="px-2 py-1 bg-primary-foreground text-xs font-semibold rounded">
                        NOUVEAU
                      </span>
                    )}
                    {rating >= 4.5 && (
                      <span className="px-2 py-1 bg-linear-to-r from-yellow-400 to-rose-500 bg-primary text-primary-foreground text-xs font-semibold rounded">
                        MIEUX NOTÉS
                      </span>
                    )}
                  </div>
                  <button
                    onClick={(e) => handleAddToCart(product, e)}
                    className="absolute bottom-3 right-3 p-2 glass-card hover:glow-on-hover animate-smooth opacity-0 group-hover:opacity-100 transition-opacity"
                    disabled={product.stock === 0}
                  >
                    <ShoppingCart className="w-5 h-5 text-primary" />
                  </button>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-foreground mb-2 group-hover:text-primary transition-colors">
                    {product.name}
                  </h3>
                  <div className="flex items-center space-x-2 mb-2">
                    <div className="flex items-center">
                      {[...Array(5)].map((_, i) => {
                        return (
                          <Star
                            key={i}
                            className={`w-4 h-4 ${
                              i < Math.floor(rating)
                                ? 'text-yellow-400 fill-current'
                                : 'text-gray-300'
                            }
                              `}
                          />
                        )
                      })}
                    </div>
                    <span className="text-sm text-muted-foreground">
                      ({product.review_count})
                    </span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-xl font-bold text-primary">
                      {product.price} €
                    </span>
                  </div>
                  <div>
                    <span
                      className={`text-xs px-2 py-1 rounded ${
                        product.stock > 5
                          ? 'bg-green-500/20 text-gray-400'
                          : product.stock > 0
                            ? 'bg-yellow-500/20 text-yellow-400'
                            : 'bg-red-500/20 text-red-400'
                      }`}
                    >
                      {product.stock > 5
                        ? 'En Stock'
                        : product.stock > 0
                          ? 'Stock Limité'
                          : 'Indisponible'}
                    </span>
                  </div>
                </div>
              </Link>
            )
          })}
        </div>
      </section>
    </>
  )
}

export default ProductSlider
