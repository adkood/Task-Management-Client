# Task Management Client


This is the frontend for a modern, real-time task management application. Built with Next.js, React, and TypeScript, it provides a responsive and interactive user interface for creating, tracking, and managing tasks collaboratively.

## Core Features

-   **Real-time Collaboration**: Employs WebSockets (`Socket.IO`) for instant updates on task creation, assignments, and status changes across all connected clients.
-   **User Authentication**: Secure user registration and login system with session management via cookies.
-   **Comprehensive Dashboard**: A central hub providing a statistical overview of tasks, including counts for assigned, created, overdue, and urgent items.
-   **Full Task CRUD**: Users can create, view, edit, and delete tasks through an intuitive modal-based interface.
-   **Advanced Filtering & Sorting**: Easily filter tasks by status, priority, assignee, or creator. Sort tasks by due date in ascending or descending order.
-   **Server-Side Pagination**: Efficiently handles large sets of tasks, ensuring fast load times and a smooth user experience.
-   **In-App Notifications**: Receive real-time, toast-based notifications for important events like new task assignments.
-   **User Profiles**: Users can view and update their personal information, including name and bio.
-   **Audit Trail**: A dedicated page to track the history of changes made to tasks for accountability and transparency.
-   **Responsive Design**: Built with Tailwind CSS for a seamless experience on both desktop and mobile devices.

## Technology Stack

-   **Framework**: Next.js 16 (App Router)
-   **Language**: TypeScript
-   **Styling**: Tailwind CSS 4
-   **Data Fetching**: SWR
-   **State Management**: React Context & Custom Hooks
-   **Real-time Communication**: Socket.IO Client
-   **Form Management**: React Hook Form
-   **Schema Validation**: Zod
-   **UI**: `lucide-react` for icons, `sonner` for toast notifications

## Getting Started

Follow these instructions to get a copy of the project up and running on your local machine for development purposes.

### Prerequisites

-   Node.js (v20 or later)
-   npm, yarn, or another package manager
-   A running instance of the corresponding [Task Management Backend Server](https://github.com/adkood/Task-Management-Server).

### Installation & Setup

1.  **Clone the repository:**
    ```bash
    git clone https://github.com/adkood/task-management-client.git
    cd task-management-client
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

3.  **Set up environment variables:**

    Create a file named `.env.local` in the project root and add the following variables. These URLs should point to your running backend server instance.

    ```env
    NEXT_PUBLIC_API_URL=http://localhost:5000/api
    NEXT_PUBLIC_SOCKET_URL=http://localhost:5000
    ```

4.  **Run the development server:**
    ```bash
    npm run dev
    ```

    The application will be available at [http://localhost:3000](http://localhost:3000).

## Project Structure

The codebase is organized to be modular and maintainable, leveraging the features of the Next.js App Router.

```
src/
├── app/              # Pages and layouts for each route (e.g., /dashboard, /tasks).
├── components/       # Reusable React components, organized by feature.
├── context/          # Global state management with React Context (Auth, Sockets).
├── hooks/            # Custom hooks for abstracting complex logic (data fetching, socket events).
├── lib/              # Core utilities, including the configured Axios instance for API calls.
├── types/            # TypeScript type definitions for the application's data structures.
└── utils/            # General helper functions.
```

## Available Scripts

You can use the following scripts from the project root:

-   `npm run dev`: Starts the application in development mode.
-   `npm run build`: Creates a production-ready build of the application.
-   `npm run start`: Starts the production server.
-   `npm run lint`: Runs ESLint to identify and fix code style issues.