import express, { type Router } from "express";
import isAuth from "../middlewares/isAuth.js";
import { addReview, getAllReviews } from "../controllers/review.controller.js";

const reviewRouter: Router = express.Router();

reviewRouter.post("/givereview", isAuth, addReview);
reviewRouter.get("/allReview", getAllReviews);

export default reviewRouter;
