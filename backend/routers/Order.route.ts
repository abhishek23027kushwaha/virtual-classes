import express, { type Router } from "express";
import {
  RazorpayOrder,
  verifyPayment,
} from "../controllers/Order.controller.js";
import isAuth from "../middlewares/isAuth.js";

const OrderRoutes: Router = express.Router();

OrderRoutes.post("/order", isAuth, RazorpayOrder);
OrderRoutes.post("/verify", isAuth, verifyPayment);

export default OrderRoutes;
