import { useState } from 'react'
import { Star } from 'lucide-react'

import { useAuth } from '../../hooks/useAuth'
import { useProducts } from '../../hooks/useProducts'

const ReviewsContainer = ({ product, productReviews }) => {
  const { authUser } = useAuth()
  const { isDeletingReview, isPostingReview, deleteReview, postReview } =
    useProducts()
  const [rating, setRating] = useState(1)
  const [comment, setComment] = useState('')

  const handleSubmitReview = (e) => {
    e.preventDefault()
    const data = new FormData()
    data.append('rating', rating)
    data.append('comment', comment)

    postReview({ productId: product.id, review: data })
  }

  return (
    <>
      {authUser && (
        <form onSubmit={handleSubmitReview} className="mb-8 space-y-4">
          <h4 className="text-lg font-semibold">Donnez votre Avis</h4>
          <div className="flex items-center space-x-2">
            {[...Array(5)].map((_, i) => {
              return (
                <button
                  key={i}
                  type="button"
                  onClick={() => setRating(i + 1)}
                  className={`text-2xl ${i < rating ? 'text-yellow-500' : 'text-gray-300'}`}
                >
                  ☆
                </button>
              )
            })}
          </div>
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            rows={4}
            placeholder="Écrivez votre avis ici..."
            className="w-full p-3 rounded-md border-border bg-background text-foreground"
          />
          <button
            type="submit"
            disabled={isPostingReview}
            className="px-6 py-2 rounded-lg bg-primary text-primary-foreground font-semibold hover:glow-on-hover animate-smooth disabled:opacity-50"
          >
            {isPostingReview ? 'Envoi...' : 'Soumettre Avis'}
          </button>
        </form>
      )}
      {productReviews && productReviews.length > 0 ? (
        <div className="space-y-6">
          {productReviews.map((review) => {
            return (
              <div key={review.review.id} className="glass-card p-6">
                <div className="flex items-center space-x-4">
                  <img
                    src={review.reviewer?.avatar?.url || '/avatar-holder.avif'}
                    alt={review?.reviewer?.name}
                    className="w-12 h-12 rounded-full text-foreground"
                  />
                  <div className="flex-1">
                    <div className="flex items-center space-x-4 mb-2">
                      <h4 className="font-semibold text-foreground">
                        {review?.reviewer?.name}
                      </h4>
                      <div className="flex">
                        {[...Array(5)].map((_, i) => {
                          return (
                            <Star
                              key={i}
                              className={`w-4 h-4 ${
                                i < Math.floor(product.ratings)
                                  ? 'text-yellow-400 fill-current'
                                  : 'text-gray-300'
                              }`}
                            />
                          )
                        })}
                      </div>
                    </div>
                    <p className="text-muted-foreground mb-2">
                      {review.comment}
                    </p>
                    {authUser?.id === review.reviewer?.id && (
                      <button
                        onClick={() =>
                          deleteReview(product.id, review.review._id)
                        }
                        className="my-6 w-fit flex items-center space-x-3 p-3 rounded-lg glass-card hover:glow-on-hover text-destructive hover:text-destructive-foreground group"
                      >
                        {isDeletingReview ? (
                          <>
                            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin">
                              {' '}
                              Suppression...
                            </div>
                          </>
                        ) : (
                          <span>Supprimer Avis</span>
                        )}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      ) : (
        <p className="text-muted-foreground">
          Aucun avis disponible. Soyez le premier à commenter cet article
        </p>
      )}
    </>
  )
}

export default ReviewsContainer
