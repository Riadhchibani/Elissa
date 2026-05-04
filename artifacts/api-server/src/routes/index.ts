import { Router, type IRouter } from "express";
import healthRouter from "./health";
import productsRouter from "./products";
import locationsRouter from "./locations";
import promoRouter from "./promo";
import ordersRouter from "./orders";

const router: IRouter = Router();

router.use(healthRouter);
router.use(productsRouter);
router.use(locationsRouter);
router.use(promoRouter);
router.use(ordersRouter);

export default router;
