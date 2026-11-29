import { createUserTable } from '../models/userTable.js'
import { createOrdersTable } from '../models/ordersTable.js'
import { createProductsTable } from '../models/productTable.js'
import { createPaymentsTable } from '../models/paymentsTable.js'
import { createOrderItemsTable } from '../models/orderItemsTable.js'
import { createShippingInfoTable } from '../models/shippingInfoTable.js'
import { createProductReviewsTable } from '../models/productReviewsTable.js'

export const createTables = async () => {
  try {
    await createUserTable()
    await createProductsTable()
    await createProductReviewsTable()
    await createOrdersTable()
    await createOrderItemsTable()
    await createShippingInfoTable()
    await createPaymentsTable()
    console.log(`Les tables ont bien été créées`)
  } catch (error) {
    console.error('❌ Erreur lors de la création des tables:', error)
    throw new Error('❌ Echec lors de la création des tables:')
  }
}
