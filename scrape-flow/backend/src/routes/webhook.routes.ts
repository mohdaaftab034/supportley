import { Router } from "express";

const router = Router();

router.post("/webhook/generic", (req, res) => {
  res.json({ received: true });
});

export default router;
