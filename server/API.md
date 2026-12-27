# Portfolio API Documentation

Base URL: `/api` (local default: `http://localhost:5000/api`)

All responses use JSON with `{ "success": boolean, ... }`.

---

## Health

| Method | Endpoint | Auth | Description |
| ------ | -------- | ---- | ----------- |
| `GET` | `/api/health` | Public | Server and MongoDB connection status |

---

## Public Endpoints (Strictly Read-Only, Published Content Only)

Non-`GET` requests on these paths return `405 Method Not Allowed`.
Unpublished drafts (`isPublished: false`) are never returned.

| Method | Endpoint | Description |
| ------ | -------- | ----------- |
| `GET` | `/api/portfolio` | Aggregated published portfolio snapshot (`profile`, `skills`, `projects`, `certifications`, `experience`, `education`, `resume`) |
| `GET` | `/api/profile` | Published profile document |
| `GET` | `/api/skills` | Published skills (`?category=` optional filter) |
| `GET` | `/api/projects` | Published projects (`?status=Completed\|Deployed` optional filter) |
| `GET` | `/api/projects/:slug` | Single published project by slug (`404` if draft or missing) |
| `GET` | `/api/certifications` | Published certifications |
| `GET` | `/api/experience` | Published experience entries |
| `GET` | `/api/education` | Published education entries |
| `GET` | `/api/resume` | Latest active published resume |

---

## Authentication Endpoints

No public registration endpoint exists. The single admin account is created via `npm run seed:admin`.

| Method | Endpoint | Auth | Description |
| ------ | -------- | ---- | ----------- |
| `POST` | `/api/auth/login` | Public (rate-limited) | Authenticates single admin, sets HttpOnly JWT cookie, returns `token` + `admin` |
| `POST` | `/api/auth/logout` | Public | Clears admin session cookie |
| `GET` | `/api/auth/me` | Admin JWT | Returns current authenticated admin info |
| `PATCH` | `/api/auth/account` | Admin JWT | Updates admin display name |
| `PATCH` | `/api/auth/password` | Admin JWT | Changes password, increments `tokenVersion` (revokes old tokens) |

Auth accepts either:
- HttpOnly cookie (`portfolio_admin_session`, set automatically on login)
- Header `Authorization: Bearer <token>`

---

## Protected Admin Endpoints (Requires Admin JWT)

### Overview & Draft Preview
| Method | Endpoint | Description |
| ------ | -------- | ----------- |
| `GET` | `/api/admin/overview` | Counts (projects, skills, certs, experience, education, drafts), profile/resume state, recent projects |
| `GET` | `/api/admin/preview` | Full portfolio including **unpublished drafts** for admin preview |

### Profile
| Method | Endpoint | Description |
| ------ | -------- | ----------- |
| `GET` | `/api/admin/profile` | Get profile (draft or published) |
| `PUT` | `/api/admin/profile` | Create or update singleton profile |

### Skills
| Method | Endpoint | Description |
| ------ | -------- | ----------- |
| `GET` | `/api/admin/skills` | List all skills (including drafts) |
| `POST` | `/api/admin/skills` | Create skill |
| `PUT`/`PATCH` | `/api/admin/skills/:id` | Update skill |
| `DELETE` | `/api/admin/skills/:id` | Delete skill |

### Projects
| Method | Endpoint | Description |
| ------ | -------- | ----------- |
| `GET` | `/api/admin/projects` | List all projects (including drafts) |
| `GET` | `/api/admin/projects/:id` | Get single project by ID (including drafts) |
| `POST` | `/api/admin/projects` | Create project (auto-generates unique slug) |
| `PUT`/`PATCH` | `/api/admin/projects/:id` | Update project (cleans up removed Cloudinary screenshots) |
| `DELETE` | `/api/admin/projects/:id` | Delete project and its Cloudinary screenshots |

### Certifications
| Method | Endpoint | Description |
| ------ | -------- | ----------- |
| `GET` | `/api/admin/certifications` | List all certifications |
| `POST` | `/api/admin/certifications` | Create certification |
| `PUT`/`PATCH` | `/api/admin/certifications/:id` | Update certification |
| `DELETE` | `/api/admin/certifications/:id` | Delete certification and its Cloudinary image |

### Experience
| Method | Endpoint | Description |
| ------ | -------- | ----------- |
| `GET` | `/api/admin/experience` | List all experience entries |
| `POST` | `/api/admin/experience` | Create experience entry |
| `PUT`/`PATCH` | `/api/admin/experience/:id` | Update experience entry |
| `DELETE` | `/api/admin/experience/:id` | Delete experience entry |

### Education
| Method | Endpoint | Description |
| ------ | -------- | ----------- |
| `GET` | `/api/admin/education` | List all education entries |
| `POST` | `/api/admin/education` | Create education entry |
| `PUT`/`PATCH` | `/api/admin/education/:id` | Update education entry |
| `DELETE` | `/api/admin/education/:id` | Delete education entry |

### Resume
| Method | Endpoint | Description |
| ------ | -------- | ----------- |
| `GET` | `/api/admin/resume` | List all uploaded resume versions |
| `POST` | `/api/admin/resume` | Save new resume (automatically deactivates previous active resume if `isActive: true`) |
| `PUT`/`PATCH` | `/api/admin/resume/:id` | Update resume / switch active version |
| `DELETE` | `/api/admin/resume/:id` | Delete resume record and Cloudinary asset |

### Media Uploads (Cloudinary)
| Method | Endpoint | Description |
| ------ | -------- | ----------- |
| `POST` | `/api/admin/upload/image` | Multipart upload (`file`, optional `folder`: `profile\|projects\|certifications\|general`), max 5 MB JPG/PNG/WebP/AVIF |
| `POST` | `/api/admin/upload/resume` | Multipart upload (`file`), max 10 MB PDF/DOC/DOCX |
| `DELETE` | `/api/admin/upload` | Delete Cloudinary asset (`{ publicId, resourceType }`) restricted to configured folder prefix |
