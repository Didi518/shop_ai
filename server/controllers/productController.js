import { v2 as cloudinary } from 'cloudinary'

import database from '../database/db.js'
import { getPagination } from '../helpers/getPagination.js'
import ErrorHandler from '../middlewares/errorMiddleware.js'
import { catchAsyncErrors } from '../middlewares/catchAsyncError.js'
import { getAiRecommendation } from '../utils/getAiRecommendation.js'
import { deleteCloudinaryImages } from '../helpers/deleteCloudinaryImages.js'
import { deleteTempFiles } from '../helpers/deleteTempFiles.js'

export const createProduct = catchAsyncErrors(async (req, res, next) => {
  const { name, description, price, category, stock } = req.body
  const created_by = req.user.id

  if (!name || !description || !category || price == null || stock == null) {
    return next(new ErrorHandler('Veuillez remplir tous les champs', 400))
  }

  let uploadedImages = []

  try {
    if (req.files?.images) {
      const images = Array.isArray(req.files.images)
        ? req.files.images
        : [req.files.images]

      for (const image of images) {
        const result = await cloudinary.uploader.upload(image.tempFilePath, {
          folder: 'Ecommerce_Products_Images',
          width: 1000,
          crop: 'scale',
        })

        uploadedImages.push({
          url: result.secure_url,
          public_id: result.public_id,
        })
      }
    }
  } catch (error) {
    console.error(
      'Erreur lors du téléchargement des images sur Cloudinary',
      error,
    )

    return next(
      new ErrorHandler('Erreur lors du téléchargement des images', 500),
    )
  } finally {
    await deleteTempFiles(req.files)
  }

  let product

  try {
    product = await database.query(
      `INSERT INTO products
       (name, description, price, category, stock, images, created_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [
        name,
        description,
        price,
        category,
        stock,
        JSON.stringify(uploadedImages),
        created_by,
      ],
    )
  } catch (error) {
    console.error('Erreur lors de la création du produit', error)

    if (uploadedImages.length) {
      await deleteCloudinaryImages(uploadedImages)
    }

    return next(new ErrorHandler('Erreur lors de la création du produit', 500))
  }

  res.status(201).json({
    success: true,
    message: 'Produit ajouté',
    product: product.rows[0],
  })
})

export const fetchAllProducts = catchAsyncErrors(async (req, res, next) => {
  const { availability, price, category, ratings, search } = req.query

  const conditions = []
  const values = []
  let index = 1

  if (availability === 'in-stock') {
    conditions.push(`p.stock > 5`)
  } else if (availability === 'limited') {
    conditions.push(`p.stock > 0 AND p.stock <= 5`)
  } else if (availability === 'out-of-stock') {
    conditions.push(`p.stock = 0`)
  }

  if (price !== undefined) {
    const [minPrice, maxPrice] = price.split('-')

    const min = Number(minPrice)
    const max = Number(maxPrice)

    if (
      !Number.isFinite(min) ||
      !Number.isFinite(max) ||
      min < 0 ||
      max < min
    ) {
      return next(new ErrorHandler('Prix invalide', 400))
    }

    conditions.push(`p.price BETWEEN $${index} AND $${index + 1}`)
    values.push(min, max)
    index += 2
  }

  if (category) {
    const normalizedCategory = category.trim()

    conditions.push(`p.category ILIKE $${index}`)
    values.push(`%${normalizedCategory}%`)
    index++
  }

  if (ratings !== undefined) {
    const minRating = Number(ratings)

    if (!Number.isFinite(minRating) || minRating < 0 || minRating > 5) {
      return next(new ErrorHandler('Note invalide', 400))
    }

    conditions.push(`p.ratings >= $${index}`)
    values.push(minRating)
    index++
  }

  if (search) {
    conditions.push(`(p.name ILIKE $${index} OR p.description ILIKE $${index})`)
    values.push(`%${search}%`)
    index++
  }

  const whereClause = conditions.length
    ? `WHERE ${conditions.join(' AND ')}`
    : ''

  const totalProductsResult = await database.query(
    `SELECT COUNT(*) FROM products p ${whereClause}`,
    values,
  )

  const totalProducts = parseInt(totalProductsResult.rows[0].count)

  const pagination = getPagination(req.query.page, totalProducts)

  const limitPlaceholder = `$${index}`
  values.push(pagination.limit)
  index++
  const offsetPlaceholder = `$${index}`
  values.push(pagination.offset)
  index++

  const query = `
    SELECT p.*,
    COUNT(r.id) AS review_count
    FROM products p
    LEFT JOIN product_reviews r ON p.id = r.product_id
    ${whereClause}
    GROUP BY p.id
    ORDER BY p.created_at DESC
    LIMIT ${limitPlaceholder}
    OFFSET ${offsetPlaceholder}
    `

  const result = await database.query(query, values)

  const newProductsQuery = `
    SELECT p.*,
    COUNT(r.id) AS review_count
    FROM products p
    LEFT JOIN product_reviews r ON p.id = r.product_id
    WHERE p.created_at >= NOW() - INTERVAL '30 days'
    GROUP BY p.id
    ORDER BY p.created_at DESC
    LIMIT 8
  `
  const newProductsResult = await database.query(newProductsQuery)

  const topRatedQuery = `
    SELECT p.*,
    COUNT(r.id) AS review_count
    FROM products p
    LEFT JOIN product_reviews r ON p.id = r.product_id
    WHERE p.ratings >= 4.5
    GROUP BY p.id
    ORDER BY p.ratings DESC, p.created_at DESC
    LIMIT 8
  `
  const topRatedResult = await database.query(topRatedQuery)

  res.status(200).json({
    success: true,
    products: result.rows,
    pagination,
    newProducts: newProductsResult.rows,
    topRatedProducts: topRatedResult.rows,
  })
})

export const updateProduct = catchAsyncErrors(async (req, res, next) => {
  const { productId } = req.params
  const { name, description, price, category, stock } = req.body

  if (!name || !description || !category || price == null || stock == null) {
    return next(new ErrorHandler('Veuillez remplir tous les champs', 400))
  }

  const numericPrice = Number(
    String(price).replace(/\s/g, '').replace(',', '.'),
  )

  const numericStock = Number(stock)

  if (!Number.isFinite(numericPrice) || !Number.isFinite(numericStock)) {
    return next(new ErrorHandler('Prix ou stock invalide', 400))
  }

  const result = await database.query(
    `UPDATE products
   SET name = $1,
       description = $2,
       price = $3,
       category = $4,
       stock = $5
   WHERE id = $6
   RETURNING *`,
    [name, description, numericPrice, category, numericStock, productId],
  )

  if (result.rows.length === 0) {
    return next(new ErrorHandler('Produit introuvable', 404))
  }

  res.status(200).json({
    success: true,
    message: 'Produit mis à jour',
    updatedProduct: result.rows[0],
  })
})

export const deleteProduct = catchAsyncErrors(async (req, res, next) => {
  const { productId } = req.params

  const productToDelete = await database.query(
    'SELECT * FROM products WHERE id = $1',
    [productId],
  )
  if (productToDelete.rows.length === 0) {
    return next(new ErrorHandler('Produit introuvable', 404))
  }

  const images = productToDelete.rows[0].images

  console.log('DELETE PRODUCT HIT')

  const deleteResult = await database.query(
    'DELETE FROM products WHERE id = $1 RETURNING *',
    [productId],
  )
  if (deleteResult.rows.length === 0) {
    return next(new ErrorHandler('Echec de la suppression du produit', 500))
  }

  if (images?.length) {
    await deleteCloudinaryImages(images)
  }

  res.status(200).json({
    success: true,
    message: 'Produit supprimé',
  })
})

export const fetchSingleProduct = catchAsyncErrors(async (req, res, next) => {
  const { productId } = req.params

  const result = await database.query(
    `
      SELECT
        p.*,
        COALESCE(
          json_agg(
            json_build_object(
              'review_id', r.id,
              'rating', r.rating,
              'comment', r.comment,
              'reviewer', json_build_object(
                'id', u.id,
                'name', u.name,
                'avatar', u.avatar
              )
            )
          ) FILTER (WHERE r.id IS NOT NULL),
          '[]'
        ) AS reviews
      FROM products p
      LEFT JOIN product_reviews r ON p.id = r.product_id
      LEFT JOIN users u ON r.user_id = u.id
      WHERE p.id = $1
      GROUP BY p.id
    `,
    [productId],
  )

  if (result.rows.length === 0) {
    return next(new ErrorHandler('Produit introuvable', 404))
  }

  res.status(200).json({
    success: true,
    message: 'Produit récupéré',
    product: result.rows[0],
  })
})

export const postProductReview = catchAsyncErrors(async (req, res, next) => {
  const { productId } = req.params
  const { rating, comment } = req.body
  if (rating == null || !comment?.trim()) {
    return next(
      new ErrorHandler('Veuillez fournir une note et un commentaire', 400),
    )
  }

  const numericRating = Number(rating)

  if (
    !Number.isFinite(numericRating) ||
    numericRating < 0 ||
    numericRating > 5
  ) {
    return next(new ErrorHandler('Note invalide', 400))
  }

  const purchasedCheckQuery = `
      SELECT oi.product_id
      FROM order_items oi
      JOIN orders o ON o.id = oi.order_id
      JOIN payments p ON p.order_id = o.id
      WHERE o.buyer_id = $1
      AND oi.product_id = $2
      AND p.payment_status = 'Paid'
      LIMIT 1
    `

  const { rows } = await database.query(purchasedCheckQuery, [
    req.user.id,
    productId,
  ])
  if (rows.length === 0) {
    return res.status(403).json({
      success: false,
      message:
        "Vous ne pouvez pas laisser un avis sur ce produit car vous ne l'avez pas acheté",
    })
  }

  const product = await database.query('SELECT * FROM products WHERE id = $1', [
    productId,
  ])
  if (product.rows.length === 0) {
    return next(new ErrorHandler('Produit introuvable', 404))
  }

  const isAlreadyReviewed = await database.query(
    `
      SELECT * FROM product_reviews WHERE product_id = $1 AND user_id = $2
    `,
    [productId, req.user.id],
  )

  let review
  if (isAlreadyReviewed.rows.length > 0) {
    review = await database.query(
      'UPDATE product_reviews SET rating = $1, comment = $2 WHERE product_id = $3 AND user_id = $4 RETURNING *',
      [numericRating, comment, productId, req.user.id],
    )
  } else {
    review = await database.query(
      'INSERT INTO product_reviews (product_id, user_id, rating, comment) VALUES ($1, $2, $3, $4) RETURNING *',
      [productId, req.user.id, numericRating, comment],
    )
  }

  const allReviews = await database.query(
    `
    SELECT COALESCE(AVG(rating), 0) AS avg_rating
    FROM product_reviews
    WHERE product_id = $1
  `,
    [productId],
  )

  const newAvgRating = allReviews.rows[0].avg_rating

  const updatedProduct = await database.query(
    `
      UPDATE products SET ratings = $1 WHERE id = $2 RETURNING *
    `,
    [newAvgRating, productId],
  )

  res.status(200).json({
    success: true,
    message: 'Avis posté',
    review: review.rows[0],
    updatedProduct: updatedProduct.rows[0],
  })
})

export const deleteReview = catchAsyncErrors(async (req, res, next) => {
  const { productId } = req.params

  const review = await database.query(
    'DELETE FROM product_reviews WHERE product_id = $1 AND user_id = $2 RETURNING *',
    [productId, req.user.id],
  )
  if (review.rows.length === 0) {
    return next(new ErrorHandler('Avis introuvable', 404))
  }

  const allReviews = await database.query(
    `
    SELECT COALESCE(AVG(rating), 0) AS avg_rating
    FROM product_reviews
    WHERE product_id = $1
  `,
    [productId],
  )

  const newAvgRating = allReviews.rows[0].avg_rating

  const updatedProduct = await database.query(
    `
      UPDATE products SET ratings = $1 WHERE id = $2 RETURNING *
    `,
    [newAvgRating, productId],
  )

  res.status(200).json({
    success: true,
    message: 'Avis supprimé',
    review: review.rows[0],
    product: updatedProduct.rows[0],
  })
})

export const fetchAIFilteredProducts = catchAsyncErrors(
  async (req, res, next) => {
    const { userPrompt, availability, price, category, ratings } = req.body

    if (typeof userPrompt !== 'string' || !userPrompt.trim()) {
      return next(new ErrorHandler('Veuillez fournir un prompt valide', 400))
    }
    if (userPrompt.length > 300) {
      return next(
        new ErrorHandler('Demande trop longue (300 caractères max)', 400),
      )
    }

    const result = await database.query(
      'SELECT id, name, description, price, category, ratings, images, stock FROM products WHERE stock > 0 LIMIT 200',
    )
    const allProducts = result.rows

    if (allProducts.length === 0) {
      return res.status(200).json({
        success: true,
        message: 'Aucun produit disponible',
        products: [],
      })
    }

    const products = await getAiRecommendation(userPrompt.trim(), allProducts)

    res.status(200).json({
      success: true,
      message: products.length
        ? "Produits filtrés par l'IA récupérés"
        : 'Aucun produit ne correspond à votre demande',
      products,
    })
  },
)
