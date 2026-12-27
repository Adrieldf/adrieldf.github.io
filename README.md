# Adrieldf Portfolio

My personal portfolio: a static Next.js site with a real-time 3D living room built in **Three.js** (via React Three Fiber).

- Text, projects and links live in `src/content/site.ts`.
- The new site is in `src/app/(site)` and `src/components/site`.
- The previous version is kept at `/old`, in `src/app/(legacy)`, with its own layout and styles.

## 📸 Preview

![Portfolio Screenshot](./src/app/(site)/opengraph-image.png)

## 🚀 How to Run Locally

To run this project on your local machine, follow these steps:

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) and a package manager like npm, yarn, or pnpm installed.

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/adrieldf/adrieldf.github.io.git
   cd adrieldf.github.io
   ```

2. **Install dependencies:**
   ```bash
   npm install
   # or
   yarn install
   # or
   pnpm install
   ```

3. **Start the development server:**
   ```bash
   npm run dev
   # or
   yarn dev
   # or
   pnpm dev
   ```

4. **View the application:**
   Open [http://localhost:3000](http://localhost:3000) with your browser to see the result. The page will automatically reload if you make changes to the code.

## 🌐 Deployment Details

> **⚠️ Reminder:** This repository is set up with continuous deployment. **Any commit pushed to the main branch will automatically trigger a build and publish the updates directly to GitHub Pages.**

---

*This project was bootstrapped with [`create-next-app`](https://github.com/vercel/next.js/tree/canary/packages/create-next-app).*
