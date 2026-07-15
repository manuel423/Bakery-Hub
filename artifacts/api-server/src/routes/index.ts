import { Router, type IRouter } from "express";
import healthRouter from "./health";
import categoriesRouter from "./categories";
import menuItemsRouter from "./menu-items";
import ratingsRouter from "./ratings";
import cateringOrdersRouter from "./catering-orders";

const router: IRouter = Router();

router.use(healthRouter);
router.use(categoriesRouter);
router.use(menuItemsRouter);
router.use(ratingsRouter);
router.use(cateringOrdersRouter);

export default router;
