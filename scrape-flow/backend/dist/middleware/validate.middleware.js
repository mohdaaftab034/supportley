"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validate = validate;
const apiResponse_1 = require("../utils/apiResponse");
function validate(schema, source = "body") {
    return (req, res, next) => {
        const result = schema.safeParse(req[source]);
        if (!result.success) {
            const errors = result.error.errors.map((e) => ({
                field: e.path.join("."),
                message: e.message,
            }));
            (0, apiResponse_1.sendError)(res, "Validation failed", 400, JSON.stringify(errors));
            return;
        }
        if (source === "body") {
            req.validatedBody = result.data;
        }
        else if (source === "query") {
            req.validatedQuery = result.data;
        }
        else {
            req.validatedParams = result.data;
        }
        next();
    };
}
//# sourceMappingURL=validate.middleware.js.map