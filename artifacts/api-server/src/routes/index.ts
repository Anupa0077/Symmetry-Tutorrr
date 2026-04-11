import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import attemptsRouter from "./attempts";
import progressRouter from "./progress";
import mergeRouter from "./merge";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(attemptsRouter);
router.use(progressRouter);
router.use(mergeRouter);

export default router;
