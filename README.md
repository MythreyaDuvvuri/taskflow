# 1. TaskFlow

TaskFlow is a full-stack task management application built using the MERN stack, featuring a React frontend and an Express.js API.

It allows users to create, edit, organize, track, and manage tasks through features such as:

# 2. Features and Functionality

Task Management: Create, edit, delete, and mark tasks as complete.

Task Organization: Group, sort, and filter tasks based on different criteria.

Dashboard Overview: View counts of active, completed, and overdue tasks.

Priority Tracking: Monitor the number of tasks across different priority levels.

Trash Management: Deleted tasks are moved to a temporary trash, where they can either be restored or permanently deleted.

# 3. Technologies Used

### Core Technologies

MongoDB – NoSQL database for storing task data.

Express.js – Backend framework for building REST APIs.

React.js – Frontend library for building the user interface.

Node.js – JavaScript runtime for the backend.

### Frontend

Vite – Frontend development server and build tool.

Tailwind CSS – Utility-first CSS framework for styling.

Axios – HTTP client for communicating with the backend API.

Lucide React – Icon library.

### Backend

MongoDB Atlas: Database hosting service. 

Mongoose – ODM for MongoDB connection.

### Development Tools

Code0 (Codex Agent) – AI-assisted development, code generation, debugging and UI refinement.

Git and GitHub – Version control and source code hosting.

Visual Studio Code – Code editor.

npm – Package management.

# 4. Application Architecture

TaskFlow follows a client-server architecture, where the React frontend communicates with the Express.js backend through REST APIs. The backend uses Mongoose to interact with MongoDB Atlas.

React + Vite: Displays the application interface.

Axios: Sends HTTP requests to the backend.

Express + Node: Handles API requests and application logic.

Mongoose: Connects the backend to MongoDB and handles data modeling.

MongoDB Atlas: Stores your application data.

# 5. Setup and Installation

### Prerequisites

Node.js
npm
MongoDB Atlas account

### 1. Clone the repository

```bash
git clone https://github.com/MythreyaDuvvuri/taskflow
cd TaskFlow
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure MongoDB Atlas

The backend reads its MongoDB connection string from `MONGODB_URI` in `server/.env`. To connect to Atlas:

1. Create or select an Atlas cluster and a database user with access to the TaskFlow database. Atlas users and database users are separate accounts.
2. Add the backend machine's IP address to the Atlas project's IP access list.
3. In Atlas, choose the driver connection method and copy its `mongodb+srv://` connection string. Use `taskflow` as the database name and replace the username and password placeholders with the database user's credentials.
4. Copy `server/.env.example` to `server/.env` and set `MONGODB_URI` to the connection string. Set `PORT` if the default `5000` is unsuitable.
5. From the repository root, start the backend with `npm run dev:server`. The backend must connect to MongoDB before it starts listening. Its health route is `GET /api/health`.

The Atlas URI in the example uses placeholders only. Keep real connection strings and credentials in `server/.env`; `.gitignore` excludes that file.

### 4. Configure environment variables

Create a `.env` file inside the `server` directory and add the following:

```env
PORT=5000
MONGODB_URI=your_mongodb_atlas_connection_string
```

Replace the MongoDB URI with your MongoDB Atlas connection string.

# 6. Instructions to run the application

After completing the installation and configuring the required environment variables, start the backend and frontend using the following commands in two separate terminals from the project root directory:

**Terminal 1 – Backend**

```bash
npm run dev:server
```

**Terminal 2 – Frontend**

```bash
npm run dev --workspace client
```

Once both servers are running, open the frontend in your browser:

http://localhost:5173

# 7. Screenshots

### Dashboard
![TaskFlow Dashboard](screenshots/dashboard.PNG)

### Task Management
![Task Management](screenshots/task_manager.PNG)

### Task Creation
![Task Creation](screenshots/new_task.PNG)

### Trash Management
![Trash Management](screenshots/trash.PNG)

# 8. AI development experience

This project was developed with assistance from Code0 (Codex Agent), which was used for code generation, debugging, implementation guidance, and UI refinement. I reviewed the generated code, made development decisions, and tested the functionality to verify the results.

# 9. Key AI-Assisted Development Tasks

### 1. Backend Architecture and API Development

Used Code0 (Codex Agent) to assist with implementing the backend structure.

I first defined the required data schema and identified the API endpoints needed for the application's functionality.

Code0 helped generate the corresponding controllers and routes. I also used it to implement asynchronous error handling through middleware.

The backend was organized into separate, modular files for schemas, controllers, routes, and middleware, which were then connected to form the application API.

### 2. Frontend Setup and Initial Implementation

Used Code0 (Codex Agent) to establish the frontend foundation using Vite and Tailwind CSS, and configure Axios for communication with the backend API.

Once the foundation was in place, I used AI assistance to develop an initial version of the frontend, incorporating the core features and functionality I had planned for TaskFlow. 

### 3. UI Refinement and Task Management Features

Used Code0 (Codex Agent) to refine the initial frontend and implement the main task management interface.

This included creating separate pages for active tasks and soft-deleted tasks, implementing title-based search, and adding filtering, sorting, and grouping options across different task categories.

I also implemented the add/edit task form as a popup within the page, allowing users to manage tasks without navigating away from the current view.

### 4. Build Troubleshooting and Validation

Used Code0 (Codex Agent) to assist with validating the frontend build and troubleshooting a build failure encountered when running "npm run build --workspace client".

Through investigation with AI assistance, I identified an issue related to esbuild configuration and module bundling.

The problem was resolved by switching the Vite configuration loader to runner by updating "scripts": {"build": "vite build --configLoader runner"} in client/package.json. I then reran the build command to verify that the issue was resolved.

For a detailed record of my development process, see the [Development Log](docs/development-log.md)

# 10. Limitations and Future Improvements

The current version of TaskFlow focuses on core task management functionality. The following features and improvements have not yet been implemented:

### 1. Authentication and Access Control

The application currently does not have a login or registration system. All users access the same task database without individual accounts.

JWT-based security authentication has not been implemented. Adding JWT-based authentication would allow users to securely log in and access protected API endpoints.

MongoDB Atlas network access and server-side credentials need to be configured appropriately to support secure requests from a deployed application over the internet.

### 2. User Preferences and Settings

The Settings page is currently a placeholder and does not provide functional options.

Browser-persistent preferences have not been implemented. Features such as theme selection, default sorting and grouping preferences, and other personalizations could be stored locally to improve the experience for power users. 

### 3. Role-Based Task Assignment

The application does not currently support assigning tasks between different users.

A future implementation could introduce Admin and Employee roles where:
    Admin can create, edit, delete and assign tasks to employees.
    Employee can view assigned tasks and mark them as complete, but cannot modify them.

This would require user accounts, role-based authorization, and task ownership/assignment relationships.

