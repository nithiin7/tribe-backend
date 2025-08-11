function paginateData(items, pageNumber = 1) {
  const page = parseInt(pageNumber);
  const perPage = 10;

  const startIndex = (page - 1) * perPage;
  const endIndex = page * perPage;

  const paginatedItems = items.slice(startIndex, endIndex);

  return {
    page: page,
    perPage: perPage,
    totalItems: items.length,
    totalPages: Math.ceil(items.length / perPage),
    data: paginatedItems,
  };
}

module.exports = { paginateData };
