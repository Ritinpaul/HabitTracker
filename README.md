# Neon Habit Tracker

A modern, full-stack Habit Tracking application built with React, TypeScript, Tailwind CSS, and PostgreSQL (Neon).


## Features

- **Weekly Dashboard**: 7-day view with sparklines to visualize weekly progress.
- **Dark Mode**: Focused, high-contrast neon aesthetics.
- **Analytics**:
  - Interactive charts powered by Recharts.
  - Historical calendar view with streak tracking.
- **Authentication**: Secure email/password login with JWT.
- **Optimistic UI**: Instant interactions for a snappy user experience.

## Tech Stack

- **Frontend**: React, TypeScript, Tailwind CSS, Recharts, Lucide Icons.
- **Backend**: Express (Vercel Serverless Functions), JWT.
- **Database**: PostgreSQL (Neon Serverless).
- **Deployment**: Vercel.

## Getting Started

### Prerequisites

- Node.js (v18+)
- PostgreSQL Database (Neon recommended)

### Installation

1.  Clone the repository:
    ```bash
    git clone https://github.com/Ritinpaul/HabitTracker.git
    cd HabitTracker
    ```

2.  Install dependencies:
    ```bash
    npm install
    ```

3.  Set up Environment Variables:
    Create a `.env` file in the root directory:
    ```env
    DATABASE_URL=your_postgres_connection_string
    JWT_SECRET=your_jwt_secret_key
    ```

4.  Run the development server:
    ```bash
    npm run dev:full
    ```
    This runs both the frontend (Vite) and backend (Express) concurrently.

### Database Setup

Run the setup script to initialize your database schema:
```bash
node scripts/setup-db.js
```

## Deployment

This project is configured for seamless deployment on **Vercel**.

1.  Push to GitHub.
2.  Import the project in Vercel.
3.  Add `DATABASE_URL` and `JWT_SECRET` to Vercel Environment Variables.
4.  Deploy!
