# Software Requirements Specification (SRS)

## VetWave Pharma — Veterinary Medicine & Animal Feed Management Platform

| Document Version | 1.0 |
|------------------|-----|
| Date | June 29, 2026 |
| Status | Draft |
| Prepared For | VetWave Pharma Development Team |

---

## Table of Contents

1. [Introduction](#1-introduction)
2. [Overall Description](#2-overall-description)
3. [User Roles & Personas](#3-user-roles--personas)
4. [Functional Requirements](#4-functional-requirements)
5. [Non-Functional Requirements](#5-non-functional-requirements)
6. [System Architecture](#6-system-architecture)
7. [Data Requirements](#7-data-requirements)
8. [API Requirements](#8-api-requirements)
9. [User Interface Requirements](#9-user-interface-requirements)
10. [Security Requirements](#10-security-requirements)
11. [Future Enhancements](#11-future-enhancements)
12. [Assumptions & Constraints](#12-assumptions--constraints)
13. [Glossary](#13-glossary)
14. [Appendix — Requirement Traceability Matrix](#14-appendix--requirement-traceability-matrix)

---

## 1. Introduction

### 1.1 Purpose

This Software Requirements Specification (SRS) defines the functional and non-functional requirements for **VetWave Pharma**, a web-based platform for managing and distributing veterinary medicines, animal feed, poultry supplements, and related farm products.

The document serves as the authoritative reference for developers, testers, project stakeholders, and administrators during design, implementation, testing, and deployment.

### 1.2 Scope

VetWave Pharma is a full-stack MERN (MongoDB, Express.js, React.js, Node.js) application that provides:

- A **public-facing website** for product discovery, inquiries, and contact
- A **customer portal** for registration, shopping cart, and order placement
- **Dealer** and **Distributor** portals for B2B operations
- An **Admin panel** for complete platform management

The initial release focuses on product catalog browsing, inquiry management, order placement (without online payment), and role-based administration. Payment gateway integration and mobile apps are planned for future releases.

### 1.3 Definitions, Acronyms, and Abbreviations

| Term | Definition |
|------|------------|
| SRS | Software Requirements Specification |
| MERN | MongoDB, Express.js, React.js, Node.js |
| JWT | JSON Web Token |
| RBAC | Role-Based Access Control |
| API | Application Programming Interface |
| MVC | Model-View-Controller |
| B2B | Business-to-Business |
| B2C | Business-to-Consumer |

### 1.4 References

- IEEE Std 830-1998 — Recommended Practice for Software Requirements Specifications
- React.js Documentation — https://react.dev
- Express.js Documentation — https://expressjs.com
- MongoDB Documentation — https://www.mongodb.com/docs

### 1.5 Document Overview

Sections 2–3 describe the system context and users. Section 4 details all functional requirements by module. Sections 5–10 cover quality attributes, architecture, data, APIs, UI, and security. Sections 11–14 address future work, constraints, terminology, and traceability.

---

## 2. Overall Description

### 2.1 Product Perspective

VetWave Pharma is a standalone web application consisting of:

```
┌─────────────────────────────────────────────────────────────┐
│                     Client (React SPA)                       │
│  Public Pages │ Customer Portal │ Dealer │ Distributor │ Admin│
└──────────────────────────┬──────────────────────────────────┘
                           │ REST API (HTTPS/JSON)
┌──────────────────────────▼──────────────────────────────────┐
│                  Server (Node.js + Express)                  │
│         Controllers │ Middleware │ Routes │ Services         │
└──────────────────────────┬──────────────────────────────────┘
                           │
┌──────────────────────────▼──────────────────────────────────┐
│                    MongoDB Database                          │
│   Users │ Products │ Categories │ Orders │ Inquiries │ etc.  │
└─────────────────────────────────────────────────────────────┘
```

The system replaces manual product inquiry and order processes with a centralized digital platform accessible via modern web browsers on desktop, tablet, and mobile devices.

### 2.2 Product Functions (Summary)

| Module | Primary Functions |
|--------|-------------------|
| Authentication | Registration, login, JWT session, role-based access |
| Product Catalog | Browse, search, filter, view details |
| Shopping & Orders | Cart management, order placement, order history |
| Inquiries | Product-specific and bulk inquiries |
| Contact | Company contact form and message management |
| Dealer Portal | Registration, dashboard, bulk inquiry |
| Distributor Portal | Registration, dashboard, order management |
| Admin Panel | Analytics, CRUD for all entities, user management |

### 2.3 Target User Categories

The platform is designed to serve the following real-world user types, mapped to system roles:

| Real-World User | System Role | Primary Use |
|-----------------|-------------|-------------|
| Farmers | Customer | Browse products, place orders, send inquiries |
| Poultry Farm Owners | Customer | Browse poultry feed & supplements, bulk orders |
| Dairy Farm Owners | Customer | Browse cattle feed & health products |
| Veterinary Doctors | Customer | Browse veterinary medicines, product inquiries |
| Animal Feed Dealers | Dealer | View catalog, send bulk inquiries |
| Distributors | Distributor | Manage orders, view product catalog |
| Platform Administrator | Admin | Full system management |

### 2.4 Business Domain

| Business Type | Description |
|---------------|-------------|
| Veterinary Medicines | Prescription and OTC animal health medicines |
| Animal Feed | General livestock feed products |
| Poultry Feed | Specialized feed for poultry farms |
| Feed Supplements | Nutritional additives and supplements |
| Farm Products | Related farm and animal health products |

### 2.5 Product Categories

1. Poultry Feed
2. Cattle Feed
3. Veterinary Medicines
4. Feed Supplements
5. Animal Health Products

Each product belongs to exactly one primary category. Categories are managed by Admin and may include subcategories in future releases.

### 2.6 Operating Environment

| Component | Requirement |
|-----------|-------------|
| Client Browser | Chrome 90+, Firefox 88+, Safari 14+, Edge 90+ |
| Server OS | Linux (recommended) or Windows Server |
| Node.js | v18 LTS or higher |
| MongoDB | v6.0 or higher |
| Network | HTTPS in production; REST over JSON |

### 2.7 Design and Implementation Constraints

- Frontend MUST use React.js with React Router and Axios
- UI styling MUST use Bootstrap for responsive layout and components
- Backend MUST follow MVC pattern with Express.js REST API
- Authentication MUST use JWT tokens
- Database MUST be MongoDB with Mongoose ODM
- Image uploads MUST be supported for product images
- All forms MUST include client-side and server-side validation

---

## 3. User Roles & Personas

### 3.1 Role Hierarchy

```
Admin (highest privilege)
  ├── Manages all users, products, orders, inquiries
  │
Distributor
  ├── Manages assigned orders
  ├── Views product catalog
  │
Dealer
  ├── Views product catalog
  ├── Sends bulk inquiries
  │
Customer (default registered user)
  ├── Browses products, cart, orders, inquiries
  │
Guest (unauthenticated)
  └── Browses public pages, contact form, product listing (read-only)
```

### 3.2 Role: Customer

**Description:** Default role assigned upon user registration. Represents farmers, poultry/dairy owners, and veterinary professionals purchasing or inquiring about products.

**Permissions:**
- Register, login, manage profile
- Browse, search, and filter products
- View product details
- Add products to cart and place orders
- View own order history
- Submit product inquiries
- Submit contact messages

**Restrictions:**
- Cannot access admin, dealer, or distributor dashboards
- Cannot manage other users' data
- Cannot modify product catalog

### 3.3 Role: Dealer

**Description:** Registered animal feed dealers who interact with the platform for bulk product inquiries and catalog access.

**Permissions:**
- All Customer permissions (unless explicitly restricted)
- Access dealer dashboard
- Send bulk inquiries (multiple products in one submission)
- View dealer-specific dashboard metrics

**Registration:** Separate dealer registration flow with additional business fields (company name, license number, business address, etc.). Admin approval may be required before full access.

### 3.4 Role: Distributor

**Description:** Distribution partners responsible for fulfilling and managing orders within their territory.

**Permissions:**
- Access distributor dashboard
- View and manage assigned orders (update status)
- View full product catalog
- View order details and customer/dealer information (as permitted)

**Registration:** Separate distributor registration flow with territory/region information. Admin approval required.

### 3.5 Role: Admin

**Description:** Platform super-user with full administrative control.

**Permissions:**
- Access admin dashboard with analytics
- CRUD operations on products, categories, users, dealers, distributors
- Manage all orders (view, update status, assign to distributor)
- Manage inquiries and contact messages
- Approve/reject dealer and distributor registrations
- View platform-wide analytics and reports

**Creation:** Admin accounts are created by existing admins or via secure seed script; not available via public registration.

---

## 4. Functional Requirements

Requirements are prefixed with module codes: **AUTH**, **PROD**, **CART**, **ORD**, **INQ**, **CONT**, **DLR**, **DST**, **ADM**, **PUB**.

Priority levels: **Must** (M), **Should** (S), **Could** (C).

---

### 4.1 Authentication & User Management (AUTH)

| ID | Requirement | Priority |
|----|-------------|----------|
| AUTH-001 | System shall allow users to register with name, email, password, phone, and address | M |
| AUTH-002 | System shall validate email format and enforce password minimum length (8 characters) | M |
| AUTH-003 | System shall hash passwords using bcrypt before storage | M |
| AUTH-004 | System shall prevent duplicate email registration | M |
| AUTH-005 | System shall allow registered users to login with email and password | M |
| AUTH-006 | System shall return a JWT token upon successful login | M |
| AUTH-007 | System shall include user ID and role in JWT payload | M |
| AUTH-008 | System shall allow authenticated users to view and update their profile | M |
| AUTH-009 | System shall allow users to change their password (requires current password) | S |
| AUTH-010 | System shall protect routes based on authentication status | M |
| AUTH-011 | System shall enforce role-based authorization on protected endpoints | M |
| AUTH-012 | System shall provide logout functionality (client-side token removal) | M |
| AUTH-013 | System shall return appropriate error messages for invalid credentials | M |
| AUTH-014 | JWT tokens shall expire after a configurable duration (default: 7 days) | M |

**Profile Fields:**
- Full Name (required)
- Email (required, unique, immutable after registration)
- Phone Number (required)
- Address (required)
- City, State, PIN Code (required)
- Profile Image (optional)

---

### 4.2 Public Website (PUB)

| ID | Requirement | Priority |
|----|-------------|----------|
| PUB-001 | System shall display a Home page with hero section, featured products, and category highlights | M |
| PUB-002 | System shall display an About Us page with company information | M |
| PUB-003 | System shall display a Products listing page accessible without login | M |
| PUB-004 | System shall display individual Product Detail pages | M |
| PUB-005 | System shall display a Contact Us page with contact form | M |
| PUB-006 | System shall display Login and Signup pages | M |
| PUB-007 | Home page shall include navigation to all major sections | M |
| PUB-008 | Website shall be fully responsive across mobile, tablet, and desktop | M |
| PUB-009 | Website shall display company contact information (phone, email, address) in footer | S |
| PUB-010 | Website shall include a site-wide header with logo, navigation, and cart icon | M |

---

### 4.3 Product Catalog (PROD)

| ID | Requirement | Priority |
|----|-------------|----------|
| PROD-001 | System shall display products grouped by category | M |
| PROD-002 | System shall allow text-based product search by name, description, and SKU | M |
| PROD-003 | System shall allow filtering products by category | M |
| PROD-004 | System shall allow filtering products by price range | S |
| PROD-005 | System shall allow sorting products by name, price (asc/desc), and date added | S |
| PROD-006 | System shall paginate product listings (default: 12 products per page) | M |
| PROD-007 | System shall display product detail including name, description, price, images, category, SKU, stock status | M |
| PROD-008 | System shall support multiple images per product (minimum 1, maximum 5) | S |
| PROD-009 | System shall display stock availability status (In Stock / Out of Stock) | M |
| PROD-010 | System shall show related products on product detail page | C |
| PROD-011 | Only active products shall be visible to non-admin users | M |

**Product Data Fields:**

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| name | String | Yes | Max 200 chars |
| description | String | Yes | Rich text or plain text |
| shortDescription | String | No | For listing cards |
| price | Number | Yes | In INR |
| category | ObjectId | Yes | Reference to Category |
| sku | String | Yes | Unique product code |
| images | Array[String] | Yes | Min 1 image URL/path |
| stock | Number | Yes | Available quantity |
| unit | String | Yes | e.g., kg, litre, pack |
| isActive | Boolean | Yes | Default: true |
| createdAt | Date | Auto | Timestamp |
| updatedAt | Date | Auto | Timestamp |

---

### 4.4 Shopping Cart (CART)

| ID | Requirement | Priority |
|----|-------------|----------|
| CART-001 | Authenticated customers shall add products to cart | M |
| CART-002 | Cart shall persist per user (server-side storage) | M |
| CART-003 | Users shall update item quantity in cart | M |
| CART-004 | Users shall remove items from cart | M |
| CART-005 | Cart shall display item subtotal, quantity, and line total | M |
| CART-006 | Cart shall display order total | M |
| CART-007 | Cart shall prevent adding out-of-stock products | M |
| CART-008 | Cart shall validate quantity against available stock | M |
| CART-009 | Cart icon in header shall show item count badge | S |
| CART-010 | Guest users attempting to add to cart shall be redirected to login | M |

---

### 4.5 Order Management (ORD)

| ID | Requirement | Priority |
|----|-------------|----------|
| ORD-001 | Authenticated customers shall place orders from cart | M |
| ORD-002 | Order shall capture shipping address at checkout | M |
| ORD-003 | Order shall capture optional order notes | S |
| ORD-004 | System shall generate unique order number upon placement | M |
| ORD-005 | System shall clear cart after successful order placement | M |
| ORD-006 | Customers shall view their order history | M |
| ORD-007 | Customers shall view individual order details | M |
| ORD-008 | Order statuses: Pending, Confirmed, Processing, Shipped, Delivered, Cancelled | M |
| ORD-009 | Admin shall view all orders with filtering by status, date, and user | M |
| ORD-010 | Admin shall update order status | M |
| ORD-011 | Distributors shall view and manage assigned orders | M |
| ORD-012 | Distributors shall update order status for assigned orders | M |
| ORD-013 | System shall send order confirmation display (in-app; email in future) | S |
| ORD-014 | Customers shall cancel orders only when status is Pending | S |

**Order Data Fields:**

| Field | Type | Required |
|-------|------|----------|
| orderNumber | String | Yes (auto-generated) |
| user | ObjectId | Yes |
| items | Array | Yes (product, quantity, price at order time) |
| shippingAddress | Object | Yes |
| totalAmount | Number | Yes |
| status | Enum | Yes |
| notes | String | No |
| assignedDistributor | ObjectId | No |
| createdAt | Date | Auto |
| updatedAt | Date | Auto |

---

### 4.6 Inquiry Management (INQ)

| ID | Requirement | Priority |
|----|-------------|----------|
| INQ-001 | Users shall submit product inquiries from product detail page | M |
| INQ-002 | Inquiry form shall capture name, email, phone, message, and product reference | M |
| INQ-003 | Authenticated users shall have name/email pre-filled | S |
| INQ-004 | Dealers shall submit bulk inquiries for multiple products | M |
| INQ-005 | Bulk inquiry shall allow quantity specification per product | M |
| INQ-006 | Admin shall view all inquiries with filtering by status and date | M |
| INQ-007 | Admin shall update inquiry status (New, In Progress, Resolved, Closed) | M |
| INQ-008 | Admin shall respond to inquiries (internal notes) | S |
| INQ-009 | Inquiry submission shall not require login (guest inquiries allowed) | M |
| INQ-010 | System shall validate all inquiry form fields | M |

**Inquiry Types:**
- **Single Product Inquiry** — One product, general question or quote request
- **Bulk Inquiry** — Multiple products with quantities (Dealer role)

---

### 4.7 Contact Management (CONT)

| ID | Requirement | Priority |
|----|-------------|----------|
| CONT-001 | Users shall submit contact messages via Contact Us page | M |
| CONT-002 | Contact form shall capture name, email, phone, subject, and message | M |
| CONT-003 | System shall validate all contact form fields | M |
| CONT-004 | Admin shall view all contact messages | M |
| CONT-005 | Admin shall mark contact messages as read/unread | S |
| CONT-006 | Admin shall update contact message status (New, Read, Replied, Archived) | M |
| CONT-007 | Contact submission shall not require login | M |

---

### 4.8 Dealer Module (DLR)

| ID | Requirement | Priority |
|----|-------------|----------|
| DLR-001 | System shall provide a dedicated Dealer Registration page | M |
| DLR-002 | Dealer registration shall capture business name, license number, GST (optional), address, and contact person details | M |
| DLR-003 | Dealer accounts shall require admin approval before dashboard access | M |
| DLR-004 | Approved dealers shall access Dealer Dashboard | M |
| DLR-005 | Dealer Dashboard shall display summary metrics (pending inquiries, recent activity) | S |
| DLR-006 | Dealers shall browse full product catalog | M |
| DLR-007 | Dealers shall submit bulk product inquiries | M |
| DLR-008 | Admin shall manage dealer accounts (approve, reject, suspend) | M |
| DLR-009 | Admin shall view list of all dealers with status filter | M |

**Dealer Registration Fields (additional to user profile):**
- Business/Company Name
- Business License Number
- GST Number (optional)
- Business Address
- Business Type
- Years in Business (optional)

---

### 4.9 Distributor Module (DST)

| ID | Requirement | Priority |
|----|-------------|----------|
| DST-001 | System shall provide a dedicated Distributor Registration page | M |
| DST-002 | Distributor registration shall capture company name, territory/region, license, and contact details | M |
| DST-003 | Distributor accounts shall require admin approval | M |
| DST-004 | Approved distributors shall access Distributor Dashboard | M |
| DST-005 | Distributor Dashboard shall display assigned orders and status summary | M |
| DST-006 | Distributors shall view full product catalog (read-only) | M |
| DST-007 | Distributors shall view order details for assigned orders | M |
| DST-008 | Distributors shall update order status (Processing → Shipped → Delivered) | M |
| DST-009 | Admin shall assign orders to distributors | M |
| DST-010 | Admin shall manage distributor accounts | M |

**Distributor Registration Fields (additional to user profile):**
- Company Name
- Distribution Territory/Region
- License Number
- Warehouse Address (optional)

---

### 4.10 Admin Module (ADM)

| ID | Requirement | Priority |
|----|-------------|----------|
| ADM-001 | Admin shall access Admin Dashboard with analytics overview | M |
| ADM-002 | Dashboard shall display total users, orders, products, inquiries, and revenue summary | M |
| ADM-003 | Dashboard shall display recent orders and inquiries | S |
| ADM-004 | Dashboard shall display order status breakdown chart | S |
| ADM-005 | Admin shall create, read, update, and delete products | M |
| ADM-006 | Admin shall upload product images during create/edit | M |
| ADM-007 | Admin shall create, read, update, and delete categories | M |
| ADM-008 | Admin shall view, edit, and deactivate user accounts | M |
| ADM-009 | Admin shall approve/reject dealer registrations | M |
| ADM-010 | Admin shall approve/reject distributor registrations | M |
| ADM-011 | Admin shall view and manage all orders | M |
| ADM-012 | Admin shall view and manage all inquiries | M |
| ADM-013 | Admin shall view and manage contact messages | M |
| ADM-014 | Admin shall assign orders to distributors | M |
| ADM-015 | All admin actions shall be restricted to users with Admin role | M |
| ADM-016 | Admin product listing shall support search, filter, and pagination | M |

**Dashboard Analytics Metrics:**
- Total registered users (by role)
- Total products (active/inactive)
- Total orders (by status)
- Total inquiries (by status)
- Total contact messages (unread count)
- Revenue summary (total order value)
- Recent activity feed

---

## 5. Non-Functional Requirements

### 5.1 Performance

| ID | Requirement |
|----|-------------|
| NFR-P01 | Product listing API shall respond within 500ms for up to 1000 products |
| NFR-P02 | Page initial load shall complete within 3 seconds on 4G connection |
| NFR-P03 | Search results shall return within 1 second |
| NFR-P04 | System shall support at least 100 concurrent users |

### 5.2 Scalability

| ID | Requirement |
|----|-------------|
| NFR-S01 | Database design shall support horizontal scaling via MongoDB replica sets |
| NFR-S02 | API shall be stateless to support load balancing |
| NFR-S03 | Static assets shall be served via CDN in production |

### 5.3 Availability & Reliability

| ID | Requirement |
|----|-------------|
| NFR-A01 | System shall target 99% uptime during business hours |
| NFR-A02 | Database connections shall use connection pooling |
| NFR-A03 | API shall return consistent error response format |

### 5.4 Usability

| ID | Requirement |
|----|-------------|
| NFR-U01 | UI shall follow consistent design language using Bootstrap components |
| NFR-U02 | Forms shall display inline validation errors |
| NFR-U03 | Success and error notifications shall be displayed via toast/alert components |
| NFR-U04 | Navigation shall be intuitive with no more than 3 clicks to any major feature |
| NFR-U05 | Application shall be usable on screens 320px wide and above |

### 5.5 Maintainability

| ID | Requirement |
|----|-------------|
| NFR-M01 | Backend shall follow MVC folder structure (models, views/controllers, routes, middleware) |
| NFR-M02 | Code shall use environment variables for configuration |
| NFR-M03 | API responses shall follow consistent JSON structure |

### 5.6 Compatibility

| ID | Requirement |
|----|-------------|
| NFR-C01 | Frontend shall work on Chrome, Firefox, Safari, and Edge (latest 2 versions) |
| NFR-C02 | Responsive breakpoints: mobile (<768px), tablet (768–992px), desktop (>992px) |

---

## 6. System Architecture

### 6.1 High-Level Architecture

```
vetmax-mern-app/
├── client/                    # React Frontend (Vite)
│   ├── src/
│   │   ├── components/        # Reusable UI components
│   │   ├── pages/             # Route-level page components
│   │   ├── context/           # Auth & Cart context providers
│   │   ├── services/          # Axios API service layer
│   │   ├── hooks/             # Custom React hooks
│   │   ├── utils/             # Helpers, validators
│   │   ├── routes/            # Route definitions & guards
│   │   └── assets/            # Static images, icons
│   └── public/
│
├── server/                    # Node.js Backend
│   ├── config/                # DB connection, env config
│   ├── controllers/           # Request handlers (MVC Controller)
│   ├── models/                # Mongoose schemas (MVC Model)
│   ├── routes/                # Express route definitions
│   ├── middleware/            # Auth, validation, error handling, upload
│   ├── utils/                 # Helpers, token generation
│   ├── uploads/               # Product image storage
│   └── data/                  # Seed scripts
│
└── docs/                      # Documentation (this SRS)
```

### 6.2 MVC Pattern Mapping

| Layer | Backend | Frontend Equivalent |
|-------|---------|---------------------|
| Model | Mongoose schemas (`models/`) | API service types, context state |
| View | JSON API responses | React components (`pages/`, `components/`) |
| Controller | Express controllers (`controllers/`) | Page-level logic, hooks |

### 6.3 Authentication Flow

```
1. User submits login credentials
2. Server validates credentials against User collection
3. Server generates JWT with { userId, role, email }
4. Client stores JWT in localStorage/sessionStorage
5. Client attaches JWT as Authorization: Bearer <token> on API requests
6. Auth middleware verifies JWT and attaches user to request
7. Role middleware checks required role for protected routes
```

### 6.4 Request Flow

```
Client → Axios Request → Express Route → Auth Middleware → Role Middleware
  → Validation Middleware → Controller → Model (MongoDB) → JSON Response → Client
```

---

## 7. Data Requirements

### 7.1 Entity Relationship Overview

```
User (1) ──────── (N) Order
User (1) ──────── (N) Inquiry
User (1) ──────── (1) Cart
User (1) ──────── (0..1) DealerProfile
User (1) ──────── (0..1) DistributorProfile

Category (1) ──── (N) Product
Product (N) ───── (N) CartItem (via Cart)
Product (N) ───── (N) OrderItem (via Order)
Product (1) ───── (N) Inquiry

Order (N) ─────── (0..1) Distributor (assigned)
```

### 7.2 Collections

| Collection | Description |
|------------|-----------|
| users | All user accounts with role and profile data |
| categories | Product categories |
| products | Product catalog |
| carts | User shopping carts |
| orders | Placed orders |
| inquiries | Product and bulk inquiries |
| contacts | Contact form submissions |
| dealerprofiles | Extended dealer business information |
| distributorprofiles | Extended distributor business information |

### 7.3 User Schema (Core)

```
User {
  name: String (required)
  email: String (required, unique)
  password: String (required, hashed)
  phone: String (required)
  address: {
    street: String
    city: String
    state: String
    pinCode: String
  }
  role: Enum ['customer', 'dealer', 'distributor', 'admin']
  profileImage: String (optional)
  isActive: Boolean (default: true)
  dealerStatus: Enum ['pending', 'approved', 'rejected'] (for dealers)
  distributorStatus: Enum ['pending', 'approved', 'rejected'] (for distributors)
  createdAt: Date
  updatedAt: Date
}
```

### 7.4 Category Schema

```
Category {
  name: String (required, unique)
  slug: String (required, unique)
  description: String (optional)
  image: String (optional)
  isActive: Boolean (default: true)
  createdAt: Date
  updatedAt: Date
}
```

### 7.5 Data Validation Rules

| Entity | Field | Validation |
|--------|-------|------------|
| User | email | Valid email format, unique |
| User | password | Min 8 chars, at least 1 letter and 1 number |
| User | phone | 10-digit Indian mobile number |
| Product | price | Positive number, max 2 decimal places |
| Product | stock | Non-negative integer |
| Order | items | At least 1 item required |
| Inquiry | message | Min 10 characters |

---

## 8. API Requirements

### 8.1 API Design Principles

- RESTful conventions with resource-based URLs
- JSON request/response bodies
- HTTP status codes: 200 (OK), 201 (Created), 400 (Bad Request), 401 (Unauthorized), 403 (Forbidden), 404 (Not Found), 500 (Server Error)
- Consistent response envelope:

```json
{
  "success": true,
  "message": "Operation successful",
  "data": { }
}
```

Error response:

```json
{
  "success": false,
  "message": "Error description",
  "errors": [ ]
}
```

### 8.2 API Endpoints

#### Authentication

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | /api/auth/register | Public | Register new customer |
| POST | /api/auth/login | Public | Login and receive JWT |
| GET | /api/auth/profile | Auth | Get current user profile |
| PUT | /api/auth/profile | Auth | Update profile |
| PUT | /api/auth/change-password | Auth | Change password |

#### Products

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | /api/products | Public | List products (search, filter, paginate) |
| GET | /api/products/:id | Public | Get product details |
| POST | /api/products | Admin | Create product |
| PUT | /api/products/:id | Admin | Update product |
| DELETE | /api/products/:id | Admin | Delete/deactivate product |

#### Categories

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | /api/categories | Public | List active categories |
| POST | /api/categories | Admin | Create category |
| PUT | /api/categories/:id | Admin | Update category |
| DELETE | /api/categories/:id | Admin | Delete category |

#### Cart

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | /api/cart | Customer | Get user cart |
| POST | /api/cart | Customer | Add item to cart |
| PUT | /api/cart/:itemId | Customer | Update item quantity |
| DELETE | /api/cart/:itemId | Customer | Remove item from cart |
| DELETE | /api/cart | Customer | Clear cart |

#### Orders

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | /api/orders | Customer | Place order from cart |
| GET | /api/orders/my-orders | Customer | Get own order history |
| GET | /api/orders/:id | Customer/Admin/Distributor | Get order details |
| GET | /api/orders | Admin | List all orders |
| PUT | /api/orders/:id/status | Admin/Distributor | Update order status |
| PUT | /api/orders/:id/assign | Admin | Assign order to distributor |

#### Inquiries

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | /api/inquiries | Public/Auth | Submit product inquiry |
| POST | /api/inquiries/bulk | Dealer | Submit bulk inquiry |
| GET | /api/inquiries | Admin | List all inquiries |
| PUT | /api/inquiries/:id/status | Admin | Update inquiry status |

#### Contact

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | /api/contact | Public | Submit contact message |
| GET | /api/contact | Admin | List contact messages |
| PUT | /api/contact/:id/status | Admin | Update message status |

#### Dealer

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | /api/dealers/register | Public | Dealer registration |
| GET | /api/dealers/dashboard | Dealer | Dealer dashboard data |
| GET | /api/dealers | Admin | List all dealers |
| PUT | /api/dealers/:id/status | Admin | Approve/reject dealer |

#### Distributor

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | /api/distributors/register | Public | Distributor registration |
| GET | /api/distributors/dashboard | Distributor | Distributor dashboard data |
| GET | /api/distributors/orders | Distributor | Assigned orders |
| GET | /api/distributors | Admin | List all distributors |
| PUT | /api/distributors/:id/status | Admin | Approve/reject distributor |

#### Admin

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | /api/admin/dashboard | Admin | Dashboard analytics |
| GET | /api/admin/users | Admin | List all users |
| PUT | /api/admin/users/:id | Admin | Update/deactivate user |

#### File Upload

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | /api/upload/product | Admin | Upload product image |

### 8.3 Query Parameters (Products)

| Parameter | Type | Description |
|-----------|------|-------------|
| page | Number | Page number (default: 1) |
| limit | Number | Items per page (default: 12) |
| search | String | Search term |
| category | String | Category ID or slug |
| minPrice | Number | Minimum price filter |
| maxPrice | Number | Maximum price filter |
| sort | String | Sort field (name, price, createdAt) |
| order | String | asc or desc |

---

## 9. User Interface Requirements

### 9.1 Page Inventory

| Page | Route | Access | Description |
|------|-------|--------|-------------|
| Home | `/` | Public | Landing page |
| About Us | `/about` | Public | Company information |
| Products | `/products` | Public | Product listing with search/filter |
| Product Details | `/products/:id` | Public | Single product view |
| Contact Us | `/contact` | Public | Contact form |
| Inquiry Form | `/inquiry/:productId` | Public/Auth | Product inquiry |
| Login | `/login` | Public | User login |
| Signup | `/signup` | Public | Customer registration |
| Profile | `/profile` | Auth | User profile management |
| Cart | `/cart` | Auth (Customer) | Shopping cart |
| Orders | `/orders` | Auth (Customer) | Order history |
| Order Details | `/orders/:id` | Auth | Single order view |
| Dealer Registration | `/dealer/register` | Public | Dealer signup |
| Distributor Registration | `/distributor/register` | Public | Distributor signup |
| Dealer Dashboard | `/dealer/dashboard` | Auth (Dealer) | Dealer portal |
| Distributor Dashboard | `/distributor/dashboard` | Auth (Distributor) | Distributor portal |
| Admin Dashboard | `/admin` | Auth (Admin) | Admin overview |
| Admin Products | `/admin/products` | Auth (Admin) | Product management |
| Admin Categories | `/admin/categories` | Auth (Admin) | Category management |
| Admin Users | `/admin/users` | Auth (Admin) | User management |
| Admin Dealers | `/admin/dealers` | Auth (Admin) | Dealer management |
| Admin Distributors | `/admin/distributors` | Auth (Admin) | Distributor management |
| Admin Orders | `/admin/orders` | Auth (Admin) | Order management |
| Admin Inquiries | `/admin/inquiries` | Auth (Admin) | Inquiry management |
| Admin Contact | `/admin/contact` | Auth (Admin) | Contact message management |

### 9.2 Layout Components

| Component | Usage |
|-----------|-------|
| Header/Navbar | Logo, navigation links, search bar, cart icon, user menu |
| Footer | Company info, quick links, contact details, social links |
| Sidebar | Admin and dashboard navigation |
| ProductCard | Product listing grid item |
| Pagination | List pagination controls |
| Modal | Confirmations, quick views |
| Toast/Alert | Success and error notifications |
| Loading Spinner | Async operation feedback |
| ProtectedRoute | Route guard wrapper |
| RoleBasedRoute | Role-specific route guard |

### 9.3 Responsive Design Breakpoints

| Breakpoint | Width | Layout |
|------------|-------|--------|
| Mobile | < 768px | Single column, hamburger menu |
| Tablet | 768px – 991px | Two-column product grid |
| Desktop | ≥ 992px | Full navigation, multi-column grid |

### 9.4 UI/UX Guidelines

- Primary color palette aligned with veterinary/agriculture theme (greens, earth tones)
- Bootstrap 5 components for forms, tables, cards, modals, and navigation
- Consistent button styles: primary (actions), secondary (cancel), danger (delete)
- Form labels above inputs; required fields marked with asterisk
- Empty states for cart, orders, and lists with call-to-action
- Breadcrumb navigation on admin and detail pages
- Confirmation dialogs for destructive actions (delete, cancel order)

---

## 10. Security Requirements

| ID | Requirement |
|----|-------------|
| SEC-001 | All passwords shall be hashed using bcrypt with salt rounds ≥ 10 |
| SEC-002 | JWT secret shall be stored in environment variables, never in source code |
| SEC-003 | All admin and authenticated API endpoints shall validate JWT |
| SEC-004 | Role-based middleware shall enforce access control on every protected route |
| SEC-005 | User input shall be sanitized to prevent NoSQL injection |
| SEC-006 | CORS shall be configured to allow only the frontend origin in production |
| SEC-007 | File uploads shall validate file type (JPEG, PNG, WebP) and size (max 5MB) |
| SEC-008 | Rate limiting shall be applied to auth endpoints (login, register) |
| SEC-009 | Sensitive data (passwords, tokens) shall never appear in API responses or logs |
| SEC-010 | HTTPS shall be enforced in production |
| SEC-011 | Environment variables shall be used for all secrets (.env file, not committed) |
| SEC-012 | Admin routes shall be inaccessible to non-admin roles at both frontend and backend |

---

## 11. Future Enhancements

The following features are explicitly out of scope for the initial release but documented for future planning:

| ID | Feature | Description | Priority |
|----|---------|-------------|----------|
| FUT-001 | Online Payment Gateway | Integrate Razorpay/Stripe for online order payment | High |
| FUT-002 | Export Inquiry Management | Export and international trade inquiry workflow | Medium |
| FUT-003 | Multi-language Support | Hindi, English, and regional language i18n | Medium |
| FUT-004 | Mobile Application | React Native or Flutter mobile app | High |
| FUT-005 | Email Notifications | Order confirmation, status updates, inquiry responses | High |
| FUT-006 | SMS Notifications | OTP verification, order status SMS | Medium |
| FUT-007 | Product Reviews & Ratings | Customer reviews on product detail pages | Low |
| FUT-008 | Inventory Alerts | Low stock notifications for admin | Medium |
| FUT-009 | PDF Invoice Generation | Downloadable invoices for orders | Medium |
| FUT-010 | Advanced Analytics | Sales reports, product performance, user analytics | Medium |
| FUT-011 | Wishlist | Save products for later | Low |
| FUT-012 | Discount & Coupon System | Promotional pricing and coupon codes | Medium |

---

## 12. Assumptions & Constraints

### 12.1 Assumptions

1. Users have access to a modern web browser and stable internet connection
2. Product pricing is displayed in Indian Rupees (INR)
3. Initial deployment targets a single-region MongoDB instance
4. Admin seed account will be created during initial setup
5. Product images will be uploaded to local server storage initially (cloud storage in future)
6. Orders are placed without immediate payment; payment collected offline or on delivery
7. Dealer and distributor registrations require manual admin approval
8. Single admin role is sufficient for initial release (no sub-admin roles)

### 12.2 Constraints

1. Technology stack is fixed: React, Express, MongoDB, JWT, Bootstrap
2. No native mobile app in initial release (responsive web only)
3. No real-time features (WebSockets) in initial release
4. No third-party ERP or inventory system integration in initial release
5. English-only UI in initial release

### 12.3 Dependencies

| Dependency | Purpose |
|------------|---------|
| MongoDB | Primary database |
| Node.js / Express | Backend runtime and framework |
| React / Vite | Frontend framework and build tool |
| Mongoose | MongoDB ODM |
| bcryptjs | Password hashing |
| jsonwebtoken | JWT authentication |
| multer | File upload handling |
| cors | Cross-origin resource sharing |
| dotenv | Environment configuration |
| axios | HTTP client (frontend) |
| react-router-dom | Client-side routing |
| bootstrap | UI framework |

---

## 13. Glossary

| Term | Definition |
|------|------------|
| Bulk Inquiry | A single inquiry submission covering multiple products with specified quantities, primarily used by dealers |
| Cart | Temporary storage of products a customer intends to purchase |
| Category | Classification group for products (e.g., Poultry Feed, Veterinary Medicines) |
| Customer | A registered user who browses products, places orders, and sends inquiries |
| Dealer | A registered business entity (feed dealer) with bulk inquiry capabilities |
| Distributor | A registered partner responsible for order fulfillment in a territory |
| Inquiry | A request for information or quote about one or more products |
| JWT | JSON Web Token used for stateless authentication |
| Order | A confirmed purchase request containing one or more products |
| SKU | Stock Keeping Unit — unique product identifier code |
| RBAC | Role-Based Access Control — authorization based on user role |

---

## 14. Appendix — Requirement Traceability Matrix

| Business Requirement | SRS Section | Module IDs |
|---------------------|-------------|------------|
| User Registration & Login | 4.1 | AUTH-001 to AUTH-014 |
| Profile Management | 4.1 | AUTH-008, AUTH-009 |
| Browse Products | 4.3, 4.2 | PROD-001 to PROD-011, PUB-003 |
| Product Search & Filters | 4.3 | PROD-002 to PROD-006 |
| Product Details | 4.3 | PROD-007 to PROD-011 |
| Add to Cart | 4.4 | CART-001 to CART-010 |
| Place Orders | 4.5 | ORD-001 to ORD-005 |
| View Order History | 4.5 | ORD-006, ORD-007 |
| Send Product Inquiry | 4.6 | INQ-001 to INQ-003 |
| Contact Company | 4.7 | CONT-001 to CONT-007 |
| Dealer Registration | 4.8 | DLR-001 to DLR-003 |
| Dealer Dashboard | 4.8 | DLR-004, DLR-005 |
| Bulk Inquiry | 4.8 | DLR-007, INQ-004, INQ-005 |
| Distributor Registration | 4.9 | DST-001 to DST-003 |
| Distributor Dashboard | 4.9 | DST-004, DST-005 |
| Manage Orders (Distributor) | 4.9 | DST-007, DST-008 |
| Dashboard Analytics | 4.10 | ADM-001 to ADM-004 |
| Manage Products | 4.10 | ADM-005, ADM-006 |
| Manage Categories | 4.10 | ADM-007 |
| Manage Users | 4.10 | ADM-008 |
| Manage Dealers | 4.10 | ADM-009 |
| Manage Distributors | 4.10 | ADM-010 |
| Manage Orders | 4.10 | ADM-011, ADM-014 |
| Manage Inquiries | 4.10 | ADM-012 |
| Manage Contact Messages | 4.10 | ADM-013 |
| Responsive Design | 5.4, 9.3 | NFR-U05, NFR-C02 |
| Search and Filtering | 4.3 | PROD-002 to PROD-005 |
| Pagination | 4.3 | PROD-006 |
| Image Upload | 4.10, 10 | ADM-006, SEC-007 |
| Form Validation | 4.1, 5.4 | AUTH-002, NFR-U02 |
| Error Handling | 5.3, 8.1 | NFR-A03 |
| Protected Routes | 4.1, 10 | AUTH-010, AUTH-011, SEC-004 |
| Role Based Authorization | 3, 10 | AUTH-011, SEC-004, SEC-012 |

---

*End of Document*
