"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const router = (0, express_1.Router)();
router.post("/webhook/generic", (req, res) => {
    res.json({ received: true });
});
exports.default = router;
//# sourceMappingURL=webhook.routes.js.map