# GitHub Setup and Deployment Guide

## Repository Information
**Remote URL:** `https://github.com/nagarajjan/appointment-app.git`

## 1. Initial Setup (One-Time)
These steps prepare your local project for GitHub.

1.  **Initialize Git** (if not done):
    ```bash
    git init
    ```
2.  **Add the Remote Repository**:
    ```bash
    git remote add origin https://github.com/nagarajjan/appointment-app.git
    # If a remote already exists and you want to replace it:
    # git remote remove origin
    # git remote add origin https://github.com/nagarajjan/appointment-app.git
    ```
3.  **Configure `.gitignore`**:
    Ensure `.env`, `node_modules`, and other sensitive/generated files are ignored. (Already configured).

4.  **Push to GitHub**:
    ```bash
    git add .
    git commit -m "Initial commit of Appointment App Platform"
    git branch -M main
    git push -u origin main
    ```

## 2. Setting Up a New Environment
Follow these steps to deploy or run the app on a new machine.

1.  **Clone the Repository**:
    ```bash
    git clone https://github.com/nagarajjan/appointment-app.git
    cd appointment-app
    ```

2.  **Setup Environment Variables**:
    *   **IMPORTANT:** Sensitive files like `.env` are NOT stored in GitHub for security.
    *   Copy the template:
        ```bash
        cp .env.example .env
        ```
    *   Edit `.env` and add your real keys (API Keys, Database URL, etc.).

3.  **Install Dependencies**:
    ```bash
    npm install
    # or
    yarn install
    ```

4.  **Database Setup**:
    ```bash
    npx prisma generate
    npx prisma migrate dev
    # To seed data if scripts exist:
    # npx ts-node scripts/seed_users.ts
    ```

5.  **Start the Server**:
    ```bash
    npm run dev
    ```

## 3. Future Updates
To save changes and update GitHub:

1.  **Check Status**:
    ```bash
    git status
    ```
2.  **Stage Changes**:
    ```bash
    git add .
    ```
3.  **Commit Changes**:
    ```bash
    git commit -m "Describe your changes here"
    ```
4.  **Push Updates**:
    ```bash
    git push
    ```
