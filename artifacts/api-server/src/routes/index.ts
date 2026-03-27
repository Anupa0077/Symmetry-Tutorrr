import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import attemptsRouter from "./attempts";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(attemptsRouter);

export default router;
