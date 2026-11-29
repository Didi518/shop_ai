import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { Search, Sparkles, Star, Filter } from 'lucide-react'

import { categories } from '../data/products'
import { usePopup } from '../hooks/usePopup'
import { useProducts } from '../hooks/useProducts'
import Pagination from '../components/Products/Pagination'
import ProductCard from '../components/Products/ProductCard'
import AISearchModal from '../components/Products/AISearchModal'

const Products = () => {
  const useQuery = () => {
    return new URLSearchParams(useLocation().search)
  }

  const { toggleAIModal } = usePopup()
  const { fetchAllProducts, pagination, products } = useProducts()
  const query = useQuery()
  const searchTerms = query.get('search')
  const searchedCategory = query.get('category')
  const [currentPage, setCurrentPage] = useState(1)
  const [availability, setAvailability] = useState('')
  const [selectedRating, setSelectedRating] = useState(0)
  const [priceRange, setPriceRange] = useState([0, 1000])
  const [searchQuery, setSearchQuery] = useState(searchTerms || '')
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState(
    searchedCategory || '',
  )

  useEffect(() => {
    fetchAllProducts({
      category: selectedCategory,
      price: `${priceRange[0]}-${priceRange[1]}`,
      search: searchQuery,
      ratings: selectedRating,
      availability: availability,
      page: currentPage,
    })
  }, [
    availability,
    currentPage,
    fetchAllProducts,
    priceRange,
    searchQuery,
    selectedCategory,
    selectedRating,
  ])

  const totalPages = pagination?.totalPages ?? 0

  return (
    <>
      <div className="min-h-screen pt-20">
        <div className="container mx-auto px-4">
          <div className="flex flex-col lg:flex-row gap-8">
            <button
              onClick={() => setIsMobileFilterOpen(!isMobileFilterOpen)}
              className="lg:hidden mb-4 p-3 glass-card hover:glow-on-hover animate-smooth flex items-center space-x-2"
            >
              <Filter className="w-5 h-5" />
              <span>Filtres</span>
            </button>
            <div
              className={`lg:block ${
                isMobileFilterOpen ? 'block' : 'hidden'
              } w-full lg:w-80 space-y-6`}
            >
              <div className="glass-panel">
                <h2 className="text-xl font-semibold text-foreground mb-6">
                  Filtres
                </h2>
                <div className="mb-6">
                  <h3 className="text-lg font-medium text-foreground mb-3">
                    Gamme de Prix
                  </h3>
                  <div className="space-y-2">
                    <input
                      type="range"
                      min="0"
                      max="1000"
                      value={priceRange[1]}
                      onChange={(e) =>
                        setPriceRange([priceRange[0], parseInt(e.target.value)])
                      }
                      className="w-full"
                    />
                    <div className="flex justify-between text-sm text-muted-foreground">
                      <span>{priceRange[0]} €</span>
                      <span>{priceRange[1]} €</span>
                    </div>
                  </div>
                </div>
                <div className="mb-6">
                  <h3 className="text-lg font-medium text-foreground mb-3">
                    Notes
                  </h3>
                  <div className="space-y-2">
                    {[4, 3, 2, 1].map((rating) => {
                      return (
                        <button
                          key={rating}
                          onClick={() =>
                            setSelectedRating(
                              selectedRating === rating ? 0 : rating,
                            )
                          }
                          className={`flex items-center space-x-2 w-full p-2 rounded ${
                            selectedRating === rating
                              ? 'bg-primary/20'
                              : 'hover:bg-secondary'
                          }`}
                        >
                          {[...Array(5)].map((_, i) => {
                            return (
                              <Star
                                key={i}
                                className={`w-4 h-4 ${
                                  i < rating
                                    ? 'text-yellow-400 fill-current'
                                    : 'text-gray-300'
                                }
                              `}
                              />
                            )
                          })}
                        </button>
                      )
                    })}
                  </div>
                </div>
                <div className="mb-6">
                  {' '}
                  <h3 className="text-lg font-medium text-foreground mb-3">
                    Disponibilité
                  </h3>
                  <div className="space-y-2">
                    {['in-stock', 'limited', 'out-of-stock'].map((status) => {
                      return (
                        <button
                          key={status}
                          onClick={() =>
                            setAvailability(
                              availability === status ? '' : status,
                            )
                          }
                          className={`w-full p-2 text-left rounded ${
                            availability === status
                              ? 'bg-primary/20'
                              : 'hover:bg-secondary'
                          }`}
                        >
                          {status === 'in-stock'
                            ? 'En Stock'
                            : status === 'limited'
                              ? 'Stock Limité'
                              : 'Indisponible'}
                        </button>
                      )
                    })}
                  </div>
                </div>
                <div className="mb-6">
                  <h3 className="text-lg font-medium text-foreground mb-3">
                    Catégories
                  </h3>
                  <div className="space-y-2">
                    <button
                      onClick={() => setSelectedCategory('')}
                      className={`w-full p-2 text-left rounded ${
                        !selectedCategory
                          ? 'bg-primary/20'
                          : 'hover:bg-secondary'
                      }`}
                    >
                      Toutes les Catégories
                    </button>
                    {categories.map((category) => {
                      return (
                        <button
                          key={category.id}
                          onClick={() => setSelectedCategory(category.name)}
                          className={`w-full p-2 text-left rounded ${
                            selectedCategory === category.name
                              ? 'bg-primary/20'
                              : 'hover:bg-secondary'
                          }`}
                        >
                          {category.name}
                        </button>
                      )
                    })}
                  </div>
                </div>
              </div>
            </div>
            <div className="flex-1">
              <div className="mb-8 flex max-[440px]:flex-col items-center gap-2">
                <div className="relative w-[-webkit-fill-available]">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <input
                    type="text"
                    placeholder="Rechercher..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 bg-secondary border border-border rounded-lg focus:outline-none text-foreground placeholder-muted-foreground"
                  />
                </div>
                <button
                  className="relative inline-flex items-center justify-center p-0.5 overflow-hidden text-sm font-medium text-gray-900 rounded-lg group bg-linear-to-br from-purple-500 to-pink-500 group-hover:from-purple-500 group-hover:to-pink-500 hover:text-white dark:text-white focus:ring-4 focus:outline-none focus:ring-purple-200 dark:focus:ring-purple-800 max-[440px]:min-w-full min-w-33"
                  onClick={toggleAIModal}
                >
                  <span className="relative w-full px-5 py-3 transition-all ease-in duration-75 bg-white dark:bg-gray-900 rounded-md group-hover:bg-transparent group-hover:dark:bg-transparent flex justify-center items-center gap-2">
                    <Sparkles className="w-5 h-5" />
                    <span>IA</span>
                  </span>
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
              {totalPages > 1 && (
                <Pagination
                  currentPage={pagination?.page ?? 1}
                  totalPages={pagination?.totalPages ?? 0}
                  onPageChange={setCurrentPage}
                />
              )}
              {products.length === 0 && (
                <div className="text-center py-12">
                  <p className="text-muted-foreground">
                    Aucun produit trouvé selon vos critères
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
        <AISearchModal />
      </div>
    </>
  )
}

export default Products
