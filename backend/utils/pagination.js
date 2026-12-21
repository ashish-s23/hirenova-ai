// Keep public listing requests bounded, including malformed query values.
function positiveInteger(value, fallback, max) {
    if (typeof value !== "string" || !/^\d+$/.test(value)) return fallback;
    const number = Number(value);
    return Number.isSafeInteger(number) && number > 0 ? Math.min(number, max) : fallback;
}

function getPagination(query = {}) {
    const page = positiveInteger(query.page, 1, 10000);
    const limit = positiveInteger(query.limit, 12, 50);
    return { page, limit, skip: (page - 1) * limit };
}

module.exports = { getPagination };
