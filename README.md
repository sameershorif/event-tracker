# Event Tracker

A full-stack event management and discovery platform built with a **React + TypeScript frontend** and **Node.js + Express + MongoDB backend**.  
Users can create, browse, and join events, with filtering by category and date range. Includes CSV export functionality and a calendar view for upcoming events.

---

## 🚀 How to Build / Start / Run

### **Backend**
1. Navigate to the backend folder:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm ci
   ```
3. Create a `.env` file in `/backend`:
   ```env
   PORT=4000
   MONGO_URI=mongodb://localhost:27017/event-tracker
   JWT_SECRET=supersecret
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```
5. Run tests with coverage:
   ```bash
   npm test -- --coverage
   ```

### **Frontend**
1. Navigate to the frontend folder:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm ci
   ```
3. Create a `.env` file in `/frontend`:
   ```env
   VITE_API_URL=http://localhost:4000
   ```
4. Start the dev server:
   ```bash
   npm run dev
   ```
5. Run frontend tests:
   ```bash
   npm run test
   ```

---

## 📌 Assumptions Made
- Users must be authenticated to create or modify events.
- Event categories are predefined (`music`, `study`, `sports`, `clubs`, `workshops`, `other`).
- Dates and times are stored in **ISO 8601** format (UTC) and formatted client-side.
- Attendees are tracked by storing an array of user IDs in the event document.
- CSV export is done client-side to avoid unnecessary server load.
- Testing coverage thresholds were set at **80%** initially, then adjusted for branch coverage after CI feedback.

---

## 📋 Requirements
- **Functional**:
   - Create, update, delete, and list events.
   - Filter events by category and date range.
   - Join/leave events.
   - Export events to CSV.
   - View events in a calendar.
- **Non-functional**:
   - RESTful API design.
   - Secure authentication via JWT.
   - Responsive, mobile-friendly UI.
   - CI/CD pipelines for automated testing.

Requirements are tracked in GitLab under **Issues** and **Merge Requests**.

---

## 🛠️ Tech Stack & Libraries

### **Backend**
- [Node.js](https://nodejs.org/en/) – JavaScript runtime for the backend.
- [Express](https://expressjs.com/) – Web framework for building the REST API.
- [MongoDB](https://www.mongodb.com/) – NoSQL database for storing events and users.
- [Mongoose](https://mongoosejs.com/) – ODM for MongoDB.
- [jsonwebtoken](https://github.com/auth0/node-jsonwebtoken) – JWT-based authentication.
- [jest](https://jestjs.io/) – Unit & integration testing framework.
- [supertest](https://github.com/visionmedia/supertest) – HTTP assertions for API tests.

### **Frontend**
- [React](https://react.dev/) – UI library for building interactive components.
- [Vite](https://vitejs.dev/) – Fast frontend build tool.
- [TypeScript](https://www.typescriptlang.org/) – Typed JavaScript for better maintainability.
- [Tailwind CSS](https://tailwindcss.com/) – Utility-first CSS framework.
- [react-router-dom](https://reactrouter.com/) – Client-side routing.
- [react-big-calendar](https://github.com/jquense/react-big-calendar) – Calendar component for displaying events.
- [Vitest](https://vitest.dev/) – Unit testing for frontend components.
- [@testing-library/react](https://testing-library.com/docs/react-testing-library/intro/) – React DOM testing utilities.

---

## 🧪 Testing & CI/CD

### **Testing Approach**
- **Backend**:
   - API tests using Jest + Supertest.
   - Unit tests for models and controllers.
   - Coverage reports generated in **Cobertura** format for CI.
- **Frontend**:
   - Component rendering tests with Vitest and React Testing Library.
   - Utility function tests (e.g., CSV export).
- Coverage thresholds enforced in Jest & Vitest configs.

### **CI/CD Integration**
- **GitLab CI Pipelines** automatically:
   - Install dependencies.
   - Run backend & frontend test suites in parallel.
   - Fail the pipeline if tests or coverage thresholds are not met.
- Test reports and coverage artifacts are uploaded for review.

Example: `.gitlab-ci.yml`
```yaml
stages:
  - test

backend:test:
  stage: test
  image: node:20
  script:
    - cd backend
    - npm ci
    - npm test -- --coverage --ci --runInBand
  artifacts:
    paths:
      - backend/coverage
    reports:
      junit: backend/coverage/junit.xml
      cobertura: backend/coverage/cobertura-coverage.xml

frontend:test:
  stage: test
  image: node:20
  script:
    - cd frontend
    - npm ci
    - npm run test -- --coverage --run
  artifacts:
    paths:
      - frontend/coverage
```

---
## Architecture (C4)

- **Context**: [/docs/architecture/context.png](docs/architecture/context.png)
- **Containers**: [/docs/architecture/container.png](docs/architecture/container.png)
- **Components (Backend)**: [/docs/architecture/component.png](docs/architecture/component.png)

These diagrams follow the C4 model and reflect the implemented system (React + Vite frontend, Node/Express API, MongoDB via Mongoose, JWT auth, GitLab CI/CD).




## 📎 Useful Links
- [React Docs](https://react.dev/)
- [Express Docs](https://expressjs.com/)
- [Vitest Docs](https://vitest.dev/)
- [Jest Docs](https://jestjs.io/)
- [Tailwind Docs](https://tailwindcss.com/)
- [MongoDB Docs](https://www.mongodb.com/docs/)
