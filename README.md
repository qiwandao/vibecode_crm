# PromptQuest 🎯

> A gamified mini-app for learning Prompt Engineering through interactive challenges and AI feedback

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-20232A?logo=react&logoColor=61DAFB)](https://reactjs.org/)
[![Node.js](https://img.shields.io/badge/Node.js-43853D?logo=node.js&logoColor=white)](https://nodejs.org/)

## 🚀 Quick Start

### Prerequisites
- Node.js >= 18.0.0
- PostgreSQL >= 13.0
- OpenAI API key

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/yourusername/promptquest.git
cd promptquest
```

2. **Install dependencies**
```bash
# Backend
cd backend && npm install

# Frontend  
cd ../frontend && npm install
```

3. **Set up environment variables**
```bash
# Copy example files
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env

# Edit with your actual values
```

4. **Set up database**
```bash
# Create database
createdb promptquest

# Run schema
psql -d promptquest -f db/schema.sql

# Seed with sample data
psql -d promptquest -f db/seed.sql
```

5. **Start development servers**
```bash
# Backend (Terminal 1)
cd backend && npm run dev

# Frontend (Terminal 2)  
cd frontend && npm run dev
```

6. **Access the application**
- Frontend: http://localhost:5173
- Backend API: http://localhost:3000

## ✨ Features

- 🎯 **Challenge System**: Multiple difficulty levels of prompt engineering challenges
- 🤖 **AI Evaluation**: OpenAI-powered prompt assessment and feedback
- 🏆 **Gamification**: Points, leaderboards, and achievement system
- 👤 **User Management**: Registration, authentication, and profile management
- 🔧 **Admin Panel**: Content and user management capabilities

## 🛠️ Tech Stack

### Frontend
- **React 18** with hooks and functional components
- **Vite** for fast development and building
- **Tailwind CSS** for utility-first styling
- **React Router** for client-side routing

### Backend
- **Node.js** with Express.js framework
- **PostgreSQL** for data persistence
- **JWT** for authentication
- **OpenAI API** for AI-powered evaluation

### Development
- **TypeScript** for type safety
- **ESLint** for code quality
- **Prettier** for code formatting
- **Jest** for testing

## 📁 Project Structure

```
promptquest/
├── frontend/                 # React + Vite + Tailwind
│   ├── src/
│   │   ├── components/      # Reusable UI components
│   │   ├── pages/          # Page-level components
│   │   ├── hooks/          # Custom React hooks
│   │   └── utils/          # Utility functions
│   └── package.json
├── backend/                 # Node.js + Express
│   ├── src/
│   │   ├── routes/         # API route definitions
│   │   ├── controllers/    # Business logic controllers
│   │   ├── services/       # Core business services
│   │   ├── models/         # Data models
│   │   └── middleware/     # Express middleware
│   └── package.json
├── db/                     # Database schema and seeds
│   ├── schema.sql          # Database schema
│   └── seed.sql            # Sample data
├── docs/                   # Project documentation
└── .cursorrules           # Code quality rules
```

## 🎮 Usage

### For Users
1. **Register** an account or **login** with existing credentials
2. **Browse challenges** by difficulty level and category
3. **Submit prompts** for AI evaluation and feedback
4. **Earn points** and climb the leaderboard
5. **Track progress** and unlock achievements

### For Developers
1. **Fork** the repository
2. **Create** a feature branch
3. **Make** your changes following coding standards
4. **Test** your changes thoroughly
5. **Submit** a pull request

## 🔧 Configuration

### Environment Variables

#### Backend (.env)
```env
NODE_ENV=development
PORT=3000
DATABASE_URL=postgresql://username:password@localhost:5432/promptquest
JWT_SECRET=your-super-secret-jwt-key
OPENAI_API_KEY=sk-your-openai-api-key
CORS_ORIGIN=http://localhost:5173
```

#### Frontend (.env)
```env
VITE_API_URL=http://localhost:3000
VITE_APP_NAME=PromptQuest
```

## 📚 Documentation

- [Architecture](docs/ARCHITECTURE.md) - System design and component interactions
- [API Documentation](docs/API.md) - Backend REST API endpoints
- [Database Schema](docs/DB_SCHEMA.md) - PostgreSQL database design
- [Contributing Guidelines](docs/CONTRIBUTING.md) - Development standards and practices

## 🧪 Testing

```bash
# Run all tests
npm test

# Run backend tests
cd backend && npm test

# Run frontend tests
cd frontend && npm test

# Run with coverage
npm run test:coverage
```

## 🚀 Deployment

### Production Environment
- **Frontend**: Deploy to Vercel
- **Backend**: Deploy to Render
- **Database**: Use Supabase PostgreSQL
- **Domain**: Configure custom domain with SSL

### Environment Setup
1. Set up production database
2. Configure environment variables
3. Run database migrations
4. Deploy backend service
5. Deploy frontend application
6. Configure domain and SSL

## 🤝 Contributing

We welcome contributions! Please see our [Contributing Guidelines](docs/CONTRIBUTING.md) for details.

### Development Workflow
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

### Code Standards
- Follow SOLID principles
- Apply DRY and KISS principles
- Write clean, readable code
- Add comprehensive tests
- Update documentation

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [OpenAI](https://openai.com/) for providing the AI evaluation API
- [Supabase](https://supabase.com/) for database hosting
- [Vercel](https://vercel.com/) for frontend deployment
- [Render](https://render.com/) for backend deployment

## 📞 Support

- **Issues**: [GitHub Issues](https://github.com/yourusername/promptquest/issues)
- **Discussions**: [GitHub Discussions](https://github.com/yourusername/promptquest/discussions)
- **Email**: support@promptquest.com

## 🔮 Roadmap

### v1.1.0 (Planned)
- [ ] Mobile app support
- [ ] Advanced challenge types
- [ ] Social features and sharing
- [ ] Team challenges

### v1.2.0 (Planned)
- [ ] Custom challenge creation
- [ ] Advanced analytics dashboard
- [ ] API for third-party integrations
- [ ] Multi-language support

---

**PromptQuest** - Master prompt engineering through gamified learning! 🎯✨
