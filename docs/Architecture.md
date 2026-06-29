# System Architecture Document

## VetWave Pharma — B2B + B2C Veterinary Medicine & Animal Feed Management Platform

| Document Version | 1.0 |
|------------------|-----|
| Date | June 29, 2026 |
| Status | Approved for Implementation |
| Author | Senior Software Architect |
| Related Documents | [SRS.md](./SRS.md) |

---

## Table of Contents

1. [High-Level System Architecture](#1-high-level-system-architecture)
2. [Frontend Architecture](#2-frontend-architecture)
3. [Backend Architecture](#3-backend-architecture)
4. [Database Architecture](#4-database-architecture)
5. [Folder Structure](#5-folder-structure)
6. [API Module Structure](#6-api-module-structure)
7. [Authentication Flow](#7-authentication-flow)
8. [Role-Based Access Control](#8-role-based-access-control)
9. [File Upload Architecture](#9-file-upload-architecture)
10. [Security Best Practices](#10-security-best-practices)
11. [Error Handling Strategy](#11-error-handling-strategy)
12. [Logging Strategy](#12-logging-strategy)
13. [Deployment Architecture](#13-deployment-architecture)
14. [Future Scalability](#14-future-scalability)

---

## 1. High-Level System Architecture

### 1.1 Architecture Overview

VetWave Pharma follows a **three-tier, monorepo, API-first architecture** consisting of a React Single Page Application (SPA), a Node.js REST API, and a MongoDB document database. The system supports both **B2C** (farmers, poultry/dairy owners, veterinary doctors) and **B2B** (dealers, distributors) workflows within a unified platform governed by role-based access control.

```
┌──────────────────────────────────────────────────────────────────────────────┐
│                              CLIENT TIER                                      │
│                                                                               │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐  │
│  │ Public Site │  │  Customer   │  │ Dealer /    │  │   Admin Panel       │  │
│  │ (Guest)     │  │  Portal     │  │ Distributor │  │   (Back Office)     │  │
│  └──────┬──────┘  └──────┬──────┘  └──────┬──────┘  └──────────┬──────────┘  │
│         │                │                │                     │             │
│         └────────────────┴────────────────┴─────────────────────┘             │
│                                    │                                          │
│                     React 19 + Vite + Bootstrap 5 SPA                         │
│                     React Router │ Axios │ Context API                        │
└────────────────────────────────────┬─────────────────────────────────────────┘
                                     │
                              HTTPS / JSON
                              REST API (v1)
                                     │
┌────────────────────────────────────▼─────────────────────────────────────────┐
│                              APPLICATION TIER                                 │
│                                                                               │
│  ┌─────────────────────────────────────────────────────────────────────────┐ │
│  │                     Express.js API Server (Node.js 18+)                  │ │
│  │                                                                          │ │
│  │  ┌──────────┐  ┌────────────┐  ┌─────────────┐  ┌─────────────────────┐  │ │
│  │  │  Routes  │→ │ Middleware │→ │ Controllers │→ │ Services (optional) │  │ │
│  │  └──────────┘  └────────────┘  └─────────────┘  └─────────────────────┘  │ │
│  │                                                                          │ │
│  │  Cross-cutting: Auth │ RBAC │ Validation │ Error Handler │ Logger       │ │
│  └─────────────────────────────────────────────────────────────────────────┘ │
│                                                                               │
│  ┌──────────────────────┐    ┌──────────────────────────────────────────┐   │
│  │  Local File Storage  │    │  Static Asset Serving (/uploads)          │   │
│  │  (Phase 1)           │    │  → Cloud Storage (Phase 2: S3/Cloudinary) │   │
│  └──────────────────────┘    └──────────────────────────────────────────┘   │
└────────────────────────────────────┬─────────────────────────────────────────┘
                                     │
                              Mongoose ODM
                                     │
┌────────────────────────────────────▼─────────────────────────────────────────┐
│                                DATA TIER                                      │
│                                                                               │
│  ┌─────────────────────────────────────────────────────────────────────────┐ │
│  │                         MongoDB 6.0+                                       │ │
│  │                                                                          │ │
│  │  users │ categories │ products │ carts │ orders │ inquiries │ contacts   │ │
│  │  dealerprofiles │ distributorprofiles                                    │ │
│  └─────────────────────────────────────────────────────────────────────────┘ │
└──────────────────────────────────────────────────────────────────────────────┘
```

### 1.2 Architectural Style & Patterns

| Pattern | Application |
|---------|-------------|
| **MVC (Backend)** | Models (Mongoose), Controllers (Express handlers), Views (JSON responses) |
| **Layered Architecture** | Routes → Middleware → Controllers → Models |
| **SPA (Frontend)** | Client-side routing with server-rendered API data |
| **REST** | Resource-oriented HTTP API with standard verbs |
| **RBAC** | Role-based authorization at API and route levels |
| **Repository-like Models** | Mongoose schemas encapsulate data access and validation |
| **Context + Hooks (Frontend)** | Shared state for auth, cart, and notifications |

### 1.3 System Boundaries

| Boundary | Inside System | Outside System (Future) |
|----------|---------------|-------------------------|
| User Management | Registration, login, profiles, role assignment | SSO, OAuth providers |
| Catalog | Products, categories, search, filters | External ERP inventory sync |
| Commerce | Cart, orders (offline payment) | Payment gateway (Razorpay/Stripe) |
| Communication | Inquiries, contact forms | Email/SMS notification services |
| Media | Product image upload and serving | CDN, cloud object storage |
| Analytics | Admin dashboard aggregates | Business intelligence tools |

### 1.4 Communication Protocols

| Layer | Protocol | Format |
|-------|----------|--------|
| Client ↔ API | HTTPS | JSON |
| API ↔ MongoDB | MongoDB Wire Protocol | BSON |
| File Upload | multipart/form-data | Binary (images) |

### 1.5 Key Design Principles

1. **Separation of Concerns** — Frontend handles presentation; backend handles business logic and data integrity.
2. **Stateless API** — JWT-based authentication; no server-side sessions.
3. **Defense in Depth** — Authorization enforced on both client routes and API endpoints.
4. **Fail Securely** — Invalid tokens, roles, or inputs result in explicit denial, never silent fallback.
5. **Convention over Configuration** — Predictable folder layout, response envelopes, and naming.
6. **Progressive Enhancement** — Local file storage and monolithic deployment first; cloud services added without architectural rework.

---

## 2. Frontend Architecture

### 2.1 Technology Stack

| Technology | Version | Purpose |
|------------|---------|---------|
| React | 19.x | UI component library |
| Vite | 8.x | Build tool and dev server |
| React Router | 7.x | Client-side routing |
| Axios | 1.x | HTTP client with interceptors |
| Bootstrap | 5.x | Responsive UI framework |
| Context API | Built-in | Global state (auth, cart, UI) |

### 2.2 Frontend Layer Model

```
┌─────────────────────────────────────────────────────────────┐
│                        PRESENTATION                          │
│  Pages (route containers) + Layouts + UI Components          │
├─────────────────────────────────────────────────────────────┤
│                        APPLICATION                           │
│  Custom Hooks │ Route Guards │ Form Handlers │ Validators    │
├─────────────────────────────────────────────────────────────┤
│                          STATE                               │
│  AuthContext │ CartContext │ NotificationContext             │
├─────────────────────────────────────────────────────────────┤
│                        DATA ACCESS                           │
│  API Modules (axios.js + domain-specific API files)          │
├─────────────────────────────────────────────────────────────┤
│                        INFRASTRUCTURE                        │
│  Axios Interceptors │ Environment Config │ Error Normalizer  │
└─────────────────────────────────────────────────────────────┘
```

### 2.3 Application Zones

The SPA is organized into four logical zones, each with dedicated layouts and navigation:

| Zone | Audience | Layout | Primary Routes |
|------|----------|--------|----------------|
| **Public** | Guest, all users | MainLayout (header + footer) | `/`, `/about`, `/products`, `/contact`, `/login`, `/signup` |
| **Customer** | Authenticated customers | MainLayout | `/profile`, `/cart`, `/orders` |
| **Partner** | Dealers, Distributors | DashboardLayout (sidebar) | `/dealer/*`, `/distributor/*` |
| **Admin** | Administrators | AdminLayout (sidebar + topbar) | `/admin/*` |

### 2.4 Routing Architecture

```
App
├── PublicLayout
│   ├── Home
│   ├── About
│   ├── Products (list + filters)
│   ├── ProductDetail
│   ├── Contact
│   ├── InquiryForm
│   ├── Login
│   ├── Signup
│   ├── DealerRegister
│   └── DistributorRegister
│
├── ProtectedRoute (authenticated)
│   ├── Profile
│   ├── Cart                    [Customer+]
│   ├── Orders                  [Customer+]
│   └── OrderDetail             [Customer+]
│
├── RoleBasedRoute (dealer, approved)
│   └── DealerDashboard
│       └── BulkInquiry
│
├── RoleBasedRoute (distributor, approved)
│   └── DistributorDashboard
│       └── AssignedOrders
│
└── RoleBasedRoute (admin)
    └── AdminDashboard
        ├── Products CRUD
        ├── Categories CRUD
        ├── Users
        ├── Dealers
        ├── Distributors
        ├── Orders
        ├── Inquiries
        └── Contact Messages
```

### 2.5 State Management Strategy

| State Type | Storage | Scope | Examples |
|------------|---------|-------|----------|
| **Auth State** | Context + localStorage (token) | Global | User object, JWT, role, login status |
| **Cart State** | Context + server sync | Global (customer) | Cart items, count, total |
| **UI State** | Component local state | Local | Form inputs, modals, tabs |
| **Server State** | Fetched on demand via hooks | Page-level | Products, orders, admin lists |
| **Notifications** | Context | Global | Toast messages, alerts |

**Design Decision:** Context API is sufficient for v1 scope. Redux or TanStack Query may be introduced later if server-state caching complexity grows.

### 2.6 Axios Client Architecture

```
axiosInstance (base config)
  │
  ├── Request Interceptor
  │     └── Attach Authorization: Bearer <token> from localStorage
  │
  └── Response Interceptor
        ├── 401 → Clear token, redirect to /login
        ├── 403 → Show access denied notification
        └── Normalize error response to consistent shape
```

Domain-specific API modules wrap the axios instance:

| Module | Responsibility |
|--------|----------------|
| `authApi` | Register, login, profile, change password |
| `productApi` | Product listing, search, CRUD |
| `categoryApi` | Category listing, CRUD |
| `cartApi` | Cart CRUD operations |
| `orderApi` | Place order, order history, status updates |
| `inquiryApi` | Single and bulk inquiries |
| `contactApi` | Contact form submission |
| `dealerApi` | Dealer registration, dashboard |
| `distributorApi` | Distributor registration, dashboard, orders |
| `adminApi` | Dashboard analytics, user management |
| `uploadApi` | Image upload |

### 2.7 Component Architecture

| Category | Location | Responsibility |
|----------|----------|----------------|
| **Layouts** | `layouts/` | Page shells (MainLayout, AdminLayout, DashboardLayout) |
| **Pages** | `pages/` | Route-level containers; fetch data, compose components |
| **Components** | `components/` | Reusable domain components (ProductCard, OrderTable) |
| **UI** | `ui/` | Generic primitives (Button, Spinner, Modal, Pagination) |
| **Guards** | `routes/` | ProtectedRoute, RoleBasedRoute |
| **Hooks** | `hooks/` | useAuth, useCart, useFetch, usePagination |
| **Utils** | `utils/` | Validators, formatters, constants |

### 2.8 Responsive Design Strategy

Bootstrap 5 grid and utility classes drive responsiveness across three breakpoints aligned with the SRS:

| Breakpoint | Width | Layout Behavior |
|------------|-------|-----------------|
| Mobile | < 768px | Single column, collapsible navbar, stacked forms |
| Tablet | 768px – 991px | Two-column product grid, condensed sidebar |
| Desktop | ≥ 992px | Full navigation, multi-column grids, persistent sidebar |

---

## 3. Backend Architecture

### 3.1 Technology Stack

| Technology | Version | Purpose |
|------------|---------|---------|
| Node.js | 18 LTS+ | Runtime |
| Express.js | 5.x | HTTP framework |
| Mongoose | 9.x | MongoDB ODM |
| jsonwebtoken | 9.x | JWT generation and verification |
| bcryptjs | 3.x | Password hashing |
| multer | Latest | Multipart file upload |
| cors | Latest | Cross-origin policy |
| dotenv | Latest | Environment configuration |
| express-validator | Latest | Request validation (recommended) |
| helmet | Latest | HTTP security headers (recommended) |
| express-rate-limit | Latest | Rate limiting (recommended) |
| winston | Latest | Structured logging (recommended) |

### 3.2 Backend Layer Model

```
┌─────────────────────────────────────────────────────────────┐
│                      HTTP ENTRY POINT                        │
│  server.js → Express App → Global Middleware                 │
├─────────────────────────────────────────────────────────────┤
│                         ROUTING                              │
│  /api/auth │ /api/products │ /api/orders │ ... (module routes)│
├─────────────────────────────────────────────────────────────┤
│                       MIDDLEWARE CHAIN                       │
│  Auth → RBAC → Validation → Upload (conditional)             │
├─────────────────────────────────────────────────────────────┤
│                       CONTROLLERS                            │
│  Parse request → Call model/service → Format response        │
├─────────────────────────────────────────────────────────────┤
│                    MODELS (Mongoose)                         │
│  Schema validation │ Hooks │ Indexes │ Population            │
├─────────────────────────────────────────────────────────────┤
│                    CROSS-CUTTING                             │
│  Error Handler │ Logger │ Response Helpers │ Token Utils     │
└─────────────────────────────────────────────────────────────┘
```

### 3.3 Request Lifecycle

```
Incoming HTTP Request
        │
        ▼
┌───────────────────┐
│  Global Middleware │  cors, helmet, json parser, request logger
└─────────┬─────────┘
          ▼
┌───────────────────┐
│   Route Matching   │  /api/{module}/{resource}
└─────────┬─────────┘
          ▼
┌───────────────────┐
│  Auth Middleware   │  Verify JWT → attach req.user (if required)
└─────────┬─────────┘
          ▼
┌───────────────────┐
│  RBAC Middleware   │  Check role + approval status (if required)
└─────────┬─────────┘
          ▼
┌───────────────────┐
│   Validation       │  express-validator → reject 400 on failure
└─────────┬─────────┘
          ▼
┌───────────────────┐
│   Controller       │  Business logic, model operations
└─────────┬─────────┘
          ▼
┌───────────────────┐
│   JSON Response    │  { success, message, data } or error envelope
└─────────┬─────────┘
          ▼
   (on uncaught error)
┌───────────────────┐
│  Error Handler     │  Centralized 4xx/5xx response
└───────────────────┘
```

### 3.4 Controller Design Guidelines

Each controller module corresponds to a domain entity and follows these conventions:

| Principle | Description |
|-----------|-------------|
| Thin controllers | Business logic stays in controller methods; complex workflows may use a `services/` layer |
| Async/await | All controller methods are async with try/catch delegating to error handler |
| Consistent responses | Use shared response helper functions (`sendSuccess`, `sendError`) |
| No direct req/res in models | Models never access HTTP layer |
| Input from validated sources | Read from `req.body`, `req.params`, `req.query` after validation |
| Authorization context | Use `req.user` populated by auth middleware |

### 3.5 Middleware Inventory

| Middleware | File | Purpose |
|------------|------|---------|
| `connectDB` | `config/db.js` | MongoDB connection on startup |
| `authMiddleware` | `middleware/authMiddleware.js` | JWT verification, attach user |
| `authorizeRoles` | `middleware/roleMiddleware.js` | Role-based access enforcement |
| `validateRequest` | `middleware/validateMiddleware.js` | express-validator result check |
| `uploadMiddleware` | `middleware/uploadMiddleware.js` | Multer config for image uploads |
| `errorHandler` | `middleware/errorHandler.js` | Global error response formatter |
| `notFoundHandler` | `middleware/errorHandler.js` | 404 for unknown routes |
| `requestLogger` | `middleware/requestLogger.js` | Log incoming requests |
| `rateLimiter` | `middleware/rateLimiter.js` | Throttle auth endpoints |

### 3.6 Server Bootstrap Sequence

```
1. Load environment variables (dotenv)
2. Create Express application
3. Register global middleware (security, parsing, logging)
4. Mount API route modules under /api
5. Serve static uploads directory (/uploads)
6. Register 404 handler
7. Register global error handler
8. Connect to MongoDB
9. Start HTTP server on configured PORT
```

---

## 4. Database Architecture

### 4.1 Database Selection Rationale

MongoDB is chosen for VetWave Pharma because:

- **Flexible schema** suits evolving product attributes and B2B profile extensions
- **Document model** maps naturally to nested structures (cart items, order line items, addresses)
- **Horizontal scaling** via replica sets supports future growth
- **Text indexes** enable product search without a separate search engine in v1

### 4.2 Entity Relationship Diagram

```
┌──────────────┐       ┌──────────────┐       ┌──────────────┐
│   Category   │ 1───N │   Product    │ N───M │    Cart      │
│              │       │              │       │  (via items) │
└──────────────┘       └──────┬───────┘       └──────┬───────┘
                              │ 1                    │ N
                              │                      │
                              │ N              ┌─────▼──────┐
                              │                │    User    │
                              │                │            │
                       ┌──────▼───────┐        │ role: enum │
                       │   Inquiry    │ N──1───┤            │
                       └──────────────┘        └──┬──┬──┬────┘
                                                  │  │  │
                       ┌──────────────┐           │  │  │
                       │    Order     │ N─────────┘  │  │
                       └──────┬───────┘              │  │
                              │ N                    │  │
                              │                      │  │
                       ┌──────▼───────┐    ┌─────────▼──▼────────┐
                       │ Distributor  │    │  DealerProfile      │
                       │ (assigned)   │    │  DistributorProfile │
                       └──────────────┘    └─────────────────────┘

┌──────────────┐
│   Contact    │  (standalone — no user FK required)
└──────────────┘
```

### 4.3 Collection Specifications

#### 4.3.1 users

| Field | Type | Index | Notes |
|-------|------|-------|-------|
| name | String | — | Required |
| email | String | Unique | Lowercase, immutable |
| password | String | — | bcrypt hash, select: false |
| phone | String | — | 10-digit validation |
| address | Object | — | street, city, state, pinCode |
| role | String (enum) | Index | customer, dealer, distributor, admin |
| profileImage | String | — | URL/path |
| isActive | Boolean | Index | Soft deactivation |
| dealerStatus | String (enum) | Index | pending, approved, rejected |
| distributorStatus | String (enum) | Index | pending, approved, rejected |
| createdAt / updatedAt | Date | Index (createdAt) | Timestamps |

#### 4.3.2 categories

| Field | Type | Index | Notes |
|-------|------|-------|-------|
| name | String | Unique | Display name |
| slug | String | Unique | URL-friendly identifier |
| description | String | — | Optional |
| image | String | — | Category image path |
| isActive | Boolean | Index | Visibility flag |

#### 4.3.3 products

| Field | Type | Index | Notes |
|-------|------|-------|-------|
| name | String | Text | Max 200 chars |
| description | String | Text | Full description |
| shortDescription | String | — | Card preview |
| price | Number | Index | INR, 2 decimal places |
| category | ObjectId | Index | Ref: categories |
| sku | String | Unique | Product code |
| images | [String] | — | 1–5 image paths |
| stock | Number | — | Non-negative integer |
| unit | String | — | kg, litre, pack, etc. |
| isActive | Boolean | Index | Soft delete flag |

**Compound Indexes:** `{ category: 1, isActive: 1, price: 1 }`, `{ isActive: 1, createdAt: -1 }`

**Text Index:** `{ name: 'text', description: 'text', sku: 'text' }`

#### 4.3.4 carts

| Field | Type | Index | Notes |
|-------|------|-------|-------|
| user | ObjectId | Unique | One cart per user |
| items | Array | — | `{ product, quantity, price }` |
| updatedAt | Date | — | Last modification |

#### 4.3.5 orders

| Field | Type | Index | Notes |
|-------|------|-------|-------|
| orderNumber | String | Unique | Auto-generated (e.g., VW-20260629-0001) |
| user | ObjectId | Index | Ref: users |
| items | Array | — | Snapshot: product, name, quantity, price |
| shippingAddress | Object | — | Address at time of order |
| totalAmount | Number | — | Computed at placement |
| status | String (enum) | Index | Pending → Delivered / Cancelled |
| notes | String | — | Optional customer notes |
| assignedDistributor | ObjectId | Index | Ref: users (distributor role) |
| statusHistory | Array | — | `{ status, changedBy, changedAt }` (recommended) |

#### 4.3.6 inquiries

| Field | Type | Index | Notes |
|-------|------|-------|-------|
| type | String (enum) | Index | single, bulk |
| user | ObjectId | Index | Optional (guest inquiries allowed) |
| name, email, phone | String | — | Contact info |
| product | ObjectId | Index | Ref: products (single inquiry) |
| items | Array | — | `{ product, quantity }` (bulk inquiry) |
| message | String | — | Min 10 characters |
| status | String (enum) | Index | New, In Progress, Resolved, Closed |
| adminNotes | String | — | Internal admin response |

#### 4.3.7 contacts

| Field | Type | Index | Notes |
|-------|------|-------|-------|
| name, email, phone | String | — | Submitter info |
| subject | String | — | Message subject |
| message | String | — | Message body |
| status | String (enum) | Index | New, Read, Replied, Archived |

#### 4.3.8 dealerprofiles

| Field | Type | Index | Notes |
|-------|------|-------|-------|
| user | ObjectId | Unique | Ref: users |
| businessName | String | — | Company name |
| licenseNumber | String | Index | Business license |
| gstNumber | String | — | Optional |
| businessAddress | Object | — | Full business address |
| businessType | String | — | e.g., Feed Dealer |
| yearsInBusiness | Number | — | Optional |

#### 4.3.9 distributorprofiles

| Field | Type | Index | Notes |
|-------|------|-------|-------|
| user | ObjectId | Unique | Ref: users |
| companyName | String | — | Distribution company |
| territory | String | Index | Region/territory |
| licenseNumber | String | — | Distribution license |
| warehouseAddress | Object | — | Optional |

### 4.4 Indexing Strategy

| Collection | Index | Purpose |
|------------|-------|---------|
| users | `{ email: 1 }` unique | Login lookup |
| users | `{ role: 1, isActive: 1 }` | Admin user filtering |
| products | Text index on name, description, sku | Search |
| products | `{ category: 1, isActive: 1, price: 1 }` | Filtered listing |
| orders | `{ user: 1, createdAt: -1 }` | Order history |
| orders | `{ status: 1, createdAt: -1 }` | Admin order management |
| orders | `{ assignedDistributor: 1, status: 1 }` | Distributor dashboard |
| inquiries | `{ status: 1, createdAt: -1 }` | Admin inquiry queue |

### 4.5 Data Integrity Rules

| Rule | Enforcement |
|------|-------------|
| One cart per user | Unique index on `carts.user` |
| Unique product SKU | Unique index on `products.sku` |
| Unique order number | Unique index on `orders.orderNumber` |
| Price snapshot on order | Order items store price at placement time |
| Stock decrement on order | Controller validates and decrements atomically |
| Soft delete products | Set `isActive: false` instead of hard delete |
| Password never returned | Mongoose `select: false` on password field |

### 4.6 Migration & Seeding Strategy

| Script | Purpose |
|--------|---------|
| `data/seed.js` | Initial admin user, categories, sample products |
| `data/migrations/` | Future schema migration scripts (as needed) |

Seeding is idempotent: scripts check for existing records before inserting.

---

## 5. Folder Structure

### 5.1 Monorepo Layout

```
vetmax-mern-app/
│
├── client/                              # React Frontend (Vite)
│   ├── public/
│   │   ├── favicon.ico
│   │   └── icons/
│   │
│   ├── src/
│   │   ├── api/                         # Axios instance + domain API modules
│   │   │   ├── axios.js                 # Base config + interceptors
│   │   │   ├── authApi.js
│   │   │   ├── productApi.js
│   │   │   ├── categoryApi.js
│   │   │   ├── cartApi.js
│   │   │   ├── orderApi.js
│   │   │   ├── inquiryApi.js
│   │   │   ├── contactApi.js
│   │   │   ├── dealerApi.js
│   │   │   ├── distributorApi.js
│   │   │   ├── adminApi.js
│   │   │   └── uploadApi.js
│   │   │
│   │   ├── assets/                      # Static images, logos
│   │   │
│   │   ├── components/                  # Domain-specific reusable components
│   │   │   ├── common/                  # Header, Footer, Breadcrumb
│   │   │   ├── product/                 # ProductGrid, ProductFilter, ProductGallery
│   │   │   ├── cart/                    # CartItem, CartSummary
│   │   │   ├── order/                   # OrderCard, OrderStatusBadge
│   │   │   ├── inquiry/                 # InquiryForm, BulkInquiryForm
│   │   │   └── admin/                   # AdminTable, StatCard, ConfirmDialog
│   │   │
│   │   ├── context/                     # Global state providers
│   │   │   ├── AuthContext.jsx
│   │   │   ├── CartContext.jsx
│   │   │   └── NotificationContext.jsx
│   │   │
│   │   ├── hooks/                       # Custom React hooks
│   │   │   ├── useAuth.js
│   │   │   ├── useCart.js
│   │   │   ├── useFetch.js
│   │   │   └── usePagination.js
│   │   │
│   │   ├── layouts/                     # Page layout shells
│   │   │   ├── MainLayout.jsx
│   │   │   ├── AdminLayout.jsx
│   │   │   └── DashboardLayout.jsx
│   │   │
│   │   ├── pages/                       # Route-level page components
│   │   │   ├── public/                  # Home, About, Products, Contact
│   │   │   ├── auth/                    # Login, Signup
│   │   │   ├── customer/               # Profile, Cart, Orders
│   │   │   ├── dealer/                  # Register, Dashboard
│   │   │   ├── distributor/            # Register, Dashboard
│   │   │   └── admin/                   # All admin pages
│   │   │
│   │   ├── routes/                      # Route definitions and guards
│   │   │   ├── AppRoutes.jsx
│   │   │   ├── ProtectedRoute.jsx
│   │   │   └── RoleBasedRoute.jsx
│   │   │
│   │   ├── ui/                          # Generic UI primitives
│   │   │   ├── Button.jsx
│   │   │   ├── Spinner.jsx
│   │   │   ├── Modal.jsx
│   │   │   ├── Pagination.jsx
│   │   │   ├── Alert.jsx
│   │   │   └── ProductCard.jsx
│   │   │
│   │   ├── utils/                       # Helpers and constants
│   │   │   ├── validators.js
│   │   │   ├── formatters.js
│   │   │   └── constants.js
│   │   │
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── main.jsx
│   │
│   ├── index.html
│   ├── vite.config.js
│   ├── eslint.config.js
│   ├── package.json
│   └── .env.example                     # VITE_API_URL
│
├── server/                              # Node.js Backend
│   ├── config/
│   │   ├── db.js                        # MongoDB connection
│   │   └── env.js                       # Validated environment config
│   │
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── productController.js
│   │   ├── categoryController.js
│   │   ├── cartController.js
│   │   ├── orderController.js
│   │   ├── inquiryController.js
│   │   ├── contactController.js
│   │   ├── dealerController.js
│   │   ├── distributorController.js
│   │   ├── adminController.js
│   │   └── uploadController.js
│   │
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   ├── roleMiddleware.js
│   │   ├── validateMiddleware.js
│   │   ├── uploadMiddleware.js
│   │   ├── errorHandler.js
│   │   ├── requestLogger.js
│   │   └── rateLimiter.js
│   │
│   ├── models/
│   │   ├── User.js
│   │   ├── Category.js
│   │   ├── Product.js
│   │   ├── Cart.js
│   │   ├── Order.js
│   │   ├── Inquiry.js
│   │   ├── Contact.js
│   │   ├── DealerProfile.js
│   │   └── DistributorProfile.js
│   │
│   ├── routes/
│   │   ├── index.js                     # Route aggregator
│   │   ├── authRoutes.js
│   │   ├── productRoutes.js
│   │   ├── categoryRoutes.js
│   │   ├── cartRoutes.js
│   │   ├── orderRoutes.js
│   │   ├── inquiryRoutes.js
│   │   ├── contactRoutes.js
│   │   ├── dealerRoutes.js
│   │   ├── distributorRoutes.js
│   │   ├── adminRoutes.js
│   │   └── uploadRoutes.js
│   │
│   ├── validators/                      # express-validator rule sets
│   │   ├── authValidator.js
│   │   ├── productValidator.js
│   │   ├── orderValidator.js
│   │   └── inquiryValidator.js
│   │
│   ├── utils/
│   │   ├── apiResponse.js               # sendSuccess, sendError helpers
│   │   ├── generateToken.js
│   │   ├── generateOrderNumber.js
│   │   └── logger.js
│   │
│   ├── uploads/                         # Local file storage (gitignored)
│   │   └── products/
│   │
│   ├── data/
│   │   └── seed.js
│   │
│   ├── server.js                        # Application entry point
│   ├── package.json
│   └── .env.example                     # MONGO_URI, JWT_SECRET, PORT, etc.
│
├── docs/
│   ├── SRS.md
│   └── Architecture.md                  # This document
│
├── .gitignore
└── README.md
```

### 5.2 Naming Conventions

| Element | Convention | Example |
|---------|------------|---------|
| Files (backend) | camelCase | `productController.js` |
| Files (frontend components) | PascalCase | `ProductCard.jsx` |
| API routes | kebab-case plural | `/api/products`, `/api/my-orders` |
| MongoDB collections | lowercase plural | `users`, `products` |
| Environment variables | UPPER_SNAKE_CASE | `JWT_SECRET`, `MONGO_URI` |
| JWT payload fields | camelCase | `userId`, `role` |

---

## 6. API Module Structure

### 6.1 API Versioning & Base URL

| Environment | Base URL |
|-------------|----------|
| Development | `http://localhost:5000/api` |
| Production | `https://api.vetwavepharma.com/api` |

Version prefix (`/api/v1/`) may be introduced when breaking changes are needed. Initial release uses `/api/` without version segment.

### 6.2 Module Map

```
/api
├── /auth                    Authentication & profile
├── /products                Product catalog CRUD
├── /categories              Category management
├── /cart                      Shopping cart
├── /orders                    Order lifecycle
├── /inquiries                 Product & bulk inquiries
├── /contact                   Contact form messages
├── /dealers                   Dealer registration & dashboard
├── /distributors              Distributor registration & orders
├── /admin                     Admin analytics & user management
└── /upload                    File upload endpoints
```

### 6.3 Complete Endpoint Reference

#### Auth Module — `/api/auth`

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/register` | Public | Customer registration |
| POST | `/login` | Public | Login, returns JWT |
| GET | `/profile` | Auth | Get current user profile |
| PUT | `/profile` | Auth | Update profile |
| PUT | `/change-password` | Auth | Change password |

#### Product Module — `/api/products`

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/` | Public | List products (search, filter, paginate) |
| GET | `/:id` | Public | Product detail |
| POST | `/` | Admin | Create product |
| PUT | `/:id` | Admin | Update product |
| DELETE | `/:id` | Admin | Soft-delete (deactivate) product |

#### Category Module — `/api/categories`

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/` | Public | List active categories |
| POST | `/` | Admin | Create category |
| PUT | `/:id` | Admin | Update category |
| DELETE | `/:id` | Admin | Delete category |

#### Cart Module — `/api/cart`

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/` | Customer | Get user cart |
| POST | `/` | Customer | Add item |
| PUT | `/:itemId` | Customer | Update quantity |
| DELETE | `/:itemId` | Customer | Remove item |
| DELETE | `/` | Customer | Clear cart |

#### Order Module — `/api/orders`

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/` | Customer | Place order from cart |
| GET | `/my-orders` | Customer | Own order history |
| GET | `/:id` | Customer, Admin, Distributor | Order detail |
| GET | `/` | Admin | All orders (filtered) |
| PUT | `/:id/status` | Admin, Distributor | Update status |
| PUT | `/:id/assign` | Admin | Assign to distributor |

#### Inquiry Module — `/api/inquiries`

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/` | Public | Single product inquiry |
| POST | `/bulk` | Dealer (approved) | Bulk inquiry |
| GET | `/` | Admin | List inquiries |
| PUT | `/:id/status` | Admin | Update status |

#### Contact Module — `/api/contact`

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/` | Public | Submit message |
| GET | `/` | Admin | List messages |
| PUT | `/:id/status` | Admin | Update status |

#### Dealer Module — `/api/dealers`

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/register` | Public | Dealer registration |
| GET | `/dashboard` | Dealer (approved) | Dashboard metrics |
| GET | `/` | Admin | List dealers |
| PUT | `/:id/status` | Admin | Approve/reject/suspend |

#### Distributor Module — `/api/distributors`

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/register` | Public | Distributor registration |
| GET | `/dashboard` | Distributor (approved) | Dashboard metrics |
| GET | `/orders` | Distributor (approved) | Assigned orders |
| GET | `/` | Admin | List distributors |
| PUT | `/:id/status` | Admin | Approve/reject/suspend |

#### Admin Module — `/api/admin`

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/dashboard` | Admin | Analytics overview |
| GET | `/users` | Admin | List users |
| PUT | `/users/:id` | Admin | Update/deactivate user |

#### Upload Module — `/api/upload`

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/product` | Admin | Upload product image |
| DELETE | `/product/:filename` | Admin | Delete uploaded image |

### 6.4 Standard Response Envelope

**Success Response:**

```json
{
  "success": true,
  "message": "Products fetched successfully",
  "data": { },
  "meta": {
    "page": 1,
    "limit": 12,
    "totalPages": 5,
    "totalItems": 58
  }
}
```

**Error Response:**

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    { "field": "email", "message": "Invalid email format" }
  ]
}
```

### 6.5 HTTP Status Code Mapping

| Code | Usage |
|------|-------|
| 200 | Successful GET, PUT, DELETE |
| 201 | Successful POST (resource created) |
| 400 | Validation failure, bad input |
| 401 | Missing or invalid JWT |
| 403 | Valid JWT but insufficient role/permissions |
| 404 | Resource not found |
| 409 | Conflict (duplicate email, SKU) |
| 429 | Rate limit exceeded |
| 500 | Unhandled server error |

### 6.6 Pagination Contract

All list endpoints accept:

| Parameter | Default | Description |
|-----------|---------|-------------|
| `page` | 1 | Page number |
| `limit` | 12 | Items per page (max 100) |
| `sort` | createdAt | Sort field |
| `order` | desc | asc or desc |

---

## 7. Authentication Flow

### 7.1 Registration Flow

```
Customer                          API                           Database
   │                               │                               │
   │  POST /api/auth/register      │                               │
   │  { name, email, password,     │                               │
   │    phone, address }           │                               │
   │──────────────────────────────►│                               │
   │                               │  Validate input               │
   │                               │  Check email uniqueness       │
   │                               │──────────────────────────────►│
   │                               │                               │
   │                               │  Hash password (bcrypt)       │
   │                               │  Create user (role: customer) │
   │                               │──────────────────────────────►│
   │                               │                               │
   │                               │  Generate JWT                 │
   │  201 { token, user }            │                               │
   │◄──────────────────────────────│                               │
   │                               │                               │
   │  Store token in localStorage  │                               │
   │  Update AuthContext           │                               │
```

**Dealer/Distributor Registration** follows the same pattern but:
- Uses `/api/dealers/register` or `/api/distributors/register`
- Creates user with respective role and `dealerStatus`/`distributorStatus: pending`
- Creates associated profile document
- JWT is issued but partner dashboard routes check approval status

### 7.2 Login Flow

```
Client                            API                           Database
   │                               │                               │
   │  POST /api/auth/login         │                               │
   │  { email, password }          │                               │
   │──────────────────────────────►│                               │
   │                               │  Find user by email           │
   │                               │  (include password field)     │
   │                               │──────────────────────────────►│
   │                               │                               │
   │                               │  Compare bcrypt hash          │
   │                               │  Check isActive flag          │
   │                               │                               │
   │                               │  Generate JWT                 │
   │                               │  Payload: { userId, role,     │
   │                               │             email }           │
   │  200 { token, user }            │                               │
   │◄──────────────────────────────│                               │
   │                               │                               │
   │  Store token → AuthContext    │                               │
   │  Redirect by role:            │                               │
   │    customer → /products       │                               │
   │    dealer → /dealer/dashboard │                               │
   │    distributor → /distributor │                               │
   │    admin → /admin             │                               │
```

### 7.3 Authenticated Request Flow

```
Client                            API
   │                               │
   │  GET /api/orders/my-orders    │
   │  Authorization: Bearer <JWT>  │
   │──────────────────────────────►│
   │                               │  authMiddleware:
   │                               │    1. Extract token from header
   │                               │    2. Verify signature + expiry
   │                               │    3. Decode payload
   │                               │    4. Fetch user from DB
   │                               │    5. Attach req.user
   │                               │    6. Check isActive
   │                               │
   │                               │  roleMiddleware(['customer']):
   │                               │    Check req.user.role
   │                               │
   │                               │  controller → response
   │  200 { orders }                 │
   │◄──────────────────────────────│
```

### 7.4 JWT Specification

| Property | Value |
|----------|-------|
| Algorithm | HS256 |
| Secret | Environment variable `JWT_SECRET` (min 256-bit) |
| Expiration | Configurable via `JWT_EXPIRES_IN` (default: 7d) |
| Storage (client) | localStorage key: `vetwave_token` |
| Payload fields | `userId`, `role`, `email` |
| Header format | `Authorization: Bearer <token>` |

### 7.5 Token Lifecycle & Logout

| Event | Action |
|-------|--------|
| Login/Register | Token stored in localStorage; AuthContext updated |
| Page refresh | AuthContext reads token from localStorage; validates via `/api/auth/profile` |
| Token expired | API returns 401; interceptor clears token and redirects to `/login` |
| Logout | Client removes token from localStorage; AuthContext cleared; redirect to `/` |
| Password change | Existing tokens remain valid until expiry (token blacklist is a future enhancement) |

### 7.6 Admin Account Provisioning

Admin accounts are **never** created through public registration. They are provisioned via:

1. Database seed script (`data/seed.js`) for initial setup
2. Existing admin creating accounts through admin panel (future enhancement)
3. Direct database insertion in controlled environments

---

## 8. Role-Based Access Control

### 8.1 Role Definitions

| Role | Identifier | Approval Required | Dashboard |
|------|------------|-------------------|-----------|
| Guest | — (unauthenticated) | — | — |
| Customer | `customer` | No | — |
| Dealer | `dealer` | Yes (`dealerStatus: approved`) | `/dealer/dashboard` |
| Distributor | `distributor` | Yes (`distributorStatus: approved`) | `/distributor/dashboard` |
| Admin | `admin` | Pre-provisioned | `/admin` |

### 8.2 Permission Matrix

| Resource / Action | Guest | Customer | Dealer | Distributor | Admin |
|-------------------|:-----:|:--------:|:------:|:-----------:|:-----:|
| View public pages | ✓ | ✓ | ✓ | ✓ | ✓ |
| Browse products | ✓ | ✓ | ✓ | ✓ | ✓ |
| Register (customer) | ✓ | — | — | — | — |
| Login | ✓ | ✓ | ✓ | ✓ | ✓ |
| Manage own profile | — | ✓ | ✓ | ✓ | ✓ |
| Add to cart | — | ✓ | ✓* | — | — |
| Place orders | — | ✓ | ✓* | — | — |
| View own orders | — | ✓ | ✓* | — | — |
| Submit inquiry | ✓ | ✓ | ✓ | ✓ | ✓ |
| Submit bulk inquiry | — | — | ✓† | — | — |
| Dealer dashboard | — | — | ✓† | — | — |
| View assigned orders | — | — | — | ✓† | — |
| Update order status | — | — | — | ✓† | ✓ |
| Admin dashboard | — | — | — | — | ✓ |
| Manage products | — | — | — | — | ✓ |
| Manage users | — | — | — | — | ✓ |
| Approve dealers/dist. | — | — | — | — | ✓ |
| Assign orders | — | — | — | — | ✓ |

*\* Dealers retain customer capabilities unless explicitly restricted in a future policy.*
*† Requires approved status.*

### 8.3 Authorization Enforcement Points

RBAC is enforced at **two independent layers** — both must pass:

```
┌─────────────────────────────────────────────────────────┐
│                  LAYER 1: FRONTEND                       │
│                                                          │
│  ProtectedRoute → checks isAuthenticated                 │
│  RoleBasedRoute → checks user.role + approval status     │
│  UI conditionals → hide/show buttons, nav items          │
│                                                          │
│  Purpose: UX — prevent users from reaching wrong pages   │
└──────────────────────────┬──────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────┐
│                  LAYER 2: BACKEND (authoritative)        │
│                                                          │
│  authMiddleware → verify JWT, attach req.user            │
│  authorizeRoles(['admin']) → check role                  │
│  checkApprovalStatus → verify dealer/distributor status  │
│  ownershipCheck → user can only access own cart/orders   │
│                                                          │
│  Purpose: Security — never trust client-side checks     │
└─────────────────────────────────────────────────────────┘
```

### 8.4 Backend RBAC Middleware Design

**`authorizeRoles(...allowedRoles)`**

```
Input:  req.user (from authMiddleware), allowed roles array
Logic:  if req.user.role NOT IN allowedRoles → 403 Forbidden
Output: next() or error response
```

**`checkApprovalStatus` (for dealer/distributor routes)**

```
Input:  req.user with role and status fields
Logic:  if role is dealer AND dealerStatus !== 'approved' → 403
        if role is distributor AND distributorStatus !== 'approved' → 403
Output: next() or error response
```

**`checkOwnership` (for cart/order routes)**

```
Input:  req.user.userId, resource.user field
Logic:  if resource belongs to different user AND role !== admin → 403
Output: next() or error response
```

### 8.5 Order Status Transition Rules

| Current Status | Allowed Transitions | Who Can Transition |
|----------------|--------------------|--------------------|
| Pending | Confirmed, Cancelled | Admin, Customer (cancel only) |
| Confirmed | Processing, Cancelled | Admin |
| Processing | Shipped | Admin, Distributor |
| Shipped | Delivered | Admin, Distributor |
| Delivered | — (terminal) | — |
| Cancelled | — (terminal) | — |

---

## 9. File Upload Architecture

### 9.1 Overview

Product images are uploaded by admins during product creation/editing. The system uses a phased approach:

| Phase | Storage | Serving |
|-------|---------|---------|
| **Phase 1 (v1)** | Local filesystem (`server/uploads/products/`) | Express static middleware at `/uploads/products/` |
| **Phase 2 (future)** | Cloud object storage (AWS S3 / Cloudinary) | CDN URL returned and stored in database |

### 9.2 Upload Flow (Phase 1)

```
Admin UI                    API                         Filesystem
   │                         │                              │
   │  POST /api/upload/product                              │
   │  Content-Type: multipart/form-data                      │
   │  Authorization: Bearer <admin JWT>                      │
   │  Body: { image: File }                                  │
   │────────────────────────►│                              │
   │                         │  authMiddleware (admin)       │
   │                         │  uploadMiddleware (multer)    │
   │                         │    - Validate MIME type       │
   │                         │    - Validate file size       │
   │                         │    - Generate unique filename │
   │                         │─────────────────────────────►│
   │                         │                              │  Save file:
   │                         │                              │  uploads/products/
   │                         │                              │  {uuid}-{original}.jpg
   │  201 { imageUrl }         │                              │
   │◄────────────────────────│                              │
   │                         │                              │
   │  Use imageUrl in        │                              │
   │  POST/PUT /api/products │                              │
```

### 9.3 Upload Configuration

| Setting | Value |
|---------|-------|
| Allowed MIME types | `image/jpeg`, `image/png`, `image/webp` |
| Max file size | 5 MB |
| Max images per product | 5 |
| Filename strategy | `{uuid}-{sanitized-original-name}.{ext}` |
| Storage directory | `server/uploads/products/` |
| Public URL pattern | `/uploads/products/{filename}` |
| Max files per request | 1 (single upload endpoint) |

### 9.4 Validation Rules

| Check | Where | Action on Failure |
|-------|-------|-------------------|
| File presence | Controller | 400 — No file provided |
| MIME type whitelist | Multer fileFilter | 400 — Invalid file type |
| File size limit | Multer limits | 400 — File too large |
| Admin role | RBAC middleware | 403 — Forbidden |
| Filename sanitization | Multer filename handler | Strip special characters |

### 9.5 Security Considerations for Uploads

- Never use original filename as-is (path traversal prevention)
- Do not allow executable MIME types (SVG with scripts, HTML)
- Uploaded directory is outside application code path
- `.gitignore` excludes `uploads/` directory
- Nginx/reverse proxy should not execute scripts from uploads directory
- Delete orphaned files when product images are removed (admin endpoint)

### 9.6 Phase 2 Migration Path (Cloud Storage)

When migrating to cloud storage:

1. Add `STORAGE_PROVIDER` environment variable (`local` | `s3` | `cloudinary`)
2. Abstract upload logic behind a storage service interface
3. Existing local URLs remain valid; new uploads use cloud URLs
4. Optional batch migration script for existing images

---

## 10. Security Best Practices

### 10.1 Security Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                     SECURITY LAYERS                          │
│                                                              │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐  │
│  │  Transport   │  │ Application │  │      Data           │  │
│  │  Security    │  │  Security   │  │      Security       │  │
│  │              │  │             │  │                     │  │
│  │  HTTPS/TLS   │  │  JWT Auth   │  │  Password Hashing   │  │
│  │  HSTS        │  │  RBAC       │  │  Input Sanitization │  │
│  │  CORS        │  │  Rate Limit │  │  NoSQL Injection    │  │
│  │              │  │  Helmet     │  │  Prevention          │  │
│  │              │  │  Validation │  │  select: false       │  │
│  └─────────────┘  └─────────────┘  └─────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

### 10.2 Authentication Security

| Control | Implementation |
|---------|----------------|
| Password hashing | bcrypt with salt rounds ≥ 10 |
| Password policy | Min 8 chars, at least 1 letter + 1 number |
| JWT secret | Stored in env var; minimum 32 random characters |
| Token expiration | 7 days default; configurable |
| Brute force protection | Rate limit on `/api/auth/login` (5 attempts per 15 min per IP) |
| Account deactivation | `isActive: false` prevents login |

### 10.3 Authorization Security

| Control | Implementation |
|---------|----------------|
| Dual-layer RBAC | Frontend guards + backend middleware |
| Ownership checks | Users access only their own cart/orders |
| Admin-only routes | Explicit role check on every admin endpoint |
| Approval gating | Dealer/distributor routes verify approval status |
| Principle of least privilege | Each role receives minimum required permissions |

### 10.4 Input Validation & Sanitization

| Vector | Mitigation |
|--------|------------|
| NoSQL injection | Mongoose parameterized queries; never pass raw `req.body` to `$where` |
| XSS | React auto-escapes output; sanitize rich text if added later |
| Mass assignment | Whitelist allowed fields in controllers (pick specific properties) |
| Request validation | express-validator on all POST/PUT endpoints |
| File upload attacks | MIME whitelist, size limits, sanitized filenames |

### 10.5 HTTP Security Headers (Helmet)

| Header | Purpose |
|--------|---------|
| `X-Content-Type-Options: nosniff` | Prevent MIME sniffing |
| `X-Frame-Options: DENY` | Prevent clickjacking |
| `Strict-Transport-Security` | Enforce HTTPS |
| `X-XSS-Protection` | Legacy XSS filter |

### 10.6 CORS Policy

| Environment | Allowed Origin |
|-------------|----------------|
| Development | `http://localhost:5173` |
| Production | `https://vetwavepharma.com` (exact match) |

Credentials: not required (JWT in header, not cookies).

### 10.7 Environment & Secrets Management

| Secret | Storage | Never |
|--------|---------|-------|
| `JWT_SECRET` | `.env` / server env | In source code or git |
| `MONGO_URI` | `.env` / server env | In source code or git |
| Admin credentials | Seed script / env | Hardcoded in production |

`.env` files are listed in `.gitignore`. Production secrets are injected via hosting platform environment configuration.

### 10.8 Data Protection

| Data | Protection |
|------|------------|
| Passwords | bcrypt hash; excluded from all API responses (`select: false`) |
| JWT tokens | Never logged; transmitted only over HTTPS |
| User PII | Accessible only to owner and admin |
| Error responses | Generic messages in production; no stack traces exposed |

### 10.9 Security Checklist for Production

- [ ] HTTPS enabled with valid TLS certificate
- [ ] All secrets in environment variables
- [ ] CORS restricted to production domain
- [ ] Rate limiting on auth endpoints
- [ ] Helmet middleware enabled
- [ ] MongoDB authentication enabled
- [ ] Database not exposed to public internet
- [ ] File upload directory not executable
- [ ] Error handler suppresses stack traces in production
- [ ] Dependencies audited (`npm audit`)

---

## 11. Error Handling Strategy

### 11.1 Error Handling Architecture

```
Controller Error
      │
      ▼
throw AppError(statusCode, message)     ← Operational errors
      OR
unhandled exception                     ← Programming errors
      │
      ▼
Global Error Handler Middleware
      │
      ├── AppError → use statusCode + message
      ├── Mongoose ValidationError → 400 + field errors
      ├── Mongoose CastError (invalid ObjectId) → 400
      ├── MongoDB Duplicate Key (11000) → 409
      ├── JWT Error (JsonWebTokenError) → 401
      ├── JWT Expired (TokenExpiredError) → 401
      └── Unknown Error → 500 + generic message (production)
      │
      ▼
Standardized JSON Error Response
```

### 11.2 Error Classification

| Type | HTTP Code | Example | Client Message |
|------|-----------|---------|----------------|
| **Validation** | 400 | Missing required field | Field-specific errors |
| **Authentication** | 401 | Invalid/expired JWT | "Authentication required" |
| **Authorization** | 403 | Wrong role | "Access denied" |
| **Not Found** | 404 | Product ID not found | "Resource not found" |
| **Conflict** | 409 | Duplicate email | "Email already registered" |
| **Rate Limit** | 429 | Too many login attempts | "Too many requests" |
| **Server** | 500 | Unhandled exception | "Internal server error" |

### 11.3 Custom Error Class Design

Operational errors use a dedicated `AppError` class with:

| Property | Description |
|----------|-------------|
| `statusCode` | HTTP status code |
| `message` | User-safe error message |
| `isOperational` | Distinguishes expected errors from bugs |
| `errors` | Optional array of field-level validation errors |

### 11.4 Frontend Error Handling

```
API Error Response
      │
      ▼
Axios Response Interceptor
      │
      ├── 401 → Clear auth, redirect to /login
      ├── 403 → Show "Access Denied" toast
      ├── 400 → Display field validation errors inline
      ├── 404 → Show not found page/message
      ├── 409 → Show conflict message (duplicate)
      ├── 500 → Show generic error toast
      └── Network error → Show "Connection failed" message
```

### 11.5 Validation Error Format

Field-level validation errors follow a consistent structure:

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    { "field": "email", "message": "Must be a valid email address" },
    { "field": "password", "message": "Must be at least 8 characters" }
  ]
}
```

Frontend forms map `errors[].field` to corresponding input elements for inline display.

### 11.6 404 Handling

| Layer | Behavior |
|-------|----------|
| API — unknown route | `notFoundHandler` middleware returns JSON 404 |
| API — unknown resource ID | Controller returns 404 with message |
| Frontend — unknown route | React Router catch-all renders NotFound page |

### 11.7 Production vs Development Error Behavior

| Aspect | Development | Production |
|--------|-------------|------------|
| Stack traces | Included in response | Never exposed |
| Error detail | Full Mongoose/Node messages | Sanitized user-safe messages |
| Logging | Console + file | Structured logger with full detail |

---

## 12. Logging Strategy

### 12.1 Logging Architecture

```
Request → requestLogger middleware → Winston Logger → Output Targets
                                                          ├── Console (dev)
                                                          └── File (production)
                                                               ├── combined.log
                                                               └── error.log
```

### 12.2 Log Levels

| Level | Usage | Example |
|-------|-------|---------|
| **error** | Unhandled exceptions, 500 responses | Database connection failure |
| **warn** | Operational anomalies | Failed login attempt, rate limit hit |
| **info** | Significant business events | User registered, order placed |
| **http** | Request/response logging | `GET /api/products 200 45ms` |
| **debug** | Development diagnostics | Query parameters, middleware flow |

### 12.3 What to Log

| Event | Level | Fields |
|-------|-------|--------|
| HTTP request | http | method, url, statusCode, responseTime, ip |
| User registration | info | userId, role (never password) |
| Login success | info | userId, role |
| Login failure | warn | email (not password), ip |
| Order placed | info | orderNumber, userId, totalAmount |
| Admin action | info | adminId, action, targetResource |
| Validation failure | warn | endpoint, errors |
| Server error | error | message, stack (server-side only), requestId |
| File upload | info | filename, size, uploadedBy |

### 12.4 What NOT to Log

- Passwords (plain or hashed)
- JWT tokens (full)
- Credit card or payment data (future)
- Full request bodies containing PII (log only identifiers)

### 12.5 Log Format

Structured JSON logging for production (Winston):

```json
{
  "timestamp": "2026-06-29T10:30:00.000Z",
  "level": "info",
  "message": "Order placed",
  "requestId": "abc-123",
  "userId": "64a1b2c3d4e5f6",
  "orderNumber": "VW-20260629-0001",
  "method": "POST",
  "url": "/api/orders"
}
```

### 12.6 Request ID Correlation

Each incoming request is assigned a unique `requestId` (UUID) at the middleware level. This ID is:

- Attached to `req.requestId`
- Included in all log entries for that request
- Returned in error responses (for support/debugging reference)

### 12.7 Log Rotation & Retention

| Setting | Value |
|---------|-------|
| Rotation | Daily or size-based (10 MB) |
| Retention | 30 days (production) |
| Error log separation | `error.log` for level ≥ error |
| Combined log | All levels in `combined.log` |

---

## 13. Deployment Architecture

### 13.1 Production Architecture Diagram

```
                        ┌─────────────────────┐
                        │       Users          │
                        │  (Browser / Mobile)  │
                        └──────────┬──────────┘
                                   │ HTTPS
                        ┌──────────▼──────────┐
                        │   DNS / CDN          │
                        │  vetwavepharma.com   │
                        └──────────┬──────────┘
                                   │
              ┌────────────────────┼────────────────────┐
              │                    │                    │
   ┌──────────▼─────────┐  ┌──────▼───────┐  ┌─────────▼────────┐
   │  Static Frontend    │  │  Reverse     │  │  MongoDB Atlas    │
   │  (Vercel / Netlify  │  │  Proxy       │  │  (Managed DB)     │
   │   / Nginx)          │  │  (Nginx)     │  │                   │
   │                     │  │              │  │  Replica Set       │
   │  React build output │  │  SSL term.   │  │  Automated backup  │
   │  index.html + assets│  │  Rate limit  │  │  IP whitelist      │
   └─────────────────────┘  └──────┬───────┘  └───────────────────┘
                                     │
                          ┌──────────▼──────────┐
                          │   API Server         │
                          │   (Node.js/Express)  │
                          │                      │
                          │   PM2 process mgr    │
                          │   Port 5000          │
                          │   /uploads static    │
                          └─────────────────────┘
```

### 13.2 Environment Configuration

| Variable | Development | Production |
|----------|-------------|----------|
| `NODE_ENV` | development | production |
| `PORT` | 5000 | 5000 |
| `MONGO_URI` | localhost:27017/vetwave | MongoDB Atlas connection string |
| `JWT_SECRET` | dev secret | Strong random secret (256-bit) |
| `JWT_EXPIRES_IN` | 7d | 7d |
| `CLIENT_URL` | http://localhost:5173 | https://vetwavepharma.com |
| `VITE_API_URL` | http://localhost:5000/api | https://api.vetwavepharma.com/api |

### 13.3 Deployment Components

| Component | Recommended Platform | Alternative |
|-----------|---------------------|-------------|
| Frontend | Vercel, Netlify | Nginx serving `dist/` |
| Backend API | Railway, Render, DigitalOcean | AWS EC2 + PM2 |
| Database | MongoDB Atlas (M0/M2) | Self-hosted MongoDB |
| File Storage (v1) | Local disk on API server | — |
| File Storage (v2) | AWS S3 + CloudFront | Cloudinary |
| SSL/TLS | Let's Encrypt / Platform-managed | Cloudflare |
| Process Manager | PM2 | systemd |
| Domain/DNS | Cloudflare | Route 53 |

### 13.4 Build & Deploy Pipeline

```
Developer Push (main branch)
        │
        ▼
┌───────────────────┐     ┌───────────────────┐
│  Frontend CI       │     │  Backend CI        │
│                    │     │                    │
│  npm install       │     │  npm install       │
│  npm run lint      │     │  npm run lint      │
│  npm run build     │     │  npm test (future) │
│  Deploy to CDN     │     │  Deploy to server  │
└───────────────────┘     └───────────────────┘
```

### 13.5 Process Management (PM2)

| Setting | Value |
|---------|-------|
| Process name | `vetwave-api` |
| Instances | 1 (scale to cluster mode later) |
| Auto-restart | Yes, on crash |
| Max memory restart | 512 MB |
| Log output | `./logs/pm2/` |

### 13.6 Nginx Reverse Proxy Configuration (Summary)

| Setting | Value |
|---------|-------|
| Frontend | Serve static files from `/var/www/vetwave/client/dist` |
| API proxy | `location /api { proxy_pass http://127.0.0.1:5000; }` |
| Uploads proxy | `location /uploads { proxy_pass http://127.0.0.1:5000; }` |
| SSL | TLS 1.2+ with platform certificate |
| Gzip | Enabled for JSON, JS, CSS |
| Client max body size | 5 MB (matches upload limit) |

### 13.7 Database Deployment

| Setting | Value |
|---------|-------|
| Provider | MongoDB Atlas |
| Tier | M0 (dev/staging), M2+ (production) |
| Network access | IP whitelist (API server IP only) |
| Authentication | Database user with readWrite role |
| Backups | Atlas automated daily snapshots |
| Connection | Mongoose with connection pooling (maxPoolSize: 10) |

### 13.8 Health Check Endpoint

| Endpoint | Method | Response |
|----------|--------|----------|
| `/api/health` | GET | `{ status: "ok", timestamp, uptime }` |

Used by hosting platforms and uptime monitors to verify API availability.

---

## 14. Future Scalability

### 14.1 Scalability Roadmap

```
Phase 1 (Current)          Phase 2 (Growth)           Phase 3 (Scale)
─────────────────          ─────────────────           ────────────────
Monolithic API             API + Cloud Storage         Microservices
Single MongoDB             MongoDB Replica Set         Sharded Cluster
Local file storage         S3 + CDN                    Multi-region CDN
Context API state          Redis cache/session         Redis + Message Queue
No search engine           Elasticsearch/Atlas Search  Dedicated search
Manual deployment          CI/CD pipeline              Kubernetes
Single server              Load balanced API           Auto-scaling groups
```

### 14.2 Horizontal Scaling Strategy

| Component | Scaling Approach |
|-----------|------------------|
| **API Server** | Stateless design allows multiple instances behind load balancer; PM2 cluster mode or container replicas |
| **Frontend** | Static assets on CDN; infinite scale |
| **MongoDB** | Replica set for read scaling; sharding if write volume exceeds single-node capacity |
| **File Storage** | Migrate to S3/Cloudinary; CDN for image delivery |
| **Search** | MongoDB text indexes suffice for v1; Elasticsearch or Atlas Search for advanced full-text + faceted search |

### 14.3 Caching Strategy (Future)

| Cache Target | Technology | TTL | Invalidation |
|--------------|------------|-----|--------------|
| Product listings | Redis | 5 min | On product CRUD |
| Category list | Redis | 30 min | On category CRUD |
| Product detail | Redis | 10 min | On product update |
| Admin dashboard stats | Redis | 2 min | On relevant data change |

### 14.4 Feature Expansion Architecture

| Feature | Architectural Impact |
|---------|---------------------|
| **Payment Gateway** | New `payments` module; webhook endpoint; order status integration; PCI compliance via gateway SDK |
| **Email Notifications** | Notification service (SendGrid/SES); event-driven triggers on order/inquiry status changes |
| **SMS/OTP** | Twilio/MSG91 integration; new `notifications` module |
| **Multi-language** | i18n library (react-i18next); translated content in DB or JSON locale files |
| **Mobile App** | Same REST API; React Native client; push notifications via FCM |
| **Export Inquiries** | Extended inquiry workflow; document generation service |
| **Advanced Analytics** | Aggregation pipeline or separate analytics DB; scheduled batch jobs |
| **Multi-tenant** | Tenant ID on all collections; middleware tenant scoping (if white-labeling needed) |

### 14.5 Performance Targets at Scale

| Metric | v1 Target | Scale Target |
|--------|-----------|--------------|
| Concurrent users | 100 | 10,000+ |
| Product catalog size | 1,000 | 100,000+ |
| API response time (p95) | < 500ms | < 200ms |
| Order throughput | 50/day | 5,000/day |
| Uptime | 99% | 99.9% |

### 14.6 Monitoring & Observability (Future)

| Tool | Purpose |
|------|---------|
| Uptime monitor (UptimeRobot) | API health check alerting |
| Application monitoring (PM2 Plus / Datadog) | CPU, memory, response times |
| Error tracking (Sentry) | Frontend and backend exception capture |
| Log aggregation (Logtail / CloudWatch) | Centralized log search and alerting |
| MongoDB Atlas monitoring | Query performance, connection pool, storage |

### 14.7 Disaster Recovery

| Scenario | Recovery Strategy | RTO |
|----------|-------------------|-----|
| API server crash | PM2 auto-restart | < 1 min |
| Database failure | MongoDB Atlas failover (replica set) | < 5 min |
| Data corruption | Atlas point-in-time backup restore | < 1 hour |
| Full region outage | Multi-region deployment (Phase 3) | < 4 hours |

---

## Document Approval

| Role | Name | Date | Signature |
|------|------|------|-----------|
| Software Architect | — | June 29, 2026 | — |
| Project Manager | — | — | — |
| Lead Developer | — | — | — |

---

*This document is the authoritative architecture reference for VetWave Pharma implementation. All development decisions should align with this architecture unless formally revised through a change request process.*

*Related: [SRS.md](./SRS.md)*
