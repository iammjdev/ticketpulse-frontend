# TicketPulse Frontend — Real-Time Virtual Waiting Room & Ticketing UI

[![Next.js](https://img.shields.io/badge/Next.js-16%20App%20Router-000000?style=flat-square&logo=nextdotjs)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-3178C6?style=flat-square&logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-v3.4-06B6D4?style=flat-square&logo=tailwindcss)](https://tailwindcss.com/)
[![Zustand](https://img.shields.io/badge/State%20Management-Zustand-764ABC?style=flat-square)](https://github.com/pmndrs/zustand)

**TicketPulse Frontend** is a modern, high-performance real-time user interface designed for high-concurrency event ticketing systems. Built on **Next.js 16 (App Router)** and **React 19**, it seamlessly integrates with the **TicketPulse Go Backend Engine** via **Server-Sent Events (SSE)** to deliver dynamic queue rank updates, graceful connection fallbacks, and instantaneous client-state transitions managed by **Zustand**.

---

## Key Features & Engineering Design Pattern

- **Real-Time HTTP SSE Stream Integration:** Leverages custom React Hooks (`useQueueSSE`) to establish persistent Server-Sent Event connections, consuming rank updates in real-time without client polling overhead.
- **Client-Side Queue State Engine:** Uses **Zustand** for lightweight global state orchestration across complex lifecycle states (`IDLE` ➔ `WAITING` ➔ `READY` ➔ `RESERVED` ➔ `SOLD_OUT`).
- **Resilient Connection Recovery & Guard Check:** Automatically detects server resets, connection drops, and queue flushes, gracefully transitioning the UI back to initial state without displaying invalid ranks or crashing.
- **Atomic Checkout Trigger:** Enforces strict client-side validation before invoking the atomic ticket reservation API endpoint.

---

## Tech Stack

- **Framework:** Next.js 16 (App Router Architecture)
- **UI Library & Language:** React 19, TypeScript (Strict Mode)
- **Styling:** Tailwind CSS, Lucide React Icons
- **Global State Management:** Zustand
- **Networking:** Native `EventSource` API (SSE), Fetch API

---

## Quick Start Guide

### Prerequisites
- Node.js 18.17+ or 20+
- TicketPulse Go Backend running on `http://localhost:8080`

### 1. Installation
```bash
git clone [https://github.com/iammjdev/ticketpulse-frontend.git](https://github.com/iammjdev/ticketpulse-frontend.git)
cd ticketpulse-frontend

# Install dependencies
npm install

```

### 2. Environment Configuration

Create a `.env.local` file in the root directory:

```env
NEXT_PUBLIC_BACKEND_URL=http://localhost:8080

```

### 3. Run Development Server

```bash
npm run dev

```

Open [http://localhost:3000](https://www.google.com/search?q=http://localhost:3000) with your browser to launch the Virtual Waiting Room interface.

---

## License

Distributed under the MIT License. See `LICENSE` for more information.
