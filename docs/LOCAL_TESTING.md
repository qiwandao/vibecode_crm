# PromptQuest Local Testing Guide

## Prerequisites

Before you start, make sure you have the following installed:

- **Node.js** >= 18.0.0 ([Download here](https://nodejs.org/))
- **PostgreSQL** >= 13.0 ([Download here](https://www.postgresql.org/download/))
- **Git** ([Download here](https://git-scm.com/))
- **OpenAI API Key** ([Get one here](https://platform.openai.com/api-keys))

## Step-by-Step Setup

### 1. Clone and Navigate to Project

```bash
# If you haven't already cloned the repository
git clone https://github.com/yourusername/promptquest.git
cd promptquest
```

### 2. Install Dependencies

```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 3. Set Up PostgreSQL Database

#### Option A: Using psql (Command Line)
```bash
# Create database
createdb promptquest

# Connect to database
psql promptquest

# Run schema (in psql)
\i db/schema.sql

# Run seed data (in psql)
\i db/seed.sql

# Exit psql
\q
```

#### Option B: Using pgAdmin (GUI)
1. Open pgAdmin
2. Create a new database called `promptquest`
3. Right-click on the database → Query Tool
4. Copy and paste the contents of `db/schema.sql` and execute
5. Copy and paste the contents of `db/seed.sql` and execute

### 4. Configure Environment Variables

#### Backend Environment (.env)
```bash
# Navigate to backend directory
cd backend

# Copy example file
cp .env.example .env

# Edit the .env file with your values
```

**Required backend .env values:**
```env
NODE_ENV=development
PORT=3000
DATABASE_URL=postgresql://username:password@localhost:5432/promptquest
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRES_IN=7d
OPENAI_API_KEY=sk-your-openai-api-key-here
CORS_ORIGIN=http://localhost:5173
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

#### Frontend Environment (.env)
```bash
# Navigate to frontend directory
cd frontend

# Copy example file
cp .env.example .env

# Edit the .env file
```

**Required frontend .env values:**
```env
VITE_API_URL=http://localhost:3000
VITE_APP_NAME=PromptQuest
VITE_APP_VERSION=1.0.0
```

### 5. Start the Development Servers

#### Terminal 1 - Backend Server
```bash
cd backend
npm run dev
```

You should see:
```
🚀 Server running on port 3000
📊 Health check: http://localhost:3000/health
✅ Database connected successfully
```

#### Terminal 2 - Frontend Server
```bash
cd frontend
npm run dev
```

You should see:
```
  VITE v5.0.0  ready in 500 ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
```

### 6. Test the Application

#### Open in Browser
Navigate to: http://localhost:5173

#### Test Backend API
Open another terminal and test the API:
```bash
# Test health endpoint
curl http://localhost:3000/health

# Test tasks endpoint
curl http://localhost:3000/api/tasks

# Test user registration
curl -X POST http://localhost:3000/api/users/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123","nickname":"testuser"}'
```

## Testing Scenarios

### 1. User Registration and Login
1. Go to http://localhost:5173
2. Click "Login" button
3. Click "Sign up here" link
4. Fill in registration form:
   - Email: test@example.com
   - Password: password123
   - Nickname: testuser
5. Submit and verify successful registration

### 2. Browse Challenges
1. After login, you should see the dashboard
2. Browse available challenges
3. Click on a challenge to view details

### 3. Submit a Challenge
1. Click on a challenge
2. Write a prompt in the text area
3. Click "Submit Prompt"
4. Wait for AI evaluation (this may take a few seconds)
5. View your score and feedback

### 4. View Leaderboard
1. Click "Leaderboard" in the navigation
2. Verify you can see user rankings
3. Check if your points are updated

## Troubleshooting

### Common Issues

#### 1. Database Connection Error
```
Error: connect ECONNREFUSED 127.0.0.1:5432
```
**Solution:**
- Make sure PostgreSQL is running
- Check your DATABASE_URL in backend/.env
- Verify database exists: `psql -l | grep promptquest`

#### 2. Port Already in Use
```
Error: listen EADDRINUSE: address already in use :::3000
```
**Solution:**
- Kill the process using the port: `lsof -ti:3000 | xargs kill -9`
- Or change the PORT in backend/.env

#### 3. OpenAI API Error
```
Error: OpenAI API key not configured
```
**Solution:**
- Make sure you have a valid OpenAI API key
- Check that OPENAI_API_KEY is set in backend/.env
- Verify the key starts with "sk-"

#### 4. CORS Error
```
Access to fetch at 'http://localhost:3000/api/users' from origin 'http://localhost:5173' has been blocked by CORS policy
```
**Solution:**
- Check CORS_ORIGIN in backend/.env matches frontend URL
- Restart the backend server after changing .env

#### 5. Frontend Build Error
```
Failed to resolve import "react"
```
**Solution:**
- Make sure you're in the frontend directory
- Run `npm install` again
- Check Node.js version: `node --version` (should be >= 18)

### Database Issues

#### Reset Database
```bash
# Drop and recreate database
dropdb promptquest
createdb promptquest
psql promptquest -f db/schema.sql
psql promptquest -f db/seed.sql
```

#### Check Database Connection
```bash
# Test connection
psql promptquest -c "SELECT NOW();"

# Check tables
psql promptquest -c "\dt"

# Check sample data
psql promptquest -c "SELECT * FROM users LIMIT 5;"
```

## Development Tools

### Useful Commands

#### Backend
```bash
# Run with auto-restart
npm run dev

# Run tests
npm test

# Check linting
npm run lint

# Build for production
npm run build
```

#### Frontend
```bash
# Run development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Check linting
npm run lint
```

### Database Management

#### Useful SQL Queries
```sql
-- Check all users
SELECT id, email, nickname, points, role FROM users;

-- Check all tasks
SELECT id, title, difficulty, points_reward FROM tasks;

-- Check submissions
SELECT s.id, u.nickname, t.title, s.score, s.points_awarded 
FROM submissions s
JOIN users u ON s.user_id = u.id
JOIN tasks t ON s.task_id = t.id;

-- Check leaderboard
SELECT * FROM user_leaderboard LIMIT 10;
```

## Performance Testing

### Load Testing with cURL
```bash
# Test multiple concurrent requests
for i in {1..10}; do
  curl -X GET http://localhost:3000/api/tasks &
done
wait
```

### Database Performance
```sql
-- Check query performance
EXPLAIN ANALYZE SELECT * FROM user_leaderboard LIMIT 10;

-- Check index usage
SELECT schemaname, tablename, indexname, idx_scan, idx_tup_read, idx_tup_fetch 
FROM pg_stat_user_indexes;
```

## Next Steps

Once you have the application running locally:

1. **Explore the codebase** - Check out the different components and services
2. **Make changes** - Try modifying the UI or adding new features
3. **Run tests** - Execute the test suite to ensure everything works
4. **Check logs** - Monitor console output for any issues
5. **Experiment** - Try different prompts and see how the AI evaluates them

## Getting Help

If you encounter issues:

1. **Check the logs** - Look at both frontend and backend console output
2. **Verify configuration** - Double-check your .env files
3. **Test components** - Try individual API endpoints with cURL
4. **Check database** - Verify data is being stored correctly
5. **Search issues** - Look for similar problems in the repository

## Production Considerations

While testing locally, keep in mind:

- **Environment variables** - Use different values for production
- **Database security** - Use strong passwords and proper access controls
- **API keys** - Never commit real API keys to version control
- **CORS settings** - Configure for your production domain
- **Rate limiting** - Adjust limits based on expected usage

Happy testing! 🚀
