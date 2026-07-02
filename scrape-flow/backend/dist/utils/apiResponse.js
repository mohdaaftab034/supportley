"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendSuccess = sendSuccess;
exports.sendError = sendError;
exports.sendPaginated = sendPaginated;
function sendSuccess(res, data, statusCode = 200, meta) {
    const response = { success: true, data };
    if (meta)
        response.meta = meta;
    res.status(statusCode).json(response);
}
function sendError(res, error, statusCode = 400, message) {
    const response = { success: false, error };
    if (message)
        response.message = message;
    res.status(statusCode).json(response);
}
function sendPaginated(res, data, total, page, limit) {
    sendSuccess(res, data, 200, {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
    });
}
//# sourceMappingURL=apiResponse.js.map