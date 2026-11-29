import { toast } from 'react-toastify'
import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  Euro,
  Star,
  ShoppingCart,
  Heart,
  Share2,
  Plus,
  Minus,
  Loader,
} from 'lucide-react'

import { useCart } from '../hooks/useCart'
import { useProducts } from '../hooks/useProducts'
import ReviewsContainer from '../components/Products/ReviewsContainer'

const ProductDetail = () => {
  const { id } = useParams()
  const navigateTo = useNavigate()
  const [quantity, setQuantity] = useState(1)
  const [selectedImage, setSelectedImage] = useState(0)
  const [activeTab, setActiveTab] = useState('description')
  const { addToCart } = useCart()
  const {
    isFetchingProductDetails,
    fetchProductDetails,
    productDetails,
    productReviews,
  } = useProducts()

  const handleAddToCart = () => {
    addToCart(productDetails, quantity)
  }

  const handleCopyURL = () => {
    const currentURL = window.location.href
    navigator.clipboard
      .writeText(currentURL)
      .then(() => {
        toast.success('URL du produit copiée !')
      })
      .catch((err) => {
        console.error("Erreur lors de la copie de l'URL :", err)
      })
  }

  const handleBuyNow = () => {
    addToCart(productDetails, quantity)
    navigateTo('/paiement')
  }

  useEffect(() => {
    fetchProductDetails(id)
  }, [fetchProductDetails, id])

  if (!productDetails) {
    return (
      <div className="min-h-screen pt-20 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-foreground mb-4">
            Produit Introuvable
          </h1>
          <p className="text-muted-foreground">
            Le produit que vous recherchez n'existe pas.
          </p>
        </div>
      </div>
    )
  }

  if (isFetchingProductDetails) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader className="size-10 animate-spin" />
      </div>
    )
  }

  return (
    <>
      <div className="min-h-screen pt-20">
        <div className="container mx-auto px-4 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-16">
            <div>
              <div className="glass-card p-4 mb-4">
                {productDetails.images ? (
                  <img
                    src={productDetails.images[selectedImage]?.url}
                    alt={productDetails.name}
                    className="w-full h-96 object-contain rounded-lg"
                  />
                ) : (
                  <div className="glass-card min-h-104.5 p-4 mb-4 animate-pulse" />
                )}
              </div>
              <div className="flex space-x-2">
                {productDetails.images &&
                  productDetails?.images.map((image, index) => {
                    return (
                      <button
                        key={index}
                        onClick={() => setSelectedImage(index)}
                        className={`w-20 h-20 rounded-lg overflow-hidden border-2 transition-all ${
                          selectedImage === index
                            ? 'border-primary'
                            : 'border-transparent'
                        }`}
                      >
                        <img
                          src={image?.url}
                          alt={`${productDetails.title} ${index + 1}`}
                          className="w-full h-full object-cover"
                        />
                      </button>
                    )
                  })}
              </div>
            </div>
            <div>
              <div className="mb-4">
                <div className="flex space-x-2">
                  {new Date() - new Date(productDetails.created_at) <
                    30 * 24 * 60 * 60 * 1000 && (
                    <span className="px-2 py-1 bg-primary-foreground text-xs font-semibold rounded">
                      NOUVEAU
                    </span>
                  )}
                  {productDetails.ratings >= 4.5 && (
                    <span className="px-2 py-1 bg-linear-to-r from-yellow-400 to-rose-500 bg-primary text-primary-foreground text-xs font-semibold rounded">
                      MIEUX NOTÉS
                    </span>
                  )}
                </div>
                <h1 className="text-3xl font-bold text-foreground mb-2">
                  {productDetails.name}
                </h1>
                <div className="flex items-center space-x-4 mb-4">
                  <div className="flex items-center space-x-1">
                    {[...Array(5)].map((_, i) => {
                      return (
                        <Star
                          key={i}
                          className={`w-4 h-4 ${
                            i < Math.floor(productDetails.ratings)
                              ? 'text-yellow-400 fill-current'
                              : 'text-gray-300'
                          }
                              `}
                        />
                      )
                    })}
                  </div>
                  <span className="text-foreground font-medium">
                    {productDetails.ratings}
                  </span>
                  <span className="text-muted-foreground">
                    ({productReviews?.length}) avis
                  </span>
                </div>
                <div className="flex items-center space-x-4 mb-6">
                  <span className="text-2xl font-bold text-primary">
                    {productDetails.price} €
                  </span>
                </div>
                <div className="flex items-center space-x-4 mb-6">
                  <span className="text-muted-foreground">
                    Catégorie: {productDetails.category}
                  </span>
                  <span
                    className={`px-3 py-1 rounded text-sm ${
                      productDetails.stock > 5
                        ? 'bg-green-500/20 text-gray-400'
                        : productDetails.stock > 0
                          ? 'bg-yellow-500/20 text-yellow-400'
                          : 'bg-red-500/20 text-red-400'
                    }`}
                  >
                    {productDetails.stock > 5
                      ? 'En Stock'
                      : productDetails.stock > 0
                        ? 'Stock Limité'
                        : 'Rupture de Stock'}
                  </span>
                </div>
                <div className="glass-card p-6 mb-6">
                  <div className="flex items-center space-x-4 mb-6">
                    <span className="text-lg font-medium">Quantité:</span>
                    <div className="flex items-center space-x-3">
                      <button
                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                        className="p-2 glass-card hover:glow-on-hover animate-smooth"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="w-12 text-center font-semibold text-lg">
                        {quantity}
                      </span>
                      <button
                        onClick={() => setQuantity(quantity + 1)}
                        className="p-2 glass-card hover:glow-on-hover animate-smooth"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <button
                      onClick={handleAddToCart}
                      disabled={productDetails.stock === 0}
                      className="flex items-center justify-center space-x-2 py-3 gradient-primary text-primary-foreground rounded-lg hover:glow-on-hover animate-smooth font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <ShoppingCart className="w-5 h-5" />
                      <span>Ajouter au Panier</span>
                    </button>
                    <button
                      disabled={productDetails.stock === 0}
                      className="flex items-center justify-center space-x-2 py-3 gradient-primary text-primary-foreground rounded-lg hover:glow-on-hover animate-smooth font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
                      onClick={handleBuyNow}
                    >
                      <Euro className="w-5 h-5" />
                      <span>Acheter Maintenant</span>
                    </button>
                  </div>
                  <div className="flex items-center space-x-4 mt-4">
                    <button className="flex items-center space-x-2 text-muted-foreground hover:text-primary animate-smooth">
                      <Heart className="w-5 h-5" />
                      <span>Favoris</span>
                    </button>
                    <button
                      onClick={handleCopyURL}
                      className="flex items-center space-x-2 text-muted-foreground hover:text-primary animate-smooth"
                    >
                      <Share2 className="w-5 h-5" />
                      <span>Partager</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="glass-panel">
            <div className="flex border-b border-[hsla(var(--glass-border))]">
              {['description', 'reviews'].map((tab) => {
                return (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`px-6 py-4 font-medium capitalize transition-all ${activeTab === tab ? 'text-primary border-b-2 border-primary' : 'text-muted-foreground hover:text-foreground'}`}
                  >
                    {tab === 'reviews' ? 'avis' : 'description'}
                  </button>
                )
              })}
            </div>
            <div className="p-6">
              {activeTab === 'description' && (
                <div>
                  <h3 className="text-xl font-semibold text-foreground mb-4">
                    Description
                  </h3>
                  <p className="text-muted-foreground leading-relaxed">
                    {productDetails.description}
                  </p>
                </div>
              )}
              {activeTab === 'reviews' && (
                <>
                  <ReviewsContainer
                    product={productDetails}
                    productReviews={productReviews}
                  />
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

export default ProductDetail
