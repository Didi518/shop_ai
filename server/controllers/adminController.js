import database from '../database/db.js'
import { getPagination } from '../helpers/getPagination.js'
import ErrorHandler from '../middlewares/errorMiddleware.js'
import { catchAsyncErrors } from '../middlewares/catchAsyncError.js'

export const getAllUsers = catchAsyncErrors(async (req, res, _next) => {
  const totalUsersResult = await database.query(
    'SELECT COUNT(*) FROM users WHERE role = $1',
    ['User'],
  )

  const totalUsers = parseInt(totalUsersResult.rows[0].count)

  const pagination = getPagination(req.query.page, totalUsers)

  const users = await database.query(
    `
    SELECT id, name, email, role, avatar
    FROM users
    WHERE role = $1
    ORDER BY created_at DESC
    LIMIT $2
    OFFSET $3
  `,
    ['User', pagination.limit, pagination.offset],
  )

  res.status(200).json({
    success: true,
    pagination,
    users: users.rows,
  })
})

export const deleteUser = catchAsyncErrors(async (req, res, next) => {
  const { id } = req.params

  const userToDelete = await database.query(
    'DELETE FROM users WHERE id = $1 RETURNING *',
    [id],
  )
  if (userToDelete.rows.length === 0) {
    return next(new ErrorHandler('Utilisateur introuvable', 404))
  }

  const avatarToDelete = userToDelete.rows[0].avatar
  if (avatarToDelete?.public_id) {
    await deleteCloudinaryImages([avatarToDelete])
  }

  res.status(200).json({
    success: true,
    message: 'Utilisateur supprimé',
  })
})

export const dashboardStats = catchAsyncErrors(async (_req, res, _next) => {
  const today = new Date()

  const todayDate = today.toISOString().split('T')[0]

  const yesterday = new Date(today)
  yesterday.setDate(today.getDate() - 1)
  const yesterdayDate = yesterday.toISOString().split('T')[0]

  const currentMonthStart = new Date(today.getFullYear(), today.getMonth(), 1)

  const nextMonthStart = new Date(today.getFullYear(), today.getMonth() + 1, 1)

  const previousMonthStart = new Date(
    today.getFullYear(),
    today.getMonth() - 1,
    1,
  )

  const [
    totalRevenueAllTimeQuery,
    totalUsersCountQuery,
    orderStatusCountsQuery,
    todayRevenueQuery,
    yesterdayRevenueQuery,
    monthlySalesQuery,
    topSellingProductsQuery,
    currentMonthSalesQuery,
    lowStockProductsQuery,
    lastMonthRevenueQuery,
    newUsersThisMonthQuery,
  ] = await Promise.all([
    database.query(`
      SELECT SUM(total_price)
      FROM orders
    `),

    database.query(`
      SELECT COUNT(*)
      FROM users
      WHERE role = 'User'
    `),

    database.query(`
      SELECT order_status, COUNT(*)
      FROM orders
      GROUP BY order_status
    `),

    database.query(
      `
        SELECT SUM(total_price)
        FROM orders
        WHERE created_at::date = $1
      `,
      [todayDate],
    ),

    database.query(
      `
        SELECT SUM(total_price)
        FROM orders
        WHERE created_at::date = $1
      `,
      [yesterdayDate],
    ),

    database.query(`
      SELECT
        TO_CHAR(created_at, 'Mon YYYY') AS month,
        DATE_TRUNC('month', created_at) AS date,
        SUM(total_price) AS total_sales
      FROM orders
      GROUP BY month, date
      ORDER BY date ASC
    `),

    database.query(`
      SELECT
        p.name,
        p.images->0->>'url' AS image,
        p.category,
        p.ratings,
        SUM(oi.quantity) AS total_sold
      FROM order_items oi
      JOIN products p ON p.id = oi.product_id
      GROUP BY p.id, p.name, p.images, p.category, p.ratings
      ORDER BY total_sold DESC
      LIMIT 5
    `),

    database.query(
      `
        SELECT SUM(total_price) AS total
        FROM orders
        WHERE created_at >= $1
        AND created_at < $2
      `,
      [currentMonthStart, nextMonthStart],
    ),

    database.query(`
      SELECT name, stock
      FROM products
      WHERE stock <= 5
      ORDER BY stock ASC
    `),

    database.query(
      `
        SELECT SUM(total_price) AS total
        FROM orders
        WHERE created_at >= $1
        AND created_at < $2
      `,
      [previousMonthStart, currentMonthStart],
    ),

    database.query(
      `
        SELECT COUNT(*)
        FROM users
        WHERE role = 'User'
        AND created_at >= $1
        AND created_at < $2
      `,
      [currentMonthStart, nextMonthStart],
    ),
  ])

  const totalRevenueAllTime =
    parseFloat(totalRevenueAllTimeQuery.rows[0].sum) || 0

  const totalUsersCount =
    Number.parseInt(totalUsersCountQuery.rows[0].count, 10) || 0

  const orderStatusCounts = {
    Processing: 0,
    Shipped: 0,
    Delivered: 0,
    Cancelled: 0,
  }

  orderStatusCountsQuery.rows.forEach((row) => {
    if (row.order_status in orderStatusCounts) {
      orderStatusCounts[row.order_status] = Number.parseInt(row.count, 10)
    }
  })

  const todayRevenue = parseFloat(todayRevenueQuery.rows[0].sum) || 0

  const yesterdayRevenue = parseFloat(yesterdayRevenueQuery.rows[0].sum) || 0

  const monthlySales = monthlySalesQuery.rows.map((row) => ({
    month: row.month,
    totalSales: parseFloat(row.total_sales) || 0,
  }))

  const topSellingProducts = topSellingProductsQuery.rows.map((row) => ({
    ...row,
    ratings: parseFloat(row.ratings) || 0,
    total_sold: Number.parseInt(row.total_sold, 10) || 0,
  }))

  const currentMonthSales =
    parseFloat(currentMonthSalesQuery.rows[0].total) || 0

  const lowStockProducts = lowStockProductsQuery.rows

  const lastMonthRevenue = parseFloat(lastMonthRevenueQuery.rows[0].total) || 0

  let revenueGrowth = '0%'

  if (lastMonthRevenue > 0) {
    const growthRate =
      ((currentMonthSales - lastMonthRevenue) / lastMonthRevenue) * 100

    revenueGrowth = `${growthRate >= 0 ? '+' : ''}${growthRate.toFixed(2)}%`
  } else if (currentMonthSales > 0) {
    revenueGrowth = '+100%'
  }

  const newUsersThisMonth =
    Number.parseInt(newUsersThisMonthQuery.rows[0].count, 10) || 0

  res.status(200).json({
    success: true,
    message: 'Statistiques du tableau de bord récupérées',
    totalRevenueAllTime,
    todayRevenue,
    yesterdayRevenue,
    totalUsersCount,
    orderStatusCounts,
    monthlySales,
    currentMonthSales,
    topSellingProducts,
    lowStockProducts,
    revenueGrowth,
    newUsersThisMonth,
  })
})
