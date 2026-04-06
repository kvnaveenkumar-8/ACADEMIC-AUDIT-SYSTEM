# AAMS Server — Academic Audit Management System API

## Tech Stack
- **Node.js** + **Express.js**
- **MongoDB** + **Mongoose**
- **JWT** Authentication
- **Multer** for file uploads
- **express-validator** for input validation

---

## Setup

```bash
cd aams-server
npm install
cp .env.example .env    # fill in your values
npm run seed            # seed sample data (optional)
npm run dev             # start with nodemon
```

---

## Folder Structure

```
aams-server/
├── src/
│   ├── index.js                    # App entry point
│   ├── config/
│   │   ├── db.js                   # MongoDB connection
│   │   ├── jwt.js                  # Token helpers
│   │   └── multer.js               # File upload config
│   ├── models/
│   │   ├── User.model.js
│   │   ├── AuditCycle.model.js
│   │   ├── Course.model.js
│   │   ├── Submission.model.js
│   │   └── Review.model.js
│   ├── controllers/
│   │   ├── auth.controller.js
│   │   ├── user.controller.js
│   │   ├── auditCycle.controller.js
│   │   ├── submission.controller.js
│   │   ├── review.controller.js
│   │   ├── course.controller.js
│   │   └── report.controller.js
│   ├── middleware/
│   │   ├── auth.middleware.js       # protect + authorize
│   │   ├── errorHandler.js
│   │   └── validate.middleware.js
│   ├── routes/
│   │   ├── auth.routes.js
│   │   ├── user.routes.js
│   │   ├── auditCycle.routes.js
│   │   ├── submission.routes.js
│   │   ├── review.routes.js
│   │   ├── course.routes.js
│   │   └── report.routes.js
│   └── utils/
│       ├── seeder.js               # DB seed script
│       └── response.js             # Response helpers
├── uploads/                        # Uploaded documents (gitignored)
├── .env
├── .env.example
└── package.json
```

---

## API Endpoints

### Auth
| Method | Endpoint | Access |
|--------|----------|--------|
| POST | `/api/auth/login` | Public |
| GET | `/api/auth/me` | Private |
| PUT | `/api/auth/change-password` | Private |

### Users
| Method | Endpoint | Access |
|--------|----------|--------|
| GET | `/api/users` | Admin |
| POST | `/api/users` | Admin |
| PUT | `/api/users/:id` | Admin |
| DELETE | `/api/users/:id` | Admin |
| PATCH | `/api/users/:id/toggle-status` | Admin |
| PUT | `/api/users/profile` | Faculty/Reviewer |

### Audit Cycles
| Method | Endpoint | Access |
|--------|----------|--------|
| GET | `/api/audit-cycles` | All |
| POST | `/api/audit-cycles` | Admin |
| PUT | `/api/audit-cycles/:id` | Admin |
| PATCH | `/api/audit-cycles/:id/status` | Admin |
| DELETE | `/api/audit-cycles/:id` | Admin |

### Submissions
| Method | Endpoint | Access |
|--------|----------|--------|
| GET | `/api/submissions` | Role-filtered |
| POST | `/api/submissions` | Faculty |
| PUT | `/api/submissions/:id` | Faculty |
| PATCH | `/api/submissions/:id/assign` | Admin |
| DELETE | `/api/submissions/:id` | Faculty/Admin |

### Reviews
| Method | Endpoint | Access |
|--------|----------|--------|
| GET | `/api/reviews` | Admin |
| GET | `/api/reviews/my` | Reviewer |
| POST | `/api/reviews` | Reviewer |
| PUT | `/api/reviews/:id` | Reviewer |

### Courses
| Method | Endpoint | Access |
|--------|----------|--------|
| GET | `/api/courses` | All (filtered by role) |
| POST | `/api/courses` | Admin |
| PUT | `/api/courses/:id` | Admin |
| DELETE | `/api/courses/:id` | Admin |

### Reports
| Method | Endpoint | Access |
|--------|----------|--------|
| GET | `/api/reports/admin-dashboard` | Admin |
| GET | `/api/reports/faculty-dashboard` | Faculty |
| GET | `/api/reports/reviewer-dashboard` | Reviewer |
| GET | `/api/reports/compliance/:cycleId` | Admin |

---

## Default Seed Credentials
| Role | Email | Password |
|------|-------|----------|
| Admin | admin@aams.edu | password123 |
| Faculty | alice@aams.edu | password123 |
| Reviewer | reviewer@aams.edu | password123 |
