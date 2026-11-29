export const getPagination = (pageQuery, totalItems, limit = 9) => {
  const requestedPage = parseInt(pageQuery, 10)

  const page =
    Number.isInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1

  const offset = (page - 1) * limit
  const totalPages = Math.ceil(totalItems / limit)

  return {
    page,
    limit,
    offset,
    totalItems,
    totalPages,
    hasNextPage: page < totalPages,
    hasPrevPage: page > 1,
  }
}
