import { Router, type IRouter } from "express";
import healthRouter from "./health";
import productsRouter from "./products";
import categoriesRouter from "./categories";
import ordersRouter from "./orders";
import couponsRouter from "./coupons";
import statsRouter from "./stats";
import promotionsRouter from "./promotions";
import settingsRouter from "./settings";

const router: IRouter = Router();

router.use(healthRouter);
router.use(productsRouter);
router.use(categoriesRouter);
router.use(ordersRouter);
router.use(couponsRouter);
router.use(statsRouter);
router.use(promotionsRouter);
router.use(settingsRouter);

export default router;
