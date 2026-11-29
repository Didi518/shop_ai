import Stripe from 'stripe'

import database from '../database/db.js'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY)

export async function generatePaymentIntent(orderId, amountCents) {
  try {
    const paymentIntent = await stripe.paymentIntents.create({
      amount: amountCents,
      currency: 'eur',
    })

    await database.query(
      `
        INSERT INTO payments (
          order_id,
          payment_type,
          payment_status,
          payment_intent_id
        )
        VALUES ($1, $2, $3, $4)
      `,
      [orderId, 'Online', 'Pending', paymentIntent.id],
    )

    return {
      success: true,
      clientSecret: paymentIntent.client_secret,
    }
  } catch (error) {
    console.error(
      'Erreur lors de la création du PaymentIntent:',
      error.message || error,
    )

    return {
      success: false,
      error: error.message,
    }
  }
}
