

# 🧑‍💻 Freelancer Marketplace API

🚀 **Node.js Backend Setup & Deployment Guide**

This repository contains the backend API for the **Freelancer Marketplace** built with **Node.js**, **Express**, and **MySQL**.
It provides endpoints for managing clients, freelancers, jobs, services, reviews, authentication, and uploads.

---

## 🧩 Table of Contents

⚙️ Requirements

🛠 Installation

🧰 Environment Configuration

🚀 Running the Application

📂 Uploads

📦 Database

👤 Admin 

🛠 API Endpoints 

---

## ⚙️ 1. Requirements

Before you begin, ensure your environment includes:

* Node.js (v18 or higher)
* npm
* Git
* MySQL (running and configured)

---

## 🛠 2. Installation

Clone this repository and install dependencies:

```bash
# Clone the project
git clone https://github.com/phakmuni/ant_gen2_flmp

# Move into the project directory
cd freelancer-marketplace

# Install dependencies
npm install
```

---

## 🧰 3. Environment Configuration

Create a `.env` file in the project root and add:

```env
# SERVER
PORT=3000

# DATABASE
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=yourpassword
DB_NAME=freelancer_marketplace

# JWT
JWT_SECRET=yourjwtsecret

# Default admin
ADMIN_EMAIL=antadmin.flmpgen2@gmail.com
ADMIN_PASSWORD=Admin@!!123

# EMAIL
EMAIL_HOST=smtp.mailersend.net
EMAIL_PORT=587
EMAIL_USER=MS_o1tX14@test-pzkmgq78yrnl059v.mlsender.net
EMAIL_PASS=mssp.DpfddYs.x2p03471wdk4zdrn.XexvXdZ
```

> **Note:**
> Update `DB_PASSWORD` and `JWT_SECRET` with your own secure values.

---

## 🚀 4. Running the Application

Start the API:

```bash
# Run in development mode
npm run dev

# Run in production mode
npm start
```

The API will be available at:
👉 **[http://localhost:3000/api](http://localhost:3000/api)**

---

## 📂 5. Uploads

All uploaded files (resumes, application files, etc.) are stored in the `uploads/` folder.

* **Ignored by Git:** all user-uploaded files **except**:

  * `uploads/defaultAvatar.jpg`
  * `uploads/defaultThumbnail.jpg`

* Folder structure is maintained to prevent missing directories.

---

## 📦 6. Database

* Main SQL file: `db/ant_g2_fmp-1.sql` (tracked in Git)
* Other SQL files in `db/` are ignored

> **Tip:** Restore the database by importing `ant_g2_fmp-1.sql` into MySQL.

---

## 👤 7. Admin Seeder

The project includes a **seeder to initialize a default admin user**.

Run the seeder:

```bash
npm run seed-admin
```

* Checks if the admin exists and creates it if missing
* Admin credentials can be configured in `.env`

**Example default credentials (from `.env`):**

```
Email: antadmin.flmpgen2@gmail.com
Password: Admin@!!123
```

---

## 🛠 8. API Endpoints (Examples)

### Authentication

* `POST /api/register` — Register a new user
* `POST /api/login` — Login

### Profile

* `GET /api/profile/:id` — Get profile
* `PUT /api/profile/:id` — Update profile
* `PUT /api/profile/upload-avatar` — Upload avatar

### Jobs

* `POST /api/jobs` — Create job
* `GET /api/jobs` — List jobs
* `PUT /api/jobs/:id` — Update job

### Reviews

* `POST /api/reviews` — Add review
* `GET /api/reviews/:freelancerId` — Get freelancer reviews
