# Rulvo

<p align="center">
  <img src="docs/images/rulvo-banner.png" alt="Rulvo Banner" width="100%" />
</p>

<h3 align="center">
  Financial control for autonomous AI agents.
</h3>

<p align="center">
  Give AI agents the authority to act — without giving them unrestricted spending access.
</p>

<p align="center">
  <a href="https://ai-agent-wallet-ten.vercel.app">Live Demo</a> ·
  <a href="https://github.com/himanshu-learns/ai-agent-wallet">GitHub Repository</a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-16-black?logo=next.js" />
  <img src="https://img.shields.io/badge/React-19-61DAFB?logo=react" />
  <img src="https://img.shields.io/badge/TypeScript-3178C6?logo=typescript" />
  <img src="https://img.shields.io/badge/Supabase-3FCF8E?logo=supabase" />
  <img src="https://img.shields.io/badge/Deployment-Vercel-black?logo=vercel" />
</p>

---

## 1. Overview

AI agents are becoming capable of performing complex tasks autonomously — writing code, calling APIs, deploying applications, and interacting with external services.

But when an AI agent needs to purchase an API, use cloud infrastructure, or access a paid developer tool, it needs spending authority.

Giving an autonomous agent unrestricted access to a payment method creates risks:

- Unexpected spending due to bugs or repeated requests.
- No clear limits on individual transactions.
- Unrestricted access to merchants and services.
- Limited visibility into agent spending decisions.
- Difficulty controlling or revoking an agent's spending access.

**Rulvo explores a controlled spending layer for autonomous AI agents.**

It allows developers to configure wallet balances, spending limits, merchant permissions, and transaction approvals for individual agents.

> **Project status:** Working MVP deployed on Vercel. Rulvo currently operates using a simulated wallet and transaction ledger. It does not process or transfer real money.

---

## 2. The Problem

Autonomous AI agents can make decisions and execute tasks, but their access to paid services needs boundaries.

Consider an AI coding agent working on a software project.

It may need to:

- Call an LLM API.
- Deploy an application.
- Use cloud infrastructure.
- Purchase access to a developer service.

Without spending restrictions, a bug or unexpected execution loop could create unnecessary costs.

Developers need a reliable way to answer:

- How much can an agent spend?
- What is its maximum transaction amount?
- What is its daily budget?
- Which merchants are allowed?
- Which transactions require human approval?
- Can its spending access be paused or revoked?

Rulvo aims to make these permissions explicit, configurable, and observable.

---

## 3. The Solution

Rulvo provides a controlled wallet and authorization layer for AI agents.

Each agent receives its own configured wallet balance and spending policies.

Before a payment request is processed, Rulvo validates the request against the agent's permissions and spending rules.

> **An AI agent should have the authority to act, not unrestricted access to spend.**

---

## 4. Product Screenshots

<!--
IMAGE 1: PRODUCT BANNER

Upload your banner here:
docs/images/rulvo-banner.png

Recommended: Wide 16:9 product banner.
-->

<!--
IMAGE 2: LOGIN PAGE

Upload:
docs/images/login-page.png

Take a screenshot of the Rulvo sign-in page.
-->

### Authentication

![Rulvo Login Page](docs/images/login-page.png)

<!--
IMAGE 3: MAIN DASHBOARD

Upload:
docs/images/dashboard.png

Show the complete dashboard with overview,
wallet information, agent list and activity.
Hide personal information and API keys.
-->

### Dashboard

![Rulvo Dashboard](docs/images/dashboard.png)

<!--
IMAGE 4: CREATE AGENT

Upload:
docs/images/create-agent.png

Show balance, daily limit, transaction limit
and allowed merchants.
-->

### Agent Creation

![Create Agent](docs/images/create-agent.png)

<!--
IMAGE 5: AGENT DETAILS

Upload:
docs/images/agent-details.png

Show agent configuration, balance,
spending limits and active/paused status.
-->

### Agent Management

![Agent Management](docs/images/agent-details.png)

<!--
IMAGE 6: TRANSACTION HISTORY

Upload:
docs/images/transaction-history.png

Show transaction records, merchant,
amount and transaction status.
-->

### Transaction History

![Transaction History](docs/images/transaction-history.png)

<!--
IMAGE 7: APPROVAL FLOW

Upload:
docs/images/approval-flow.png

Show pending transactions and
Approve / Reject actions.
-->

### Human Approval

![Transaction Approval](docs/images/approval-flow.png)

---

## 5. How Rulvo Works

```mermaid
flowchart TD
    A["Create an AI Agent"] --> B["Configure Wallet"]
    B --> C["Set Spending Policies"]
    C --> D["Generate Agent API Key"]
    D --> E["Agent Requests Payment"]
    E --> F["Authenticate Agent"]
    F --> G["Validate Spending Rules"]

    G --> H{"Request Allowed?"}

    H -->|No| I["Reject / Block Request"]
    H -->|Yes| J{"Human Approval Required?"}

    J -->|Yes| K["Pending Transaction"]
    K --> L{"Human Decision"}
    L -->|Approve| M["Process Transaction"]
    L -->|Reject| N["Reject Transaction"]

    J -->|No| M

    M --> O["Update Wallet Ledger"]
    O --> P["Record Transaction Event"]

    I --> P
    N --> P
```

### Workflow Explanation

1. Create an agent.
2. Configure its balance and spending policies.
3. Generate an API key for agent authentication.
4. The agent submits a payment request.
5. Rulvo authenticates the agent and validates spending permissions.
6. Eligible requests follow the configured approval flow.
7. Transaction outcomes are recorded in the database.

---

## 6. Core Features

### Agent Management

- Create and manage AI agents.
- Configure individual wallet balances.
- Set daily spending limits.
- Set per-transaction limits.
- Define allowed merchants.
- Pause and activate agents.

### Spending Control

- Authenticated agent payment requests.
- Merchant allow-list enforcement.
- Transaction-limit enforcement.
- Daily spending-limit enforcement.
- Available-balance validation.
- Pending transaction review.
- Approve and reject actions.
- Atomic database payment processing.

### API Key Management

- Generate agent API keys.
- Store API keys as SHA-256 hashes.
- Rotate existing API keys.
- Revoke API keys.
- Reject requests using old or revoked keys.

### Authentication and Security

- Supabase email authentication.
- Protected application dashboard.
- Per-user agent ownership.
- Row Level Security policies.
- Server-side authorization checks.
- Rate limiting for key-management operations.
- Idempotency support for payment requests.
- Transaction event records.

---

## 7. System Architecture

Rulvo follows a layered architecture:

1. Presentation Layer — Next.js and React dashboard.
2. Application Layer — Next.js API routes and authorization logic.
3. Authentication Layer — Supabase Auth and agent API-key authentication.
4. Database Layer — Supabase PostgreSQL.
5. Transaction Layer — Atomic database operations and spending-rule enforcement.

### High-Level Architecture

```mermaid
flowchart TB
    USER["Developer / Account Owner"]
    AGENT["Autonomous AI Agent"]

    subgraph FRONTEND["PRESENTATION LAYER"]
        LOGIN["Login / Signup"]
        DASHBOARD["Rulvo Dashboard"]
        UI["Agent Management & Transaction UI"]

        LOGIN --> DASHBOARD
        DASHBOARD --> UI
    end

    subgraph BACKEND["APPLICATION LAYER — NEXT.JS"]
        AUTH["Authentication & Session Handling"]
        AGENT_API["Agent Management API"]
        PAYMENT_API["Agent Payment API"]
        DASH_API["Dashboard Payment API"]
        APPROVAL_API["Approve / Reject API"]
        KEY_API["API Key Rotation / Revocation"]
        VALIDATION["Server-side Validation & Authorization"]
    end

    subgraph DATABASE["DATA LAYER — SUPABASE"]
        AUTH_DB["Supabase Auth"]
        AGENTS[("agents")]
        TRANSACTIONS[("transactions")]
        EVENTS[("transaction_events")]
        RATE_LIMITS[("rate_limit_buckets")]
    end

    subgraph TRANSACTION["TRANSACTION CONTROL LAYER"]
        RULES["Spending Rule Validation"]
        RPC["Atomic Payment Processing"]
        AUDIT["Transaction Event Recording"]
    end

    USER --> LOGIN
    USER --> DASHBOARD
    AGENT -->|"Agent API Key"| PAYMENT_API

    UI --> AGENT_API
    UI --> DASH_API
    UI --> APPROVAL_API
    UI --> KEY_API

    LOGIN --> AUTH
    AUTH --> AUTH_DB

    AGENT_API --> VALIDATION
    PAYMENT_API --> VALIDATION
    DASH_API --> VALIDATION
    APPROVAL_API --> VALIDATION
    KEY_API --> VALIDATION

    VALIDATION --> AGENTS
    VALIDATION --> TRANSACTIONS
    VALIDATION --> RATE_LIMITS

    PAYMENT_API --> RULES
    DASH_API --> RULES
    APPROVAL_API --> RULES

    RULES --> RPC
    RPC --> AGENTS
    RPC --> TRANSACTIONS
    RPC --> AUDIT
    AUDIT --> EVENTS
```

### Architecture Responsibilities

| Component | Responsibility |
|---|---|
| Next.js Frontend | User interface and dashboard |
| Supabase Auth | User authentication and sessions |
| Agent API | Agent management and configuration |
| Payment API | Agent payment requests |
| Authorization | Agent key verification and ownership checks |
| PostgreSQL | Persistent application data |
| Atomic RPC | Critical transaction processing |
| Transaction Events | Transaction-related audit records |
| Rate Limiting | Restrict repeated sensitive operations |

### Payment Authorization Flow

```mermaid
flowchart TD
    A["Agent Payment Request"] --> B["Read Agent API Key"]
    B --> C["Hash and Verify API Key"]
    C --> D{"Valid Key?"}

    D -->|No| E["401 Unauthorized"]
    D -->|Yes| F["Load Agent Configuration"]

    F --> G{"Agent Active?"}
    G -->|No| H["Reject Request"]
    G -->|Yes| I{"Merchant Allowed?"}

    I -->|No| J["Block Merchant"]
    I -->|Yes| K{"Transaction Limit Valid?"}

    K -->|No| L["Reject Request"]
    K -->|Yes| M{"Daily Limit and Balance Valid?"}

    M -->|No| N["Reject Request"]
    M -->|Yes| O["Atomic Transaction Processing"]

    O --> P["Update Balance and Spending"]
    P --> Q["Update Transaction Status"]
    Q --> R["Record Transaction Event"]
```

---

## 8. Technology Stack

| Technology | Purpose |
|---|---|
| Next.js 16 | Full-stack application framework |
| React 19 | Interactive user interface |
| TypeScript | Application type safety |
| Tailwind CSS 4 | Styling and responsive design |
| Supabase Auth | Authentication |
| Supabase PostgreSQL | Database |
| PostgreSQL / PL/pgSQL | Atomic transaction operations |
| Supabase JavaScript Client | Database integration |
| Vercel | Deployment and hosting |

---

## 9. Database Design

Rulvo uses Supabase PostgreSQL for persistent application data.

### Main Tables

| Table | Description |
|---|---|
| `agents` | Agent configuration, balance, limits, ownership and API-key hashes |
| `transactions` | Payment requests and transaction status |
| `transaction_events` | Transaction-related event records |
| `rate_limit_buckets` | Rate-limit tracking |

### Entity Relationship Diagram

```mermaid
erDiagram
    AUTH_USERS ||--o{ AGENTS : owns
    AGENTS ||--o{ TRANSACTIONS : has
    TRANSACTIONS ||--o{ TRANSACTION_EVENTS : records

    AUTH_USERS {
        uuid id PK
        string email
    }

    AGENTS {
        uuid id PK
        uuid user_id FK
        string name
        numeric balance
        numeric daily_limit
        numeric transaction_limit
        boolean active
        numeric spent_today
        jsonb allowed_merchants
        string api_key_hash
        timestamp created_at
    }

    TRANSACTIONS {
        uuid id PK
        uuid agent_id FK
        string merchant
        numeric amount
        string status
        string reason
        timestamp created_at
    }

    TRANSACTION_EVENTS {
        uuid id PK
        uuid transaction_id FK
        string event_type
        timestamp created_at
    }
```

> This is a conceptual overview. Refer to the actual Supabase migrations for the authoritative database schema.

---

## 10. API Overview

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/agents` | Retrieve agents |
| POST | `/api/agents` | Create an agent |
| POST | `/api/agents/toggle` | Pause or activate an agent |
| POST | `/api/agents/rotate-key` | Rotate an agent API key |
| POST | `/api/agents/revoke-key` | Revoke an agent API key |
| GET | `/api/transactions` | Retrieve transaction history |
| POST | `/api/payments` | Submit an agent payment request |
| POST | `/api/dashboard-payments` | Submit a dashboard payment request |
| POST | `/api/approve` | Approve a pending transaction |
| POST | `/api/reject` | Reject a pending transaction |

### Example Agent Payment Request

```http
POST /api/payments
Content-Type: application/json
x-agent-api-key: YOUR_AGENT_API_KEY
```

```json
{
  "merchant": "OpenAI API",
  "amount": 10
}
```

The server authenticates the agent and evaluates its spending policies before processing the request.

> This example represents a simulated wallet transaction. It does not make a real payment to OpenAI or any other merchant.

---

## 11. Security

Security is a core design consideration for Rulvo.

Current security mechanisms include:

- Supabase email authentication.
- Per-user agent ownership.
- Row Level Security on application tables.
- Server-side authorization checks.
- SHA-256 hashed agent API keys.
- API-key rotation and revocation.
- Rate limiting for sensitive key-management operations.
- Atomic database transaction processing.
- Input validation and database constraints.
- Idempotency support for payment requests.

### Security Disclaimer

Rulvo is an early-stage MVP and has not undergone an independent security audit.

It should not be used for real financial transactions or production payment credentials.

---

## 12. Local Development

### Prerequisites

- Node.js
- npm
- Git
- A Supabase project

### Clone the Repository

```bash
git clone https://github.com/himanshu-learns/ai-agent-wallet.git

cd ai-agent-wallet/frontend
```

### Install Dependencies

```bash
npm install
```

### Environment Variables

Create a `.env.local` file inside the `frontend` directory.

```env
NEXT_PUBLIC_SUPABASE_URL=YOUR_SUPABASE_PROJECT_URL
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=YOUR_SUPABASE_PUBLISHABLE_KEY
SUPABASE_SECRET_KEY=YOUR_SUPABASE_SECRET_KEY
```

Replace the placeholders with your own Supabase credentials.

**Important:**

- Never commit `.env.local` to Git.
- Never expose `SUPABASE_SECRET_KEY` to client-side code.
- Keep all server-side secrets private.
- Do not publish agent API keys.

### Start the Development Server

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

### Production Build

```bash
npm run build
```

---

## 13. Deployment

Rulvo is deployed using Vercel.

| Setting | Value |
|---|---|
| Framework | Next.js |
| Root Directory | `frontend` |
| Hosting | Vercel |
| Database | Supabase |
| Authentication | Supabase Auth |

### Deployment Steps

1. Import the GitHub repository into Vercel.
2. Set the Root Directory to `frontend`.
3. Configure the required environment variables.
4. Deploy the project.
5. Add the production domain to Supabase Authentication URL Configuration.
6. Verify login, signup, and application workflows on the production URL.

---

## 14. Current Status and Limitations

### Implemented

- Agent management dashboard.
- Simulated wallet and transaction ledger.
- Configurable spending limits.
- Merchant allow-list.
- Agent API-key authentication.
- API-key rotation and revocation.
- User authentication and ownership.
- Transaction approval and rejection.
- Atomic payment processing.
- Rate limiting for key-management operations.
- Production deployment on Vercel.

### Limitations

- No real-money settlement.
- No integration with banking or payment networks.
- No independent security audit.
- No claim of production-grade financial authorization.
- Agent framework integrations are not yet part of the current MVP.

---

## 15. Roadmap

- [ ] More flexible spending policies.
- [ ] Project-level and task-level budgets.
- [ ] Configurable human approval policies.
- [ ] Improved transaction audit timeline.
- [ ] Spending analytics and reporting.
- [ ] Notifications for unusual spending activity.
- [ ] SDKs for agent developers.
- [ ] Integrations with autonomous agent frameworks.
- [ ] Research real payment infrastructure integrations.

---

## 16. Product Vision

The long-term vision behind Rulvo is to explore a spending-authorization layer for autonomous AI agents.

As AI agents become capable of performing increasingly complex tasks independently, they will need controlled access to paid services and resources.

Rulvo aims to make that access:

- Limited by explicit spending policies.
- Restricted to approved merchants.
- Observable through transaction records.
- Governed by human approval where required.
- Revocable whenever necessary.

**The goal is not to stop autonomous agents from acting. It is to make their actions controlled, observable, and accountable.**

---

## 17. Contributing and Feedback

Feedback and contributions are welcome.

If you are building AI agents, developer tools, or autonomous workflows, feedback is especially useful around:

- Agent spending limits.
- Merchant authorization.
- Human approval workflows.
- Transaction monitoring.
- Developer integrations.

Feel free to open an issue or submit a pull request.

---

## 18. Disclaimer

Rulvo is an experimental software project for learning, development, and product validation.

It is not a bank, payment processor, financial institution, or production-grade financial security product.

The current wallet and payment workflows use a simulated balance and transaction ledger. No real funds are transferred or settled.

Do not use Rulvo to manage real money or production financial credentials.

---

<p align="center">
  Built to explore safer spending permissions for autonomous AI agents.
</p>

<p align="center">
  <strong>Rulvo</strong>
</p>
