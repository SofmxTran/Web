# Resource Manager

A simple student-friendly Resource Manager built with Node.js, Express, SQLite, and EJS. It lets you store course files, helpful links, and favorites organized by domain/category.

## Features
- User registration and login with hashed passwords.
- CRUD for domains/categories.
- CRUD for resources with file uploads or external links.
- Search and filter by domain, type, purpose, and favorites.
- Dashboard with stats, recent items, and favorites.

## Tech Stack
- Node.js + Express
- SQLite (file-based)
- EJS templates with Bootstrap
- Multer for uploads
- express-session for sessions

## Setup & Run
1. Install dependencies (requires internet access):
   ```bash
   npm install
   ```
2. Start the server:
   ```bash
   npm start
   ```
3. Visit `http://localhost:3000` in your browser.

## Database
- The SQLite database lives at `data/resource_manager.db`.
- Tables are auto-created on first run. A demo user is inserted:
  - Email: `demo@example.com`
  - Password: `password123`

## Seed Data
- Default domains: Programming, Design, Math.
- Example resources linking to YouTube and Dribbble.

## Uploads
- Uploaded files are stored under `public/uploads/` and served statically.

## Exporting the project
To download everything as a zip, you can run from the project root:
```bash
zip -r resource-manager.zip .
```
Move the zip to your machine, unzip, run `npm install`, and start with `npm start`.
