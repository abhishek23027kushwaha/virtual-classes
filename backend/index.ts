import express, {
  type Express,
  type NextFunction,
  type Request,
  type Response,
} from "express";
import dotenv from "dotenv";
import cors from "cors";
import cookieParser from "cookie-parser";
import session from "express-session";
import MongoStore from "connect-mongo";
import connectDB from "./config/db.js";
import authRouter from "./routers/auth.route.js";
import userRouter from "./routers/user.route.js";
import courseRouter from "./routers/course.route.js";
import OrderRoutes from "./routers/Order.route.js";
import reviewRouter from "./routers/review.route.js";
// import path from "path"
dotenv.config({});
const app: Express = express();
// const _dirname = path.resolve();
connectDB();
// ================= MIDDLEWARE =================
app.use(async (_req: Request, _res: Response, next: NextFunction) => {
  await connectDB();
  next();
});
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const allowedOrigins: string[] = [
  process.env.CLIENT_URL,
  process.env.FRONTEND_URL,
  "https://virtual-classes-6.onrender.com",
  "https://virtual-classes-5.onrender.com",
  "http://localhost:5173",
  "http://localhost:5174",
  "http://localhost:3000",
  "http://127.0.0.1:5173",
].filter((origin): origin is string => Boolean(origin));

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      if (
        allowedOrigins.includes(origin) ||
        origin.endsWith(".vercel.app") ||
        origin.endsWith(".netlify.app") ||
        origin.endsWith(".onrender.com")
      ) {
        return callback(null, true);
      }
      return callback(null, true);
    },
    credentials: true,
  })
);

app.use(cookieParser());

const isProduction = process.env.NODE_ENV === "production";

if (isProduction) {
  app.set("trust proxy", 1);
}

app.use(
  session({
    name: "vc.sid",
    secret: process.env.SESSION_SECRET as string,
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({
      mongoUrl: process.env.MONGO_URI || process.env.MONGODB_URL,
    }),
    cookie: {
      httpOnly: true,
      secure: isProduction,
      sameSite: isProduction ? "none" : "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    },
  })
);

app.use("/api", (_req: Request, res: Response, next: NextFunction) => {
  res.setHeader("Cache-Control", "no-store");
  next();
});

// ================= TEST ROUTE =================
app.get("/", (_req: Request, res: Response) => {
  res.send("Server is running 🚀");
});

app.use("/api/auth", authRouter);
app.use("/api/user", userRouter);
app.use("/api/course", courseRouter);
app.use("/api/payment", OrderRoutes);
app.use("/api/review", reviewRouter);

// // frontend
// app.use(express.static(path.join(_dirname, "frontend/dist")));

// app.use((req, res) => {
//   res.sendFile(
//     path.resolve(_dirname, "frontend", "dist", "index.html")
//   );
// });
// ================= SERVER =================
const PORT = process.env.PORT || 8000;
if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

export default app;
