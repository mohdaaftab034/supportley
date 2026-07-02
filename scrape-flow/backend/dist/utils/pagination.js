"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.parsePagination = parsePagination;
exports.paginationMeta = paginationMeta;
function parsePagination(query, defaultSort = "-createdAt") {
    const page = Math.max(1, parseInt(query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(query.limit, 10) || 20));
    const skip = (page - 1) * limit;
    let sort = { createdAt: -1 };
    if (query.sort) {
        const sortStr = query.sort;
        sort = {};
        sortStr.split(",").forEach((field) => {
            if (field.startsWith("-")) {
                sort[field.slice(1)] = -1;
            }
            else {
                sort[field] = 1;
            }
        });
    }
    return { page, limit, skip, sort };
}
function paginationMeta(total, page, limit) {
    return {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
    };
}
//# sourceMappingURL=pagination.js.map