import cors from 'cors'
import Stripe from 'stripe'
import express from 'express'
import { config } from 'dotenv'
import cookieParser from 'cookie-parser'
import fileUpload from 'express-fileupload'

import database from './database/db.js'
import authRouter from './router/authRoutes.js'
import adminRouter from './router/adminRoutes.js'
import orderRouter from './router/orderRoutes.js'
import productRouter from './router/productRoutes.js'
import { createTables } from './utils/createTables.js'
import { errorMiddleware } from './middlewares/errorMiddleware.js'

const app = express()

config({ path: './config/config.env' })

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY)

app.use(
  cors({
    origin: [process.env.FRONTEND_URL, process.env.DASHBOARD_URL],
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    credentials: true,
  }),
)

app.post(
  '/api/v1/payment/webhook',
  express.raw({ type: 'application/json' }),
  async (req, res) => {
    const sig = req.headers['stripe-signature']
    let event

    try {
      event = stripe.webhooks.constructEvent(
        req.body,
        sig,
        process.env.STRIPE_WEBHOOK_SECRET,
      )
    } catch (error) {
      return res.status(400).send(`Erreur Webhook: ${error.message || error}`)
    }

    if (event.type !== 'payment_intent.succeeded') {
      return res.sendStatus(200)
    }

    const paymentIntent = event.data.object
    const paymentIntentId = paymentIntent.id

    const client = await database.connect()

    try {
      await client.query('BEGIN')

      const paymentResult = await client.query(
        `
          SELECT *
          FROM payments
          WHERE payment_intent_id = $1
          FOR UPDATE
        `,
        [paymentIntentId],
      )

      if (paymentResult.rows.length === 0) {
        throw new Error(`Paiement introuvable: ${paymentIntentId}`)
      }

      const payment = paymentResult.rows[0]

      if (payment.payment_status === 'Paid') {
        await client.query('COMMIT')
        return res.sendStatus(200)
      }

      const orderId = payment.order_id

      await client.query(
        `
          UPDATE payments
          SET payment_status = $1
          WHERE payment_intent_id = $2
        `,
        ['Paid', paymentIntentId],
      )

      await client.query(
        `
          UPDATE orders
          SET paid_at = NOW()
          WHERE id = $1
        `,
        [orderId],
      )

      const { rows: orderedItems } = await client.query(
        `
          SELECT product_id, quantity
          FROM order_items
          WHERE order_id = $1
        `,
        [orderId],
      )

      for (const item of orderedItems) {
        await client.query(
          `
            UPDATE products
            SET stock = stock - $1
            WHERE id = $2
          `,
          [item.quantity, item.product_id],
        )
      }

      await client.query('COMMIT')

      return res.sendStatus(200)
    } catch (error) {
      await client.query('ROLLBACK')

      console.error('Erreur lors du traitement du webhook Stripe:', error)

      return res
        .status(500)
        .send(
          `Erreur lors du traitement du paiement: ${error.message || error}`,
        )
    } finally {
      client.release()
    }
  },
)

app.use(cookieParser())
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

app.use(
  fileUpload({
    tempFileDir: './tmp',
    useTempFiles: true,
  }),
)

app.use('/api/v1/auth', authRouter)
app.use('/api/v1/admin', adminRouter)
app.use('/api/v1/products', productRouter)
app.use('/api/v1/orders', orderRouter)

createTables()

app.use(errorMiddleware)

export default app
