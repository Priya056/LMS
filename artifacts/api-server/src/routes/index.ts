import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import problemsRouter from "./problems";
import submissionsRouter from "./submissions";
import dashboardRouter from "./dashboard";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/auth", authRouter);
router.use("/problems", problemsRouter);
router.use("/submit", submissionsRouter);
router.use("/dashboard", dashboardRouter);

export default router;
