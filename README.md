# GRAM PANCHAYAT SEVA
### Smart Village Problem Reporting & Resolution System
> **"Your Village, Your Voice"**

A full-stack, production-quality civic grievance reporting and resolution portal built for Gram Panchayats using **React + TypeScript + Tailwind CSS + Framer Motion**, **Java 21 + Spring Boot + Spring Security (JWT) + Spring Data JPA**, and **MySQL**.

---

## 1. Project Structure

```text
gram-panchayat-seva/
├── database/
│   └── schema.sql                 # MySQL 8.0 schema (9 relational tables with FKs & indexes)
├── backend/
│   ├── build.gradle               # Gradle build configuration (Java 21, Spring Boot 3.4.3)
│   ├── pom.xml                    # Maven build configuration (alternative)
│   └── src/main/
│       ├── java/com/grampanchayat/seva/
│       │   ├── config/            # GlobalExceptionHandler, DataInitializer (sample seed)
│       │   ├── controller/        # REST controllers (Auth, Public, Citizen, Admin, Staff, Files, Notifications)
│       │   ├── dto/               # Request/Response DTOs with Jakarta validation
│       │   ├── entity/            # 9 JPA entities + ComplaintStatus/Category converters
│       │   ├── repository/        # Spring Data JPA repositories & Specifications
│       │   ├── security/          # JWT filter, JwtService, CustomUserDetailsService, SecurityConfig
│       │   └── service/           # Auth, Complaint, Staff, FileStorage, Notification services
│       └── resources/
│           └── application.properties
└── frontend/
    ├── package.json
    ├── tailwind.config.js
    └── src/
        ├── assets/images/         # Village civic issue photography
        ├── components/            # Logo, StatusBadge, MapView (Leaflet/OSM), BeforeAfterComparison, CameraCaptureModal, NotificationBell
        ├── context/               # AuthContext (JWT session & role state)
        ├── hooks/                 # useGeolocation (browser GPS capture)
        ├── layouts/               # DashboardLayout (responsive sidebar & header)
        ├── pages/                 # LandingPage, TrackComplaintPage, LoginPage, RegisterPage, Citizen/Admin/Staff dashboards
        ├── services/              # Axios API client & jsPDF report generator
        └── types/                 # TypeScript domain models
```

---

## 2. Database Setup (MySQL 8.0)

1. Ensure MySQL 8.0 is running on `localhost:3306`.
2. Execute the schema script (or let Spring Boot auto-create `gram_panchayat_seva` on startup):

```bash
mysql -u root -p < database/schema.sql
```

3. Update credentials if needed in `backend/src/main/resources/application.properties` or via environment variables:
   - `DB_HOST` (default: `localhost`)
   - `DB_PORT` (default: `3306`)
   - `DB_NAME` (default: `gram_panchayat_seva`)
   - `DB_USERNAME` (default: `root`)
   - `DB_PASSWORD` (default: `root`)

---

## 3. Running the Backend (Spring Boot)

Requires **Java 21** and either **Gradle 8+** or **Maven 3.9+**.

Using Gradle:
```bash
cd backend
gradle bootRun
```

Using Maven:
```bash
cd backend
mvn spring-boot:run
```

The backend API starts at `http://localhost:8080`.

On first startup (when `users` table is empty), `DataInitializer` seeds sample accounts and 5 sample complaints across all workflow statuses.

---

## 4. Running the Frontend (React + Vite)

Requires **Node.js 18+**.

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

For production build:
```bash
npm run build
```

---

## 5. Sample Credentials (Initial Testing)

| Role | Email | Password | Portal Route |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin@gramseva.gov.in` | `Admin@123` | `/admin/login` |
| **Staff (Roads)** | `ramesh.staff@gramseva.gov.in` | `Staff@123` | `/staff/login` |
| **Staff (Water/Sanitation)** | `sita.staff@gramseva.gov.in` | `Staff@123` | `/staff/login` |
| **Citizen** | `citizen@gramseva.gov.in` | `Citizen@123` | `/login` |

Sample Complaint IDs for tracking (`/track`): `GPS-2026-1001`, `GPS-2026-1002`, `GPS-2026-1003`.

---

## 6. Key Implemented Features

- **Role-Based JWT Security**: BCrypt password hashing, stateless JWT tokens, and strict endpoint authorization (`CITIZEN`, `ADMIN`, `STAFF`). Citizens only access their own complaints; Staff only access complaints assigned to them.
- **GPS & OpenStreetMap + Google Maps Integration**: Automatic browser GPS coordinate capture, interactive Leaflet map pin placement, and one-click "Open in Google Maps" links.
- **Camera Capture & Secure Image Uploads**: Upload from device or capture directly via camera; server validates MIME type, extension (`jpg`, `jpeg`, `png`, `webp`), and 5 MB max size.
- **Preserved Before & After Evidence**: Original citizen photos (`BEFORE`) and staff resolution photos (`AFTER`) are stored separately in `complaint_images` and rendered side by side.
- **Admin Analytics & PDF Export**: Real-time Recharts analytics (by category, monthly trend, pending vs resolved, staff performance) plus single-complaint and tabular PDF report downloads via `jsPDF`.
- **Live Notifications**: In-app notification bell triggered on complaint submission, staff assignment, work start, resolution, and admin remarks.
