import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import attemptsRouter from "./attempts";
import progressRouter from "./progress";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(attemptsRouter);
router.use(progressRouter);

export default router;
