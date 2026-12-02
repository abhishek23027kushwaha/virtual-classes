# Virtual Classes — Project Design Document

> **Branch:** `feature/login-otp-jwt`  
> **Scope:** System architecture, data models, login-only authentication & security flow, REST API surface, media/CDN delivery, frontend routing/state, and environment configuration as implemented in the repository.

---

## 1. System Overview & Tech Stack

**Virtual Classes** is a full-stack online learning platform (LMS) written in **TypeScript** across both backend and frontend.

| Layer | Technology |
| :--- | :--- |
| **Frontend** | React 19, Vite 7, TypeScript (strict), Tailwind CSS v4 (`@tailwindcss/vite`), Redux Toolkit |
| **Backend** | Node.js, Express 5, TypeScript (strict), Multer |
| **Database** | MongoDB + Mongoose |
| **Authentication** | Firebase Auth (Client Google Sign-In) + `firebase-admin` (ID token verification), Email 4-digit OTP via Nodemailer, 7-day HTTP-only JWT cookie (`"token"`) |
| **Media & CDN** | Cloudinary (`thumbUrl`, `optimizeCloudinaryUrl`, `withOptimizedThumbnail`, `uploadOnCloudinary`) |
| **Payments & AI** | Razorpay (`/api/payment`), Gemini API (`GEMINI_API_KEY`) |
| **Deployment** | Vercel-ready (`backend/index.ts` checks `process.env.VERCEL`; `frontend/vercel.json` SPA rewrites) |

---

## 2. High-Level Architecture

```mermaid
flowchart TD
    Browser["React 19 + Vite SPA (frontend/)"] -->|"HTTPS + Credentials (HTTP-only JWT cookie)"| API["Express 5 API (backend/index.ts)"]
    Browser -->|"Google Sign-In Popup"| FirebaseClient["Firebase Client SDK (src/utils/firebase.ts)"]
    FirebaseClient -->|"Google ID Token"| Browser
    API -->|"verifyGoogleIdToken()"| FirebaseAdmin["Firebase Admin SDK (config/firebaseAdmin.ts)"]
    API -->|"Mongoose ODM"| MongoDB[("MongoDB")]
    API -->|"sendLoginOtpEmail()"| Nodemailer["Gmail SMTP via Nodemailer (config/Mail.ts)"]
    API -->|"Media Upload & URL Optimization"| Cloudinary["Cloudinary CDN (config/cloudinary.ts)"]
    API -->|"Order & Signature Verification"| Razorpay["Razorpay API"]
    API -->|"Course Search / AI"| Gemini["Gemini API"]
```

---

## 3. Repository & Module Structure

```text
virtual-classes/
├── backend/
│   ├── index.ts                      # Express 5 app setup, DB connect, CORS, cookieParser, /api no-store, route mounts
│   ├── tsconfig.json                 # Strict TypeScript config
│   ├── .env.example                  # Documented environment variable names (no secrets)
│   ├── .env.sample                   # Legacy env sample file
│   ├── config/
│   │   ├── db.ts                     # connectDB() using MONGO_URI || MONGODB_URL
│   │   ├── cloudinary.ts             # uploadOnCloudinary, thumbUrl, optimizeCloudinaryUrl, withOptimizedThumbnail
│   │   ├── Mail.ts                   # Gmail Nodemailer transporter, sendLoginOtpEmail, sendMail
│   │   ├── firebaseAdmin.ts          # Lazy firebase-admin init + verifyGoogleIdToken()
│   │   └── token.ts                  # genToken(userId) signing 7d JWT with JWT_SECRET
│   ├── middlewares/
│   │   ├── isAuth.ts                 # Verifies req.cookies.token, attaches req.userId, clears cookie on 401
│   │   └── multer.ts                 # Disk storage (os.tmpdir()/uploads on VERCEL, else public/)
│   ├── models/
│   │   ├── userModel.ts              # IUser
│   │   ├── courseModel.ts            # ICourse
│   │   ├── lectureModel.ts           # ILecture
│   │   ├── reviewModel.ts            # IReview
│   │   ├── otpModel.ts               # IOtp (hashed 4-digit email OTP, TTL, attempts, single-use)
│   │   └── otpRateLimitModel.ts      # IOtpRateLimit (per-email 1/min and 5/hr rate limiting)
│   ├── controllers/
│   │   ├── auth.controller.ts        # googleLogin, email send/verify OTP, logout
│   │   ├── user.controller.ts        # current user, profile update
│   │   ├── course.controller.ts      # course & lecture CRUD, creator queries
│   │   ├── search.controller.ts      # course search
│   │   ├── review.controller.ts      # course reviews
│   │   └── Order.controller.ts       # Razorpay order creation & payment verification
│   └── routers/
│       ├── auth.route.ts             # /api/auth
│       ├── user.route.ts             # /api/user
│       ├── course.route.ts           # /api/course
│       ├── review.route.ts           # /api/review
│       └── Order.route.ts            # /api/payment
└── frontend/
    ├── index.html                    # Loads /src/main.tsx
    ├── vite.config.js                # Vite 7 + React + Tailwind v4, @ -> ./src alias, hashed dist/ build
    ├── vercel.json                   # SPA fallback rewrite /(.*) -> /index.html
    ├── tsconfig.json                 # Strict TypeScript config
    └── src/
        ├── main.tsx                  # App entrypoint + Redux Provider
        ├── App.tsx                   # Route definitions, /signup -> /login redirect, auth guards
        ├── utils/firebase.ts         # Firebase client initialization
        ├── components/
        │   ├── LoginModal.tsx        # Centered dark login modal (Google + Email OTP flow)
        │   └── OtpInput.tsx          # 4 separate digit boxes + 60s resend timer
        ├── redux/                    # Redux Toolkit store & typed slices
        ├── types/                    # Shared frontend TypeScript interfaces
        ├── customhooks/              # Data fetching hooks (includes `getCreatorCourseData .tsx`)
        └── pages/                    # Public, student, and Admin/* pages (legacy SignUp.tsx on disk)
```

---

## 4. Data Models (MongoDB / Mongoose)

| Model File | Interface | Responsibility |
| :--- | :--- | :--- |
| `backend/models/userModel.ts` | `IUser` | Stores existing platform users (lookup target for login-only auth; no self-signup creation during login) |
| `backend/models/courseModel.ts` | `ICourse` | Stores course metadata, thumbnail URLs, creator reference, and lecture links |
| `backend/models/lectureModel.ts` | `ILecture` | Stores individual lecture details and video URLs belonging to courses |
| `backend/models/reviewModel.ts` | `IReview` | Stores student course reviews |
| `backend/models/otpModel.ts` | `IOtp` | Stores HMAC-SHA256 hashed 4-digit email OTPs with 5-minute expiry, attempt tracking (max 3), and single-use consumption |
| `backend/models/otpRateLimitModel.ts` | `IOtpRateLimit` | Enforces per-email OTP request limits (1 per minute, 5 per hour) |

---

## 5. Authentication & Security Architecture (Login-Only)

Self-registration/signup is disabled in the auth flow. Only users that **already exist** in the `User` collection can log in; missing accounts return `"Account nahi mila"` (`404`). Phone/SMS OTP login has been removed.

### Supported Login Methods

1. **Google ID Token Login (`POST /api/auth/google-login`)**
   - Client signs in with Firebase Google provider and sends the Firebase ID token to the backend.
   - Backend calls `verifyGoogleIdToken(idToken)` via `firebase-admin` (`backend/config/firebaseAdmin.ts`), checks for an existing user in MongoDB, and rejects unknown accounts.
2. **Email 4-Digit OTP Login (`POST /api/auth/email/send-otp`, `POST /api/auth/email/verify-otp`)**
   - `send-otp`: Checks that the email exists in MongoDB (else `404 {"message":"Account nahi mila"}`), enforces rate limits (`1/min` and `5/hr` via `otpRateLimitModel`), generates a 4-digit OTP, stores its **HMAC-SHA256 hash** (`OTP_HMAC_SECRET`) in `otpModel` with a **5-minute TTL**, and sends it via Nodemailer (`sendLoginOtpEmail`).
   - `verify-otp`: Validates the OTP hash against the active record, enforces **max 3 verification attempts**, and marks the OTP as **single-use** on success.

### Session & Middleware

- On successful Google or Email OTP verification, `genToken(userId)` (`backend/config/token.ts`) signs `{ userId: String(userId) }` with `JWT_SECRET` (`expiresIn: "7d"`).
- The JWT is stored in an **HTTP-only cookie** named `"token"`.
- Protected routes apply `isAuth` (`backend/middlewares/isAuth.ts`), which verifies `req.cookies.token`, populates `req.userId`, or clears `"token"` and responds with `401`.
- `GET /api/auth/logout` clears the session cookie.

```mermaid
sequenceDiagram
    participant U as "User (LoginModal)"
    participant B as "Express Auth API"
    participant DB as "MongoDB"
    participant F as "Firebase Admin / Nodemailer"

    alt Google Login
        U->>B: "POST /api/auth/google-login (idToken)"
        B->>F: "verifyGoogleIdToken(idToken)"
        F-->>B: "Verified email / uid (requires matching projectId aud)"
        B->>DB: "Find existing User"
    else Email OTP Login
        U->>B: "POST /api/auth/email/send-otp (email)"
        B->>DB: "Find existing User + check rate limits (1/min, 5/hr)"
        B->>DB: "Store HMAC-SHA256 OTP hash (5m TTL)"
        B->>F: "sendLoginOtpEmail(to, otp)"
        U->>B: "POST /api/auth/email/verify-otp (email, otp)"
        B->>DB: "Verify hash, <= 3 attempts, single-use"
    end

    alt Account missing
        DB-->>B: "null"
        B-->>U: "404 Account nahi mila"
    else Verified existing user
        B-->>U: "200 + Set-Cookie: token=<7d HTTP-only JWT>"
    end
```

---

## 6. REST API Endpoints

All routes are mounted in `backend/index.ts` under `/api/*` with `Cache-Control: no-store`.

### Auth (`/api/auth` — `backend/routers/auth.route.ts`)
| Method | Path | Middleware | Purpose |
| :--- | :--- | :--- | :--- |
| `POST` | `/google-login` | — | Verify Firebase Google ID token for existing user & issue JWT cookie |
| `POST` | `/email/send-otp` | — | Send 4-digit login OTP if account exists & within rate limits |
| `POST` | `/email/verify-otp` | — | Verify 4-digit OTP (max 3 attempts, single-use) & issue JWT cookie |
| `GET` | `/logout` | — | Clear auth session cookie |

### User (`/api/user` — `backend/routers/user.route.ts`)
| Method | Path | Middleware | Purpose |
| :--- | :--- | :--- | :--- |
| `GET` | `/currentuser` | `isAuth` | Fetch authenticated user profile |
| `POST` | `/updateprofile` | `isAuth`, `upload.single("photoUrl")` | Update profile fields and upload avatar |

### Course & Lecture (`/api/course` — `backend/routers/course.route.ts`)
| Method | Path | Middleware | Purpose |
| :--- | :--- | :--- | :--- |
| `POST` | `/create` | `isAuth` | Create a new course |
| `GET` | `/getpublishedcourses` | — | List published courses |
| `GET` | `/getcreatorcourses` | `isAuth` | List courses created by authenticated instructor |
| `POST` | `/editcourse/:courseId` | `isAuth`, `upload.single("thumbnail")` | Update course details/thumbnail |
| `GET` | `/getcourse/:courseId` | `isAuth` | Fetch single course details |
| `DELETE` | `/removecourse/:courseId` | `isAuth` | Delete course |
| `POST` | `/createlecture/:courseId` | `isAuth` | Add lecture to a course |
| `GET` | `/getcourselecture/:courseId` | `isAuth` | List lectures for a course |
| `POST` | `/editlecture/:lectureId` | `isAuth`, `upload.single("videoUrl")` | Update lecture details/video |
| `DELETE` | `/removelecture/:lectureId` | `isAuth` | Delete lecture |
| `POST` | `/getcreator` | `isAuth` | Fetch creator details |
| `GET` | `/creator/:courseId` | `isAuth` | Fetch creator for specific course |
| `POST` | `/search` | — | Search courses |

### Reviews (`/api/review` — `backend/routers/review.route.ts`)
| Method | Path | Middleware | Purpose |
| :--- | :--- | :--- | :--- |
| `POST` | `/givereview` | `isAuth` | Submit a course review |
| `GET` | `/allReview` | — | Fetch reviews |

### Payments (`/api/payment` — `backend/routers/Order.route.ts`)
| Method | Path | Middleware | Purpose |
| :--- | :--- | :--- | :--- |
| `POST` | `/order` | `isAuth` | Create Razorpay order |
| `POST` | `/verify` | `isAuth` | Verify Razorpay payment signature |

---

## 7. Media, CDN & Caching Design

- **Dynamic API Responses:** `backend/index.ts` applies `Cache-Control: no-store` across `/api/*` so authenticated user data and auth states are never cached by intermediaries.
- **Cloudinary Media Optimization (`backend/config/cloudinary.ts`):**
  - `uploadOnCloudinary` handles temporary Multer uploads (`public/` locally, `os.tmpdir()/uploads` on Vercel).
  - `thumbUrl(publicId, width = 800)`, `optimizeCloudinaryUrl`, and `withOptimizedThumbnail` generate CDN-friendly responsive image URLs.
- **Frontend Asset Caching (`frontend/vite.config.js` & `frontend/vercel.json`):**
  - Vite outputs content-hashed bundles into `dist/` suitable for immutable CDN caching.
  - `vercel.json` rewrites `/(.*)` to `/index.html` for client-side React Router navigation.

---

## 8. Frontend Architecture

- **Entry & State:** `frontend/src/main.tsx` mounts the React 19 application wrapped with the Redux Toolkit store (`frontend/src/redux/`).
- **Routing (`frontend/src/App.tsx`):**
  - `/signup` and unauthenticated protected routes redirect to `/login`.
  - Legacy `frontend/src/pages/SignUp.tsx` remains on disk but is disconnected from active registration.
- **Centered Login Modal (`LoginModal.tsx` & `OtpInput.tsx`):**
  - Displays a centered dark-themed modal with two options: **Continue with Google** and **Email OTP**.
  - `OtpInput.tsx` renders **4 separate OTP digit inputs**, a **60-second resend countdown timer**, and inline error feedback (including `"Account nahi mila"`).

---

## 9. Environment Variables (Names Only)

Reference template: `backend/.env.example` (never store actual secret values in git or documentation).

| Category | Variable Names |
| :--- | :--- |
| **Server & CORS** | `PORT`, `NODE_ENV`, `CLIENT_URL` |
| **Database** | `MONGO_URI`, `MONGODB_URL` |
| **JWT & OTP Security** | `JWT_SECRET`, `OTP_HMAC_SECRET` |
| **Email (Nodemailer)** | `EMAIL`, `EMAIL_PASS` |
| **Firebase Admin** | `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY` |
| **Media (Cloudinary)** | `CLOUDINARY_*` |
| **Payments (Razorpay)** | `RAZORPAY_*` |
| **AI Search** | `GEMINI_API_KEY` |

---

## 10. Known Configuration Alignment Note

- **Firebase Project Consistency:** `frontend/src/utils/firebase.ts` must belong to the same Firebase project as the backend service account (`FIREBASE_PROJECT_ID`). Currently `frontend/src/utils/firebase.ts` is configured for `"lsmmern"`, whereas the backend verifies tokens expecting `"virtualclasses-778f3"`, causing `auth/argument-error` (`Firebase ID token has incorrect "aud" (audience) claim`) on `POST /api/auth/google-login` until aligned.
