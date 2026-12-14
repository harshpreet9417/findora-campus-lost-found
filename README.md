# Findora — Smart Campus Lost & Found System (Full-Stack Application)

> **Academic Project — BEE-II (24CSE0315)**  
> **Chitkara University, Punjab** | Batch: 2024 (July – Dec 2026)  
> **Supervisor:** Dr. Himanshu Gupta (Assistant Professor, CSE)

---

## 👥 Project Team
| S.No. | Name | Roll Number | Primary Responsibility |
|:---:|:---|:---:|:---|
| 1 | **Harekam Kaur** | 2410990324 | Team coordination & integration |
| 2 | **Harshpreet Kaur** | 2410990339 | Frontend & UI |
| 3 | **Rushil Latawa** | 2410990622 | Backend & authentication |
| 4 | **Sukhbir Singh** | 2410990636 | Database, testing & documentation |

---

## 🚀 Technology Stack
- **Frontend:** React 19, Vite, Tailwind CSS v4, React Router v7, Lucide Icons, Axios
- **Backend:** Node.js (v22+), Express.js
- **Database:** MongoDB with Mongoose ODM
- **Authentication:** JWT (JSON Web Tokens) with `bcryptjs` password hashing
- **File Upload:** Multer (with image MIME security checks)

---

## 📦 Project Directory Structure
```text
bee_project_5sem/
├── client/                       # React Frontend (Vite + Tailwind CSS)
│   ├── src/
│   │   ├── components/           # Navbar, Footer, ItemCard, ClaimModal, ProtectedRoute
│   │   ├── pages/                # Home, Browse, ItemDetails, ReportItem, MyActivity, Moderator, Admin, Login, Register
│   │   ├── context/              # AuthContext (global state & JWT)
│   │   ├── services/             # api.js (Axios API client)
│   │   ├── App.jsx               # Application routes
│   │   └── main.jsx
│   └── package.json
├── src/                          # Node.js / Express Backend
│   ├── config/db.js              # MongoDB connection
│   ├── controllers/              # Auth, Items, Claims, Moderation, Admin
│   ├── models/                   # User, Item, Claim, AuditLog schemas
│   ├── routes/                   # REST API routes
│   ├── middleware/               # Auth, Upload, Error handler
│   ├── utils/seeder.js           # Fictional campus demo dataset (Section 8.1)
│   └── server.js                 # Express server entry point
├── uploads/                      # Uploaded item & proof images
└── package.json
```
│   │   ├── authRoutes.js         # /api/auth
│   │   ├── itemRoutes.js         # /api/items
│   │   ├── claimRoutes.js        # /api/claims
│   │   ├── modRoutes.js          # /api/moderation
│   │   └── adminRoutes.js        # /api/admin
│   ├── utils/
│   │   └── seeder.js             # Fictional demonstration dataset (Section 8.1)
│   └── server.js                 # Express application entrypoint
├── uploads/                      # Uploaded item & proof images
├── .env.example                  # Template configuration
├── .gitignore
├── package.json
└── README.md
```

---

## ⚙️ Getting Started

### 1. Installation
Install the project dependencies:
```bash
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env` or edit `.env` directly:
```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/findora
JWT_SECRET=findora_chitkara_university_secret_key_2026
JWT_EXPIRE=7d
```
*(If you are using MongoDB Atlas, simply replace `MONGO_URI` with your connection string).*

### 3. Seed Demonstration Data (Fictional Campus Records)
To populate the database with demonstration students, moderators, campus locations, lost/found items, and sample claims:
```bash
npm run seed
```
**Demo Logins (Password for all accounts: `DemoPass@123`):**
- 👑 **Admin:** `admin@chitkara.edu.in`
- 🛡️ **Moderator:** `moderator@chitkara.edu.in`
- 🎓 **Student 1:** `harekam2410990324@chitkara.edu.in`
- 🎓 **Student 2:** `harshpreet2410990339@chitkara.edu.in`
- 🎓 **Student 3:** `rushil2410990622@chitkara.edu.in`
- 🎓 **Student 4:** `sukhbir2410990636@chitkara.edu.in`

### 4. Run the Server
- **Development mode (with live reload via nodemon):**
  ```bash
  npm run dev
  ```
- **Production mode:**
  ```bash
  npm start
  ```
The API will be live at `http://localhost:5000`.

---

## 📚 REST API Reference

### 1. Authentication (`/api/auth`)
| Method | Endpoint | Access | Description |
|:---|:---|:---|:---|
| `POST` | `/api/auth/register` | Public | Register new student account |
| `POST` | `/api/auth/login` | Public | Login with email & password, returns JWT |
| `GET` | `/api/auth/me` | Bearer Token | Get current user's profile |
| `PUT` | `/api/auth/me` | Bearer Token | Update personal contact info |

### 2. Lost & Found Items (`/api/items`)
| Method | Endpoint | Access | Description |
|:---|:---|:---|:---|
| `GET` | `/api/items` | Public | Browse items with query filters (`keyword`, `category`, `location`, `type`, `status`, `page`, `limit`) |
| `GET` | `/api/items/:id` | Public | View detailed item report |
| `GET` | `/api/items/:id/smart-matches` | Public | Section 6.4 Smart matching suggestions (ranks opposing lost/found items) |
| `POST` | `/api/items` | Bearer Token | Submit report with images (`multipart/form-data`) |
| `PUT` | `/api/items/:id` | Reporter / Admin | Edit existing report |
| `DELETE` | `/api/items/:id` | Reporter / Admin | Delete report |
| `GET` | `/api/items/me/reports` | Bearer Token | View user's submitted reports |

### 3. Claims (`/api/claims`)
*Note: In compliance with Section 1.8 of the synopsis, claim proof is strictly confidential and isolated from public item listings.*
| Method | Endpoint | Access | Description |
|:---|:---|:---|:---|
| `POST` | `/api/claims` | Bearer Token | Submit ownership claim with private proof |
| `GET` | `/api/claims/my-claims` | Bearer Token | View logged-in student's submitted claims |
| `GET` | `/api/claims/:id` | Claimant / Mod | View specific claim with private proof |
| `GET` | `/api/claims/item/:itemId` | Item Owner / Mod | View claims submitted for a specific item |

### 4. Moderation (`/api/moderation`)
*Requires `moderator` or `admin` role.*
| Method | Endpoint | Access | Description |
|:---|:---|:---|:---|
| `GET` | `/api/moderation/claims` | Moderator | Review all claims (filter by `status=pending`) |
| `PATCH` | `/api/moderation/claims/:id` | Moderator | Approve or Reject claim with review notes |
| `PATCH` | `/api/moderation/items/:id/resolve` | Moderator | Mark item as resolved after handover |
| `GET` | `/api/moderation/stats` | Moderator | Dashboard statistics |

### 5. Administration (`/api/admin`)
*Requires `admin` role.*
| Method | Endpoint | Access | Description |
|:---|:---|:---|:---|
| `GET` | `/api/admin/users` | Admin | Search and list users |
| `PATCH` | `/api/admin/users/:id/role` | Admin | Change user role (`student`, `moderator`, `admin`) |
| `GET` | `/api/admin/audit-logs` | Admin | View traceable audit log entries |
| `GET` | `/api/admin/metrics` | Admin | Platform-wide aggregation metrics |

---

## 🔒 Security & RBAC Matrix
| Feature | Student | Moderator | Admin |
|:---|:---:|:---:|:---:|
| Search & Browse Listings | ✅ | ✅ | ✅ |
| Post Lost / Found Report | ✅ | ✅ | ✅ |
| Submit Private Claim | ✅ | ❌ | ❌ |
| View Private Claim Proof | Own claims only | All claims | All claims |
| Approve / Reject Claims | ❌ | ✅ | ✅ |
| Mark Item as Resolved | ❌ | ✅ | ✅ |
| Manage User Roles | ❌ | ❌ | ✅ |
| View System Audit Logs | ❌ | ❌ | ✅ |
