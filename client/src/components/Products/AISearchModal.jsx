import axios from 'axios'
import { useState } from 'react'
import { X, Search, Sparkles } from 'lucide-react'

import { usePopup } from '../../hooks/usePopup'
import { useProducts } from '../../hooks/useProducts'

const AISearchModal = () => {
  const [userPrompt, setUserPrompt] = useState('')
  const { isAIPopupOpen, toggleAIModal } = usePopup()
  const { aiSearching, fetchProductWithAI } = useProducts()

  const exampleText = [
    'Trouve le meilleur GPU adapté pour la Ryzen 5600X',
    'Trouve toutes les vestes en cuir pour homme',
    'Trouve toutes les chemises rouges pour moi',
  ]

  const handleSearch = (e) => {
    e.preventDefault()

    const prompt = userPrompt.trim()
    if (!prompt) return

    fetchProductWithAI(prompt)
      .unwrap()
      .then(() => toggleAIModal())
  }

  if (!isAIPopupOpen) return null

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-background/95 backdrop-blur-md border border-border rounded-2xl p-8 w-full max-w-2xl">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-linear-to-br from-purple-500 to-blue-500 rounded-full flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <h2 className="text-2xl font-bold text-foreground">
              Recherche de Produit par IA
            </h2>
          </div>
          <button
            onClick={toggleAIModal}
            className="p-2 rounded-lg hover:bg-secondary transition-colors"
          >
            <X className="w-5 h-5 text-foreground" />
          </button>
        </div>
        <p className="text-muted-foreground">
          Décrivez le produit que vous recherchez et notre IA vous proposera les
          meilleurs résultats.
        </p>
        <form onSubmit={handleSearch} className="space-y-6">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <input
              type="text"
              placeholder="Ex: Casque sans fil pour gaming avec micro et réduction de bruit"
              value={userPrompt}
              onChange={(e) => setUserPrompt(e.target.value)}
              className="w-full pl-12 pr-4 bg-secondary border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-foreground placeholder-muted-foreground"
              required
              autoFocus
            />
          </div>
          <button
            type="submit"
            disabled={aiSearching || !userPrompt.trim()}
            className={`w-full py-4 bg-linear-to-r from-purple-500 to-blue-500 text-white rounded-lg font-semibold hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2 ${
              aiSearching && 'animate-pulse'
            }`}
          >
            {aiSearching ? (
              <>
                <div
                  className={`w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin`}
                />
                <span>La magie de l'IA opère...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5" />
                <span>Rechercher avec l'IA</span>
              </>
            )}
          </button>
        </form>
        <div className="mt-6">
          <p className="text-sm text-muted-foreground mb-3">
            Exemples de demandes que vous pouvez essayer:
          </p>
          <div className="flex flex-wrap gap-2">
            {exampleText.map((example) => (
              <button
                key={example}
                onClick={() => setUserPrompt(example)}
                className="px-3 py-1 bg-secondary text-foreground rounded-full text-sm hover:bg-primary hover:text-primary-foreground transition-colors"
              >
                {example}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default AISearchModal
