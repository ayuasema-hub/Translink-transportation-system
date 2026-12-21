# TransLink – Transport Booking Management System

A web-based transport booking management system designed to simplify passenger reservations and transportation operations.

## 1. Project Information

| Item                 | Description                                     |
| -------------------- | ----------------------------------------------- |
| Project Name         | TransLink – Transport Booking Management System |
| Course               | Software Engineering Tools and Practice         |
| Application Type     | Frontend Web Application                        |
| University           | Debre Berhan University                         |
| College              | College of Computing                            |
| Department           | Software Engineering                            |
| Development Approach | Collaborative Team Development                  |

## 2. Project Overview

TransLink is a web-based transportation booking system that provides an organized interface for passengers and transportation operators.

The system aims to improve the management of transport bookings, trip schedules, vehicles, drivers, and administrative operations.

It provides different interfaces for the users involved in transportation services.

## 3. Project Objectives

- Simplify the passenger booking process.
- Organize transportation routes and schedules.
- Support vehicle and driver management.
- Provide seat availability information.
- Improve coordination between passengers and transport operators.
- Demonstrate software engineering practices through collaborative development, testing, and CI/CD.

## 4. Main System Modules

The project includes the following application areas:

### Public and Passenger Module

- Public-facing pages.
- Passenger interfaces.
- Trip browsing and booking.
- Seat selection and booking information.

### Transport Management Module

- Vehicle management.
- Driver management.
- Route management.
- Trip scheduling.

### Operator Module

- Operator dashboard.
- Schedule management.
- Availability management.
- Booking and operational history.
- Vehicle substitution management.

### Administration Module

- Administrative dashboard.
- Driver and vehicle management.
- Route management.
- Operational management.

_The availability and implementation status of individual features should be verified in the application._

## 5. Technologies Used

| Technology     | Purpose                                 |
| -------------- | --------------------------------------- |
| HTML           | Application structure                   |
| CSS            | Styling                                 |
| JavaScript     | Application logic                       |
| React          | User interface development              |
| Vite           | Development server and production build |
| ESLint         | Code quality checking                   |
| Vitest         | Automated testing                       |
| Git            | Version control                         |
| GitHub         | Repository and team collaboration       |
| GitHub Actions | CI/CD automation                        |
| Netlify        | Application hosting                     |

## 6. Project Structure

```text
TransLink/
├── .github/
│   └── workflows/
│       └── ci.yml
├── public/
│   └── assets/
├── src/
│   ├── components/
│   ├── pages/
│   ├── services/
│   ├── tests/
│   │   └── transportLogic.test.js
│   ├── App.jsx
│   └── main.jsx
├── CICD.md
├── TESTING.md
├── eslint.config.js
├── package.json
├── vite.config.js
└── README.md
```

## 7. Installation and Setup

### Prerequisites

Install:

- Node.js
- npm
- Git

### Clone the repository

```bash
git clone https://github.com/ayuasema-hub/Translink-transportation-system.git
```

### Enter the project directory

```bash
cd Translink-transportation-system
```

### Install dependencies

```bash
npm install
```

### Start the development server

```bash
npm run dev
```

Open the local URL displayed in your terminal.

## 8. Testing

TransLink uses Vitest for automated unit testing.

Run the automated tests:

```bash
npm run test:run
```

Run code quality checks:

```bash
npm run lint
```

Build the production application:

```bash
npm run build
```

The current automated test suite contains 12 test cases covering:

- Booking deadline validation.
- Seat availability calculations.
- Fare calculations.
- Vehicle availability validation.
- Driver availability validation.

See [TESTING.md](TESTING.md) for detailed testing documentation.

## 9. GitHub Collaboration Workflow

The team uses GitHub for collaborative development.

The workflow includes:

1. Creating individual development branches.
2. Implementing assigned features.
3. Committing changes regularly.
4. Pushing changes to GitHub.
5. Creating pull requests.
6. Reviewing and merging approved changes into the main branch.

## 10. Continuous Integration and Deployment

GitHub Actions automates the following processes:

- Dependency installation.
- ESLint code quality checks.
- Vitest automated testing.
- Production application building.
- Production build artifact upload.
- Netlify deployment after qualifying pushes to the main branch.

The deployment configuration is documented in [CICD.md](CICD.md).

## 11. Project Links

**GitHub Repository:**

https://github.com/ayuasema-hub/Translink-transportation-system

**Netlify Application:**

https://translink-transportation-system.netlify.app/

_The latest automated Netlify deployment is currently being verified._

## 12. Team Members

Add the full names of the three project members and their actual responsibilities here.

| Team Member | Responsibility                               |
| ----------- | -------------------------------------------- |
| Member 1    | Passenger and shared application features    |
| Member 2    | Transport management and scheduling          |
| Member 3    | Administration, quality assurance, and CI/CD |

## 13. Project Documentation

- [Testing Documentation](TESTING.md)
- [CI/CD Documentation](CICD.md)

## 14. Conclusion

TransLink demonstrates the application of software engineering practices in developing a collaborative transport booking management system.

The project combines frontend development, version control, automated testing, code quality verification, and continuous integration and deployment practices.
