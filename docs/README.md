# PromptQuest Documentation

## Overview

PromptQuest is a gamified learning platform designed to help users master prompt engineering through interactive challenges, AI-powered feedback, and competitive elements.

## Table of Contents

- [Architecture](ARCHITECTURE.md) - System design and component interactions
- [API Documentation](API.md) - Backend REST API endpoints
- [Database Schema](DB_SCHEMA.md) - PostgreSQL database design
- [Contributing Guidelines](CONTRIBUTING.md) - Development standards and practices

## Quick Start

### Prerequisites

- Node.js >= 18.0.0
- PostgreSQL >= 13.0
- OpenAI API key

### Installation

1. Clone the repository
```bash
git clone https://github.com/yourusername/promptquest.git
cd promptquest
```

2. Install dependencies
```bash
# Backend
cd backend && npm install

# Frontend
cd ../frontend && npm install
```

3. Set up environment variables
```bash
# Copy example files
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env

# Edit with your actual values
```

4. Set up database
```bash
# Run schema
psql -d your_database -f db/schema.sql

# Seed with sample data
psql -d your_database -f db/seed.sql
```

5. Start development servers
```bash
# Backend (Terminal 1)
cd backend && npm run dev

# Frontend (Terminal 2)
cd frontend && npm run dev
```

## Project Structure

```
promptquest/
├── frontend/          # React + Vite + Tailwind
├── backend/           # Node.js + Express
├── db/               # Database schema and seeds
├── docs/             # Project documentation
└── .cursorrules      # Code quality rules
```

## Key Features

- **Challenge System**: Multiple difficulty levels of prompt engineering challenges
- **AI Evaluation**: OpenAI-powered prompt assessment and feedback
- **Gamification**: Points, leaderboards, and achievement system
- **User Management**: Registration, authentication, and profile management
- **Admin Panel**: Content and user management capabilities

## Technology Stack

### Frontend
- React 18 with hooks
- Vite for build tooling
- Tailwind CSS for styling
- React Router for navigation

### Backend
- Node.js with Express
- PostgreSQL database
- JWT authentication
- OpenAI API integration

### Development
- TypeScript for type safety
- ESLint for code quality
- Prettier for formatting
- Jest for testing

## Development Workflow

1. Create feature branch from main
2. Implement changes following coding standards
3. Write tests for new functionality
4. Run linting and formatting
5. Submit pull request for review

## Deployment

### Production Environment
- Frontend: Vercel
- Backend: Render
- Database: Supabase
- Domain: Custom domain with SSL

### Environment Variables
See individual service documentation for required environment variables.

## Support

For questions or issues:
- Create an issue on GitHub
- Check existing documentation
- Contact the development team

## License

This project is licensed under the MIT License - see the LICENSE file for details.
