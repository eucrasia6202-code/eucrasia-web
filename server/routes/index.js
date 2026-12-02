import { Router } from "express";
import paymentRoutes from "./payment.js";
import shiprocketRoutes from "./shiprocket.js";
import notificationRoutes from "./notifications.js";

const router = Router();

router.use("/api", paymentRoutes);
router.use("/api/shiprocket", shiprocketRoutes);
router.use("/api/notifications", notificationRoutes);

export default router;
