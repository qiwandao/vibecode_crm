# PromptQuest Database Schema

## Overview

The PromptQuest database uses PostgreSQL with a normalized schema designed for scalability and performance. The schema supports user management, challenge system, submissions, and gamification features.

## Database Design Principles

- **Normalization**: Proper 3NF design to reduce redundancy
- **Performance**: Strategic indexing for common queries
- **Scalability**: UUID primary keys for distributed systems
- **Data Integrity**: Foreign key constraints and check constraints
- **Audit Trail**: Timestamps and status tracking

## Entity Relationship Diagram

```
┌─────────────┐    ┌─────────────┐    ┌─────────────┐
│    Users    │    │    Tasks    │    │ Submissions │
│             │    │             │    │             │
│ id (PK)     │    │ id (PK)     │    │ id (PK)     │
│ email       │◄───┤ created_by  │◄───┤ user_id     │
│ nickname    │    │ title       │    │ task_id     │
│ points      │    │ difficulty  │    │ prompt_text │
│ role        │    │ points_reward│   │ score       │
└─────────────┘    └─────────────┘    └─────────────┘
       │                   │                   │
       │                   │                   │
       ▼                   ▼                   ▼
┌─────────────┐    ┌─────────────┐    ┌─────────────┐
│ User Titles │    │   Titles    │    │   Indexes   │
│             │    │             │    │             │
│ user_id     │    │ id (PK)     │    │ Performance │
│ title_id    │    │ name        │    │ Queries     │
│ earned_at   │    │ min_points  │    │             │
└─────────────┘    └─────────────┘    └─────────────┘
```

## Table Definitions

### Users Table

**Purpose**: Store user accounts and profile information

```sql
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    nickname VARCHAR(50) UNIQUE NOT NULL,
    avatar_url TEXT,
    points INTEGER DEFAULT 0 CHECK (points >= 0),
    role VARCHAR(20) DEFAULT 'user' CHECK (role IN ('user', 'admin', 'moderator')),
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'banned')),
    email_verified BOOLEAN DEFAULT FALSE,
    last_login_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

**Columns:**
- `id`: Primary key (UUID)
- `email`: Unique email address
- `password_hash`: Bcrypt hashed password
- `nickname`: Display name (unique)
- `avatar_url`: Profile picture URL
- `points`: User's total points
- `role`: User role (user/admin/moderator)
- `status`: Account status
- `email_verified`: Email verification status
- `last_login_at`: Last login timestamp
- `created_at`: Account creation time
- `updated_at`: Last update time

**Indexes:**
- `idx_users_email`: On email column
- `idx_users_nickname`: On nickname column
- `idx_users_points`: On points column (DESC)
- `idx_users_role`: On role column
- `idx_users_status`: On status column

### Tasks Table

**Purpose**: Store prompt engineering challenges

```sql
CREATE TABLE tasks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(200) NOT NULL,
    description TEXT NOT NULL,
    difficulty VARCHAR(20) NOT NULL CHECK (difficulty IN ('beginner', 'intermediate', 'advanced')),
    points_reward INTEGER DEFAULT 10 CHECK (points_reward > 0),
    is_active BOOLEAN DEFAULT TRUE,
    created_by UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

**Columns:**
- `id`: Primary key (UUID)
- `title`: Challenge title
- `description`: Detailed challenge description
- `difficulty`: Challenge difficulty level
- `points_reward`: Points awarded for completion
- `is_active`: Whether challenge is active
- `created_by`: Creator user ID (foreign key)
- `created_at`: Creation timestamp
- `updated_at`: Last update timestamp

**Indexes:**
- `idx_tasks_difficulty`: On difficulty column
- `idx_tasks_is_active`: On is_active column
- `idx_tasks_created_by`: On created_by column

### Submissions Table

**Purpose**: Store user submissions and AI evaluation results

```sql
CREATE TABLE submissions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    task_id UUID NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
    prompt_text TEXT NOT NULL,
    ai_output TEXT,
    score INTEGER CHECK (score >= 0 AND score <= 100),
    points_awarded INTEGER DEFAULT 0 CHECK (points_awarded >= 0),
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'completed', 'failed')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Prevent duplicate submissions
    UNIQUE(user_id, task_id)
);
```

**Columns:**
- `id`: Primary key (UUID)
- `user_id`: Submitting user ID (foreign key)
- `task_id`: Task ID (foreign key)
- `prompt_text`: User's prompt submission
- `ai_output`: AI-generated feedback
- `score`: AI evaluation score (0-100)
- `points_awarded`: Points earned from submission
- `status`: Processing status
- `created_at`: Submission timestamp
- `updated_at`: Last update timestamp

**Constraints:**
- Unique constraint on (user_id, task_id) to prevent duplicates
- Check constraints for score and points ranges

**Indexes:**
- `idx_submissions_user_id`: On user_id column
- `idx_submissions_task_id`: On task_id column
- `idx_submissions_created_at`: On created_at column (DESC)
- `idx_submissions_score`: On score column (DESC)
- `idx_submissions_status`: On status column

### Titles Table

**Purpose**: Store achievement titles and their requirements

```sql
CREATE TABLE titles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(50) UNIQUE NOT NULL,
    description TEXT,
    min_points INTEGER NOT NULL CHECK (min_points >= 0),
    max_points INTEGER CHECK (max_points IS NULL OR max_points > min_points),
    icon VARCHAR(50),
    color VARCHAR(7),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

**Columns:**
- `id`: Primary key (UUID)
- `name`: Title name (unique)
- `description`: Title description
- `min_points`: Minimum points required
- `max_points`: Maximum points (NULL for unlimited)
- `icon`: Icon identifier
- `color`: Hex color code
- `is_active`: Whether title is active
- `created_at`: Creation timestamp

### User Titles Table

**Purpose**: Many-to-many relationship between users and titles

```sql
CREATE TABLE user_titles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title_id UUID NOT NULL REFERENCES titles(id) ON DELETE CASCADE,
    earned_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    UNIQUE(user_id, title_id)
);
```

**Columns:**
- `id`: Primary key (UUID)
- `user_id`: User ID (foreign key)
- `title_id`: Title ID (foreign key)
- `earned_at`: When title was earned

**Constraints:**
- Unique constraint on (user_id, title_id) to prevent duplicates

## Views

### User Leaderboard View

**Purpose**: Pre-computed leaderboard for performance

```sql
CREATE VIEW user_leaderboard AS
SELECT 
    u.id,
    u.nickname,
    u.avatar_url,
    u.points,
    ROW_NUMBER() OVER (ORDER BY u.points DESC) as rank,
    COUNT(s.id) as challenges_completed,
    AVG(s.score) as average_score,
    MAX(s.created_at) as last_submission_at
FROM users u
LEFT JOIN submissions s ON u.id = s.user_id AND s.status = 'completed'
WHERE u.status = 'active'
GROUP BY u.id, u.nickname, u.avatar_url, u.points
ORDER BY u.points DESC;
```

**Benefits:**
- Pre-computed rankings for fast queries
- Includes user statistics
- Filters out inactive users

## Functions and Triggers

### Update Timestamp Function

```sql
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';
```

**Purpose**: Automatically update the `updated_at` column on record changes

### Triggers

```sql
-- Users table trigger
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Tasks table trigger
CREATE TRIGGER update_tasks_updated_at BEFORE UPDATE ON tasks
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Submissions table trigger
CREATE TRIGGER update_submissions_updated_at BEFORE UPDATE ON submissions
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
```

## Data Relationships

### One-to-Many Relationships
- Users → Tasks (via created_by)
- Users → Submissions (via user_id)
- Tasks → Submissions (via task_id)

### Many-to-Many Relationships
- Users ↔ Titles (via user_titles table)

### Foreign Key Constraints
- `tasks.created_by` → `users.id`
- `submissions.user_id` → `users.id`
- `submissions.task_id` → `tasks.id`
- `user_titles.user_id` → `users.id`
- `user_titles.title_id` → `titles.id`

## Performance Optimizations

### Indexing Strategy
1. **Primary Keys**: Automatic B-tree indexes
2. **Foreign Keys**: Indexes for join performance
3. **Query Patterns**: Indexes on frequently queried columns
4. **Composite Indexes**: For complex queries
5. **Partial Indexes**: For filtered data

### Query Optimization
- Use EXPLAIN ANALYZE for query analysis
- Optimize JOIN operations
- Use appropriate data types
- Implement connection pooling

## Data Migration

### Schema Changes
1. Create migration scripts
2. Test on development database
3. Backup production data
4. Apply changes during maintenance window
5. Verify data integrity

### Sample Migration Script
```sql
-- Migration: Add new column
ALTER TABLE users ADD COLUMN last_login_at TIMESTAMP WITH TIME ZONE;

-- Migration: Create index
CREATE INDEX idx_users_last_login ON users(last_login_at);

-- Migration: Update data
UPDATE users SET last_login_at = NOW() WHERE last_login_at IS NULL;
```

## Backup and Recovery

### Backup Strategy
- Daily full backups
- Transaction log backups
- Point-in-time recovery capability
- Test restore procedures regularly

### Recovery Procedures
1. Identify the point of failure
2. Restore from appropriate backup
3. Apply transaction logs if needed
4. Verify data integrity
5. Update application if necessary

## Security Considerations

### Data Protection
- Encrypt sensitive data at rest
- Use parameterized queries
- Implement proper access controls
- Regular security audits

### Access Control
- Role-based permissions
- Principle of least privilege
- Regular access reviews
- Audit logging

## Monitoring and Maintenance

### Performance Monitoring
- Query performance tracking
- Index usage analysis
- Connection pool monitoring
- Disk space monitoring

### Maintenance Tasks
- Regular VACUUM operations
- Index maintenance
- Statistics updates
- Log file management
