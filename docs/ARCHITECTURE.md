# PromptQuest Architecture

## System Overview

PromptQuest follows a modern three-tier architecture with clear separation of concerns:

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │   Backend       │    │   Database      │
│   (React)       │◄──►│   (Express)     │◄──►│   (PostgreSQL)  │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │                       │
         │                       │                       │
         ▼                       ▼                       ▼
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Vercel        │    │   Render        │    │   Supabase      │
│   (Hosting)     │    │   (Hosting)     │    │   (Hosting)     │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

## Frontend Architecture

### Component Hierarchy
```
App
├── Navbar
├── Router
│   ├── Dashboard
│   ├── Login
│   ├── Challenge
│   └── Leaderboard
└── Context Providers
    ├── AuthContext
    └── ThemeContext
```

### Key Components

#### Pages
- **Dashboard**: User overview with stats and available challenges
- **Login**: Authentication form with validation
- **Challenge**: Individual challenge interface with submission
- **Leaderboard**: User rankings and statistics

#### Reusable Components
- **Navbar**: Navigation with user state
- **Button**: Styled button component
- **Card**: Content container component
- **Modal**: Overlay dialog component

### State Management
- React Context for global state (auth, theme)
- Local state with useState for component-specific data
- Custom hooks for API interactions

### Styling
- Tailwind CSS for utility-first styling
- Custom CSS classes for complex components
- Responsive design with mobile-first approach

## Backend Architecture

### Layer Structure
```
┌─────────────────────────────────────┐
│           Routes Layer              │
│  (Express routes + validation)      │
├─────────────────────────────────────┤
│         Controllers Layer           │
│    (Business logic + validation)    │
├─────────────────────────────────────┤
│          Services Layer             │
│     (Core business services)        │
├─────────────────────────────────────┤
│          Models Layer               │
│      (Data models + validation)     │
├─────────────────────────────────────┤
│        Database Layer               │
│    (PostgreSQL + connection pool)   │
└─────────────────────────────────────┘
```

### API Design

#### RESTful Endpoints
```
GET    /api/users/profile          # Get user profile
POST   /api/users/register         # Register new user
POST   /api/users/login            # User login
GET    /api/users/leaderboard      # Get leaderboard

GET    /api/tasks                  # Get all tasks
GET    /api/tasks/:id              # Get specific task
POST   /api/tasks                  # Create task (admin)
POST   /api/tasks/:id/submit       # Submit solution
```

#### Response Format
```json
{
  "success": true,
  "data": { ... },
  "message": "Operation successful",
  "timestamp": "2024-01-01T00:00:00Z"
}
```

### Authentication Flow
1. User submits credentials
2. Server validates and hashes password
3. JWT token generated and returned
4. Client stores token and includes in requests
5. Server validates token on protected routes

### AI Integration
- OpenAI API for prompt evaluation
- Asynchronous processing for submissions
- Caching for repeated evaluations
- Fallback handling for API failures

## Database Architecture

### Core Tables

#### Users
- Primary key: UUID
- Authentication: email + password_hash
- Profile: nickname, avatar_url, points
- System: role, status, timestamps

#### Tasks
- Primary key: UUID
- Content: title, description, difficulty
- Rewards: points_reward
- Metadata: created_by, timestamps

#### Submissions
- Primary key: UUID
- Relationships: user_id, task_id
- Content: prompt_text, ai_output
- Results: score, points_awarded, status

### Relationships
- Users → Tasks (one-to-many via created_by)
- Users → Submissions (one-to-many)
- Tasks → Submissions (one-to-many)

### Indexes
- Performance indexes on frequently queried columns
- Composite indexes for complex queries
- Partial indexes for filtered data

## Data Flow

### User Registration
```
Frontend → Backend → Database
    ↓         ↓         ↓
1. Form    2. Validate 3. Hash password
4. Submit  5. Create   6. Store user
7. Token   8. Return   9. Return user
```

### Challenge Submission
```
Frontend → Backend → AI Service → Database
    ↓         ↓          ↓          ↓
1. Submit  2. Validate 3. Evaluate 4. Store result
5. Show    6. Process  7. Generate 8. Update user
   result     async      feedback     points
```

### Leaderboard Query
```
Frontend → Backend → Database
    ↓         ↓         ↓
1. Request 2. Query   3. Aggregate
2. Display 3. Return  4. Return data
   results    data
```

## Security Architecture

### Authentication
- JWT tokens with expiration
- Password hashing with bcrypt
- Role-based access control
- Session management

### Authorization
- Middleware for route protection
- Role-based permissions
- Resource ownership validation
- Admin-only operations

### Data Protection
- Input validation and sanitization
- SQL injection prevention
- XSS protection
- CORS configuration

### API Security
- Rate limiting
- Request validation
- Error handling
- Logging and monitoring

## Performance Considerations

### Frontend
- Code splitting with React.lazy
- Image optimization
- Bundle size optimization
- Caching strategies

### Backend
- Database connection pooling
- Query optimization
- Response caching
- Async processing

### Database
- Proper indexing
- Query optimization
- Connection pooling
- Regular maintenance

## Scalability

### Horizontal Scaling
- Stateless backend design
- Database read replicas
- CDN for static assets
- Load balancing

### Vertical Scaling
- Resource monitoring
- Performance profiling
- Database optimization
- Caching layers

## Monitoring and Logging

### Application Monitoring
- Error tracking
- Performance metrics
- User analytics
- System health checks

### Logging
- Structured logging
- Log levels
- Error tracking
- Audit trails

## Deployment Architecture

### Development
- Local development servers
- Hot reloading
- Development database
- Mock services

### Production
- Containerized deployment
- Environment-specific configs
- Database migrations
- Health checks

### CI/CD Pipeline
- Automated testing
- Code quality checks
- Deployment automation
- Rollback capabilities
