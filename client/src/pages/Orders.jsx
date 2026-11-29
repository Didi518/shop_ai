import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Filter, Package, Truck, CheckCircle, XCircle } from 'lucide-react'

import { useAuth } from '../hooks/useAuth'
import { useOrders } from '../hooks/useOrders'

const Orders = () => {
  const navigate = useNavigate()
  const { authUser } = useAuth()
  const { fetchMyOrders, myOrders } = useOrders()
  const [statusFilter, setStatusFilter] = useState('all')

  useEffect(() => {
    fetchMyOrders()
  }, [fetchMyOrders])

  const filterOrders = myOrders.filter(
    (order) => statusFilter === 'all' || order.order_status === statusFilter,
  )

  const getStatusIcon = (status) => {
    switch (status) {
      case 'Processing':
        return <Package className="w-5 h-5 text-yellow-500" />

      case 'Shipped':
        return <Truck className="w-5 h-5 text-blue-500" />

      case 'Delivered':
        return <CheckCircle className="w-5 h-5 text-green-500" />

      case 'Cancelled':
        return <XCircle className="w-5 h-5 text-red-500" />

      default:
        return <Package className="w-5 h-5 text-yellow-500" />
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'Processing':
        return 'bg-yellow-500/20 text-yellow-400'

      case 'Shipped':
        return 'bg-blue-500/20 text-blue-400'

      case 'Delivered':
        return 'bg-green-500/20 text-green-400'

      case 'Cancelled':
        return 'bg-red-500/20 text-red-400'

      default:
        return 'bg-gray-500/20 text-gray-400'
    }
  }

  const statusArray = ['all', 'Processing', 'Shipped', 'Delivered', 'Cancelled']

  const formatStatusLabel = (status) => {
    switch (status) {
      case 'all':
        return 'Toutes'
      case 'Processing':
        return 'En Cours'
      case 'Shipped':
        return 'Expédiées'
      case 'Delivered':
        return 'Livrées'
      case 'Cancelled':
        return 'Annulées'
    }
  }

  if (!authUser) return navigate('/produits')

  return (
    <>
      <div className="min-h-screen pt-20">
        <div className="container mx-auto px-4 py-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-foreground mb-2">
              Mes Commandes
            </h1>
            <p className="text-muted-foreground">
              Suivre et gérer l'historique de vos commandes.
            </p>
          </div>
          <div className="glass-card p-4 mb-8">
            <div className="flex items-center space-x-4 flex-wrap">
              <div className="flex items-center space-x-2">
                <Filter className="w-5 h-5 text-primary" />
                <span className="font-medium">Filtres par Statut:</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {statusArray.map((status) => {
                  return (
                    <button
                      key={status}
                      onClick={() => setStatusFilter(status)}
                      className={`px-4 py-2 rounded-lg font-medium transition-all capitalize ${
                        statusFilter === status
                          ? 'gradient-primary text-primary-foreground'
                          : 'glass-card hover:glow-on-hover text-foreground'
                      }`}
                    >
                      {formatStatusLabel(status)}
                    </button>
                  )
                })}
              </div>
            </div>
          </div>
          {filterOrders.length === 0 ? (
            <div className="text-center glass-panel max-w-md mx-auto">
              <Package className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <h2 className="text-xl font-semibold text-foreground mb-2">
                Aucune Commande Trouvée
              </h2>
              <p className="text-muted-foreground">
                {statusFilter === 'all'
                  ? "Vous n'avez pas encore passé de commande."
                  : `Aucune commande ${formatStatusLabel(statusFilter) === 'En Cours' ? `"${formatStatusLabel(statusFilter)}"` : `"${formatStatusLabel(statusFilter).replace(/s$/, '')}"`} trouvée.`}
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {filterOrders.map((order) => {
                return (
                  <div key={order.id} className="glass-card p-6">
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6 space-y-4 md:space-y-0">
                      <div>
                        <h3 className="text-lg font-semibold from-foreground mb-1">
                          Commande #{order.id}
                        </h3>
                        <p className="text-muted-foreground">
                          Reçue le{' '}
                          {new Date(order.created_at).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="flex items-center space-x-4">
                        <div className="flex items-center space-x-2">
                          {getStatusIcon(order.order_status)}
                          <span
                            className={`px-3 py-1 rounded text-sm font-medium capitalize ${getStatusColor(order.order_status)}`}
                          >
                            {formatStatusLabel(order.order_status) ===
                            'En Cours'
                              ? formatStatusLabel(order.order_status)
                              : formatStatusLabel(order.order_status).replace(
                                  /s$/,
                                  '',
                                )}
                          </span>
                        </div>
                        <div className="text-right">
                          <p className="text-sm text-muted-foreground">Total</p>
                          <p className="text-xl font-bold text-primary">
                            {order.total_price} €
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="space-y-4">
                      {order?.order_items?.map((item) => {
                        return (
                          <div
                            key={item.order_item_id}
                            className="flex items-center space-x-4 p-4 bg-secondary/50 rounded-lg"
                          >
                            <img
                              src={item.image}
                              alt={item.title}
                              className="w-16 h-16 object-cover rounded-lg"
                            />
                            <div className="flex-1 min-w-0">
                              <h4 className="font-medium text-foreground truncate">
                                {item.title}
                              </h4>
                              <p className="text-sm text-muted-foreground">
                                Quantité: {item.quantity}
                              </p>
                            </div>
                            <div className="text-right">
                              <p className="font-semibold text-foreground">
                                {item.price} €
                              </p>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                    <div className="flex flex-wrap gap-3 mt-6 pt-6 border-t boder-[hsla(var(--glass-border))]">
                      <button className="px-4 py-2 glass-card hover:glow-on-hover animate-smooth text-sm">
                        Voir Détails
                      </button>
                      <button className="px-4 py-2 glass-card hover:glow-on-hover animate-smooth text-sm">
                        Suivi de Livraison
                      </button>
                      {order.order_status === 'Delivered' && (
                        <>
                          <Link
                            to={`/produits/${order.order_items[0].order_item_id}`}
                            className="px-4 py-2 glass-card hover:glow-on-hover animate-smooth text-sm"
                          >
                            Laisser un Avis
                          </Link>
                          <button className="px-4 py-2 glass-card hover:glow-on-hover animate-smooth text-sm">
                            Commander à Nouveau
                          </button>
                        </>
                      )}
                      {/* {order.order_status === 'Processing' && (
                        <button className="px-4 py-2 glass-card hover:glow-on-hover animate-smooth text-sm text-destructive">
                          Annuler la Commande
                        </button>
                      )} */}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </>
  )
}

export default Orders
