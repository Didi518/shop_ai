import database from '../database/db.js'
import { getPagination } from '../helpers/getPagination.js'
import ErrorHandler from '../middlewares/errorMiddleware.js'
import { catchAsyncErrors } from '../middlewares/catchAsyncError.js'
import { generatePaymentIntent } from '../utils/generatePaymentIntent.js'

export const placeNewOrder = catchAsyncErrors(async (req, res, next) => {
  const {
    full_name,
    address,
    pin_code,
    city,
    state,
    country,
    phone,
    orderedItems,
  } = req.body
  if (!full_name || !address || !pin_code || !city || !country || !phone) {
    return next(
      new ErrorHandler(
        "Veuillez fournir toutes les informations d'expédition",
        400,
      ),
    )
  }

  let items

  try {
    items = Array.isArray(orderedItems)
      ? orderedItems
      : JSON.parse(orderedItems)
  } catch {
    return next(new ErrorHandler('Panier invalide.', 400))
  }

  if (!Array.isArray(items) || items.length === 0) {
    return next(new ErrorHandler("Aucun article n'a été commandé.", 400))
  }

  for (const item of items) {
    if (
      !item?.product?.id ||
      !Number.isInteger(item.quantity) ||
      item.quantity <= 0
    ) {
      return next(new ErrorHandler('Article ou quantité invalide.', 400))
    }
  }

  const productIds = [...new Set(items.map((item) => item.product.id))]

  const { rows: products } = await database.query(
    `
      SELECT id, price, stock, name, images
      FROM products
      WHERE id = ANY($1::uuid[])
    `,
    [productIds],
  )

  const productsMap = new Map(products.map((product) => [product.id, product]))

  let subtotalCents = 0

  const orderItems = []

  for (const item of items) {
    const product = productsMap.get(item.product.id)

    if (!product) {
      return next(
        new ErrorHandler(`Produit introuvable : ${item.product.id}`, 404),
      )
    }

    if (item.quantity > product.stock) {
      return next(
        new ErrorHandler(
          `Seulement ${product.stock} unité${
            product.stock > 1 ? 's' : ''
          } disponible${product.stock > 1 ? 's' : ''} pour ${product.name}`,
          400,
        ),
      )
    }

    const priceCents = Math.round(Number(product.price) * 100)

    subtotalCents += priceCents * item.quantity

    orderItems.push({
      productId: product.id,
      quantity: item.quantity,
      price: product.price,
      image: product.images?.[0]?.url || '',
      title: product.name,
    })
  }

  const taxRate = 0.2

  const taxCents = Math.round(subtotalCents * taxRate)

  const shippingCents = subtotalCents >= 5000 ? 0 : 200

  const totalCents = subtotalCents + taxCents + shippingCents

  const totalPrice = totalCents / 100
  const taxPrice = taxCents / 100
  const shippingPrice = shippingCents / 100

  const client = await database.connect()

  let orderId

  try {
    await client.query('BEGIN')

    const {
      rows: [order],
    } = await client.query(
      `
        INSERT INTO orders (
          buyer_id,
          total_price,
          tax_price,
          shipping_price
        )
        VALUES ($1, $2, $3, $4)
        RETURNING id
      `,
      [req.user.id, totalPrice, taxPrice, shippingPrice],
    )

    orderId = order.id

    const values = []
    const placeholders = []

    orderItems.forEach((item, index) => {
      const offset = index * 6

      values.push(
        orderId,
        item.productId,
        item.quantity,
        item.price,
        item.image,
        item.title,
      )

      placeholders.push(
        `($${offset + 1}, $${offset + 2}, $${offset + 3}, $${offset + 4}, $${offset + 5}, $${offset + 6})`,
      )
    })

    await client.query(
      `
        INSERT INTO order_items (
          order_id,
          product_id,
          quantity,
          price,
          image,
          title
        )
        VALUES ${placeholders.join(', ')}
      `,
      values,
    )

    await client.query(
      `
        INSERT INTO shipping_info (
          order_id,
          full_name,
          state,
          city,
          country,
          address,
          pin_code,
          phone
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      `,
      [orderId, full_name, state, city, country, address, pin_code, phone],
    )

    await client.query('COMMIT')
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    client.release()
  }

  const paymentResponse = await generatePaymentIntent(orderId, totalCents)

  if (!paymentResponse.success) {
    return next(
      new ErrorHandler(
        'Échec de la création du paiement. Merci de réessayer.',
        500,
      ),
    )
  }

  return res.status(201).json({
    success: true,
    message: 'Commande créée. Veuillez procéder au paiement.',
    paymentIntent: paymentResponse.clientSecret,
    total_price: totalPrice,
  })
})

export const fetchSingleOrder = catchAsyncErrors(async (req, res, next) => {
  const { orderId } = req.params
  const result = await database.query(
    `
      SELECT o.*,
      COALESCE(
        json_agg(
          json_build_object(
            'order_item_id', oi.id,
            'order_id', oi.order_id,
            'product_id', oi.product_id,
            'quantity', oi.quantity,
            'price', oi.price
          )
        )
        FILTER (WHERE oi.id IS NOT NULL), '[]'
      ) AS order_items,
      json_build_object(
        'full_name', s.full_name,
        'address', s.address,
        'pin_code', s.pin_code,
        'city', s.city,
        'state', s.state,
        'country', s.country,
        'phone', s.phone
      ) AS shipping_info
      FROM orders o
      LEFT JOIN order_items oi ON o.id = oi.order_id
      LEFT JOIN shipping_info s ON o.id = s.order_id
      WHERE o.id = $1
      GROUP BY o.id, s.id
    `,
    [orderId],
  )

  if (result.rows.length === 0) {
    return next(new ErrorHandler('Commande introuvable', 404))
  }

  res.status(200).json({
    success: true,
    message: 'Commande récupérée',
    order: result.rows[0],
  })
})

export const fetchMyOrders = catchAsyncErrors(async (req, res, _next) => {
  const result = await database.query(
    `
      SELECT o.*,
      COALESCE(
        json_agg(
          json_build_object(
            'order_item_id', oi.id,
            'order_id', oi.order_id,
            'quantity', oi.quantity,
            'price', oi.price,
            'image', oi.image,
            'title', oi.title
          )
        )
        FILTER (WHERE oi.id IS NOT NULL), '[]'
      ) AS order_items,
      json_build_object(
        'full_name', s.full_name,
        'address', s.address,
        'pin_code', s.pin_code,
        'city', s.city,
        'state', s.state,
        'country', s.country,
        'phone', s.phone
      ) AS shipping_info
      FROM orders o
      LEFT JOIN order_items oi ON o.id = oi.order_id
      LEFT JOIN shipping_info s ON o.id = s.order_id
      WHERE o.buyer_id = $1
      GROUP BY o.id, s.id
    `,
    [req.user.id],
  )

  res.status(200).json({
    success: true,
    message: 'Toutes les commandes ont été récupérées',
    orders: result.rows,
  })
})

export const fetchAllOrders = catchAsyncErrors(async (req, res, _next) => {
  const countResult = await database.query(`
  SELECT COUNT(*)::int AS total
  FROM orders
`)

  const totalItems = countResult.rows[0].total

  const { page, limit, offset, totalPages, hasNextPage, hasPrevPage } =
    getPagination(req.query.page, totalItems, 10)

  const result = await database.query(
    `
      SELECT o.*,
      COALESCE(
        json_agg(
          json_build_object(
            'order_item_id', oi.id,
            'order_id', oi.order_id,
            'quantity', oi.quantity,
            'price', oi.price,
            'image', oi.image,
            'title', oi.title
          )
        )
        FILTER (WHERE oi.id IS NOT NULL), '[]'
      )
      AS order_items,
      json_build_object(
        'full_name', s.full_name,
        'address', s.address,
        'pin_code', s.pin_code,
        'city', s.city,
        'state', s.state,
        'country', s.country,
        'phone', s.phone
      ) AS shipping_info
      FROM orders o
      LEFT JOIN order_items oi ON o.id = oi.order_id
      LEFT JOIN shipping_info s ON o.id = s.order_id
      GROUP BY o.id, s.id
      ORDER BY o.created_at DESC
      LIMIT $1 OFFSET $2
    `,
    [limit, offset],
  )

  res.status(200).json({
    success: true,
    message: 'Toutes les commandes ont été récupérées',
    orders: result.rows,
    pagination: {
      page,
      limit,
      totalItems,
      totalPages,
      hasNextPage,
      hasPrevPage,
    },
  })
})

export const updateOrderStatus = catchAsyncErrors(async (req, res, next) => {
  const { status } = req.body
  if (!status) {
    return next(new ErrorHandler('Le statut de la commande est requis.', 400))
  }

  const { orderId } = req.params
  const result = await database.query(
    `
      SELECT * FROM orders WHERE id = $1
    `,
    [orderId],
  )
  if (result.rows.length === 0) {
    return next(new ErrorHandler('Commande introuvable', 404))
  }

  const updatedOrder = await database.query(
    `
      UPDATE orders SET order_status = $1 WHERE id = $2 RETURNING *
    `,
    [status, orderId],
  )

  res.status(200).json({
    success: true,
    message: 'Statut de la commande mis à jour',
    updatedOrder: updatedOrder.rows[0],
  })
})

export const deleteOrder = catchAsyncErrors(async (req, res, next) => {
  const { orderId } = req.params
  const results = await database.query(
    `
      DELETE FROM orders WHERE id = $1 RETURNING *
    `,
    [orderId],
  )
  if (results.rows.length === 0) {
    return next(new ErrorHandler('Commande introuvable', 404))
  }

  res.status(200).json({
    success: true,
    message: 'Commande supprimée',
    deletedOrder: results.rows[0],
  })
})
