# Food Truck Tracking Software

## Setup Instructions

1. Clone the repository:

```bash
git clone https://github.students.cs.ubc.ca/CPSC304-2025W-T2/team_121.git && cd team_121
```

2. Copy the `.env.example` file to `.env` and fill in the required environment variables:

```bash
cp .env.example .env
nano .env
``` 

### Docker Setup

**Install Docker and Docker Compose if you haven't already.**

- [Docker Installation Guide](https://docs.docker.com/get-docker/)
- [Docker Compose Installation Guide](https://docs.docker.com/compose/install/)

#### Development Setup

**Build and run the Docker containers:**

```bash
podman compose -f ./infra/docker-compose.dev.yaml --env-file=.env up --build
```

#### Production Setup

**Build and run the Docker containers:**

```bash 
podman compose -f ./infra/docker-compose.yaml --env-file=.env up --build
```

### Standalone Setup

**Install Node.js and npm if you haven't already.**

    - [Node.js Installation Guide](https://nodejs.org/en/download/)

**Install dependencies for the frontend and backend:**

```bash
cd frontend && npm install
cd ../backend && npm install
```

#### Development Setup

**Start the backend server:**

```bash
cd backend
npm run dev
```

**In a new terminal, start the frontend server:**

```bash
cd frontend
npm run dev
```

#### Production Setup

**Start the backend server:**

```bash
cd backend
npm start
```

**In a new terminal, start the frontend server:**

```bash
cd frontend
npm start
```
