# Scholar LMS

A full-stack Learning Management System built with **Django REST Framework** and **React + Vite**.

![Scholar LMS](https://img.shields.io/badge/Django-6.0-green) ![React](https://img.shields.io/badge/React-19-blue) ![Plate.js](https://img.shields.io/badge/Plate.js-48-orange)

---

## Features

### Instructor
- Create and manage courses (title, description, published/draft status)
- Create chapters within a course using **Plate.js** rich-text editor
- Format chapter content with headings (H1/H2/H3), bold, italic, underline, strikethrough, inline code, bulleted lists, numbered lists, and blockquotes
- Toggle chapter visibility between **Public** and **Private** per chapter
- View enrolled student count per course

### Student
- Browse all published courses
- Enroll in any course with one click
- Access chapters marked as **Public** only
- Table-of-contents sidebar while reading, with previous/next chapter navigation
- Private chapters are visible in the list but locked (cannot be accessed)

---

## Tech Stack

| Layer | Technology |
|---|---|
| Backend | Django 6, Django REST Framework 3.17 |
| Authentication | JWT via `djangorestframework-simplejwt` |
| Database | SQLite (dev) — swap to PostgreSQL for production |
| Frontend | React 19, Vite 8 |
| Rich Text Editor | Plate.js v48 (Slate-based) |
| State Management | Zustand |
| Server State | TanStack Query (React Query) |
| Styling | Tailwind CSS v3 |
| HTTP Client | Axios with automatic JWT refresh interceptor |

---

## Project Structure

```
lms-project/
├── backend/
│   ├── accounts/          # Custom User model, auth views, JWT endpoints
│   ├── courses/           # Course, Chapter, Enrollment models + views
│   ├── config/            # Django settings, root URL conf
│   ├── requirements.txt
│   ├── seed.py            # Creates demo users and sample data
│   └── manage.py
└── frontend/
    ├── src/
    │   ├── api/           # Axios client + API function wrappers
    │   ├── components/
    │   │   ├── editor/    # PlateEditor component (Plate.js)
    │   │   └── layout/    # Sidebar navigation layout
    │   ├── pages/         # All route-level page components
    │   ├── stores/        # Zustand auth store
    │   └── main.jsx
    └── package.json
```

---

## Setup & Running

### Prerequisites
- Python 3.10+
- Node.js 18+

### Backend

```bash
cd backend

# Install dependencies
pip install -r requirements.txt

# Apply migrations
python manage.py migrate

# (Optional) Load demo seed data
python seed.py

# Start development server
python manage.py runserver
# Runs at http://localhost:8000
```

### Frontend

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
# Runs at http://localhost:5173
```

Open **http://localhost:5173** in your browser.

---

## Demo Credentials

| Role | Username | Password |
|---|---|---|
| Instructor | `instructor1` | `password123` |
| Student | `student1` | `password123` |
| Student | `student2` | `password123` |

The seed data creates 3 sample courses with chapters — some public, some private — and pre-enrolls the students in a couple of courses so you can see the full experience immediately.

---

## API Endpoints

### Auth (`/api/auth/`)

| Method | URL | Description |
|---|---|---|
| POST | `/register/` | Register new user (returns JWT pair) |
| POST | `/login/` | Login (returns JWT pair + user data) |
| POST | `/logout/` | Blacklist refresh token |
| GET/PATCH | `/me/` | Get or update current user profile |
| POST | `/token/refresh/` | Refresh access token |

### Courses (`/api/courses/`)

| Method | URL | Auth | Description |
|---|---|---|---|
| GET | `/` | Instructor | List instructor's own courses |
| POST | `/` | Instructor | Create a course |
| GET | `/all/` | Any | List all published courses (student browse) |
| GET | `/my/` | Any | List my courses (created or enrolled) |
| GET | `/<id>/` | Any | Get course detail with chapters |
| PATCH | `/<id>/` | Instructor (owner) | Update course |
| DELETE | `/<id>/` | Instructor (owner) | Delete course |
| POST | `/<id>/enroll/` | Student | Enroll in a course |
| DELETE | `/<id>/unenroll/` | Student | Unenroll from a course |
| GET | `/<id>/students/` | Instructor (owner) | List enrolled students |

### Chapters (`/api/courses/<course_id>/chapters/`)

| Method | URL | Auth | Description |
|---|---|---|---|
| GET | `/` | Enrolled student / Instructor | List chapters |
| POST | `/` | Instructor (owner) | Create chapter |
| GET | `/<id>/` | Enrolled student (public only) / Instructor | Get chapter with Plate.js JSON content |
| PATCH | `/<id>/` | Instructor (owner) | Update chapter title, content, visibility |
| DELETE | `/<id>/` | Instructor (owner) | Delete chapter |

---

## Architecture Decisions

### Plate.js content storage
Chapter content is stored as `JSONField` in the database. Plate.js (built on Slate.js) produces a normalized JSON document tree — this is the source of truth. No HTML is stored; the frontend renders it back through Plate in read-only mode, which means formatting is always consistent and the content is fully portable.

### Permission model
Three custom DRF permission classes handle role enforcement:
- `IsInstructor` — write-only access to instructor-role users
- `IsCourseInstructor` — object-level check that the requesting instructor owns the specific course/chapter
- Chapter queryset filtering — students get back only `visibility=public` chapters of courses they're enrolled in, enforced at the queryset level (not just serializer level), so private chapter content never touches the wire

### JWT with silent refresh
The Axios interceptor catches any 401 response, silently posts the refresh token to get a new access token, then retries the original request. The user never sees an interruption. On a 401 during the refresh itself, the session is cleared and the user is redirected to login.

### Zustand for auth state
Auth state (user object + authenticated flag) lives in a Zustand store. On app load, `initialize()` hits `/api/auth/me/` with the stored token to rehydrate the session without asking the user to log in again.

---

## Production Checklist

- Replace `SECRET_KEY` with a proper secret from an environment variable
- Set `DEBUG = False`
- Replace SQLite with PostgreSQL
- Set `ALLOWED_HOSTS` to your actual domain
- Restrict `CORS_ALLOW_ALL_ORIGINS` to your frontend origin
- Run `python manage.py collectstatic` and serve static files via nginx/CDN
- Use gunicorn + nginx for serving Django
- Add `TOKEN_BLACKLIST` to `INSTALLED_APPS` if you want logout to truly invalidate tokens
