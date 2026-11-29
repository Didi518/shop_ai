import { useProducts } from '../hooks/useProducts'
import HeroSlider from '../components/Home/HeroSlider'
import CategoryGrid from '../components/Home/CategoryGrid'
import ProductSlider from '../components/Home/ProductSlider'
import FeatureSection from '../components/Home/FeatureSection'
import NewsletterSection from '../components/Home/NewsletterSection'

const Index = () => {
  const { topRatedProducts, newProducts } = useProducts()

  return (
    <div className="min-h-screen">
      <HeroSlider />
      <div className="container mx-auto px-4 pt-20">
        <CategoryGrid />
        {newProducts.length > 0 && (
          <ProductSlider title="Nouveautés" products={newProducts} />
        )}
        {topRatedProducts.length > 0 && (
          <ProductSlider title="Les Mieux Notés" products={topRatedProducts} />
        )}
        <FeatureSection />
        <NewsletterSection />
      </div>
    </div>
  )
}

export default Index
