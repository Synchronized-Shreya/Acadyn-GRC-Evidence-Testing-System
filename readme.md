# Acadyn GRC – GRC Evidence Testing System

A web-based Governance, Risk, and Compliance (GRC) platform designed to support ISO/IEC 27001:2022 compliance management, evidence assessment, internal audit activities, and audit reporting.

## Project Overview

Acadyn GRC is a compliance management application developed to simulate how organizations can manage information security controls, maintain compliance evidence, perform evidence testing, and support internal audit activities through a centralized platform.

The project focuses on improving visibility into an organization's information security compliance posture and streamlining key GRC workflows.

## Key Features

### 1. Dashboard
- Centralized compliance overview.
- Summary of controls, evidence, testing activities, and audits.
- Visibility into compliance-related activities.

### 2. ISO 27001:2022 Control Management
- Management of 93 ISO/IEC 27001:2022 Annex A controls.
- Controls organized across four domains:
  - Organizational
  - People
  - Physical
  - Technological
- Control status management.

### 3. Evidence Management
- Evidence upload and management.
- Association of evidence with relevant security controls.
- Centralized evidence repository.

### 4. Evidence Testing
Evidence assessment through three testing outcomes:
- PASS
- FAIL
- NEEDS_REVIEW

### 5. Internal Audit Management
- Audit creation and management.
- Audit status tracking.
- Role-based audit operations.

### 6. Audit Reporting
- Audit report generation.
- PDF report download.
- Structured audit information.

### 7. Activity Logs
- Tracking of important system activities.
- Visibility into user-related operations.

### 8. Authentication and Role-Based Access
The application implements authentication and role-based authorization for:
- ADMIN
- AUDITOR
- ANALYST

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, Vite |
| Backend | Node.js, Express.js |
| Database | SQLite |
| ORM | Prisma |
| Authentication | JWT, bcrypt |
| Reporting | PDFKit |
| API | REST API |

## Project Structure

```text
Acadyn-GRC-Evidence-Testing-System/
│
├── backend/
│   ├── middleware/
│   ├── prisma/
│   ├── routes/
│   ├── scripts/
│   ├── package.json
│   └── server.js
│
├── frontend/
│   ├── public/
│   ├── src/
│   ├── package.json
│   └── vite.config.js
│
├── database/
├── documentation/
├── .gitignore
└── readme.md
```

## Getting Started

### Prerequisites

- Node.js
- npm
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/Synchronized-Shreya/Acadyn-GRC-Evidence-Testing-System.git
```

### 2. Backend Setup

```bash
cd Acadyn-GRC-Evidence-Testing-System/backend
npm install
```

Create a `.env` file in the backend directory and configure the required environment variables:

```env
DATABASE_URL="file:./dev.db"
JWT_SECRET="your_secure_secret"
```

Use a strong, private JWT secret. Never commit your `.env` file.

Configure the database and Prisma according to the project's Prisma configuration and migrations.

Start the backend:

```bash
node --experimental-strip-types server.js
```

### 3. Frontend Setup

Open another terminal:

```bash
cd Acadyn-GRC-Evidence-Testing-System/frontend
npm install
```

Create a `.env` file in the frontend directory:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Open the local URL provided by Vite, typically:

```text
http://localhost:5173
```

## Project Objectives

- Understand practical implementation of ISO/IEC 27001:2022 control management.
- Develop hands-on experience with GRC workflows.
- Understand evidence collection and assessment.
- Simulate internal audit processes.
- Explore role-based access control in a compliance application.
- Connect information security governance concepts with technical implementation.

## Project Status

**Development Stage: MVP**

The application has been developed with core GRC modules. Further functional validation, testing, refinement, and enhancements are ongoing.

This is an educational and portfolio project. It does not represent an officially certified ISO/IEC 27001-compliant platform.

## Future Enhancements

- AI-assisted evidence review.
- Automated compliance gap identification.
- Risk register integration.
- Statement of Applicability (SoA) management.
- Advanced audit analytics.
- Enhanced compliance reporting.

## Author

**Shreya Tripathi**

MCA Student | GRC & Cybersecurity Enthusiast

GitHub: [Synchronized-Shreya](https://github.com/Synchronized-Shreya)


## Application Screenshots

### 1. Dashboard
![Acadyn GRC Dashboard](documentation/Screenshots/1_Dashboard.png)

### 2. Compliance Management
![Compliance Management](documentation/Screenshots/2_Compliance_Management.png)

### 3. Evidence Management
![Evidence Management](documentation/Screenshots/3_Evidence_Management.png)

### 4. Evidence Testing
![Evidence Testing](documentation/Screenshots/4_Evidence_Testing.png)

### 5. Audit Management
![Audit Management](documentation/Screenshots/5_Audit_Management.png)

### 6. Audit Reports
![Audit Reports](documentation/Screenshots/6_Audit_Reports.png)

### 7. Activity Logs
![Activity Logs](documentation/Screenshots/7_Activity_Logs.png)


---

*Built as a practical project to explore the intersection of Governance, Risk, Compliance, and cybersecurity technology.*
