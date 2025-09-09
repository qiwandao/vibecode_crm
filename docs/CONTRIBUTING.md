# Contributing to PromptQuest

Thank you for your interest in contributing to PromptQuest! This document provides guidelines and standards for contributing to the project.

## Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [Development Setup](#development-setup)
- [Coding Standards](#coding-standards)
- [Commit Guidelines](#commit-guidelines)
- [Testing Guidelines](#testing-guidelines)
- [Pull Request Process](#pull-request-process)
- [Issue Reporting](#issue-reporting)

## Code of Conduct

### Our Pledge

We are committed to providing a welcoming and inclusive environment for all contributors. Please:

- Be respectful and constructive
- Focus on what is best for the community
- Show empathy towards other community members
- Accept constructive criticism gracefully
- Help create a positive learning environment

### Unacceptable Behavior

- Harassment, trolling, or inappropriate comments
- Personal attacks or political discussions
- Spam or off-topic discussions
- Any form of discrimination

## Getting Started

### Prerequisites

- Node.js >= 18.0.0
- PostgreSQL >= 13.0
- Git
- OpenAI API key (for development)

### Fork and Clone

1. Fork the repository on GitHub
2. Clone your fork locally:
```bash
git clone https://github.com/yourusername/promptquest.git
cd promptquest
```

3. Add upstream remote:
```bash
git remote add upstream https://github.com/original/promptquest.git
```

## Development Setup

### 1. Install Dependencies

```bash
# Backend dependencies
cd backend
npm install

# Frontend dependencies
cd ../frontend
npm install
```

### 2. Environment Configuration

```bash
# Copy environment files
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env

# Edit with your configuration
# Backend .env
DATABASE_URL=postgresql://username:password@localhost:5432/promptquest
JWT_SECRET=your-secret-key
OPENAI_API_KEY=your-openai-key

# Frontend .env
VITE_API_URL=http://localhost:3000
```

### 3. Database Setup

```bash
# Create database
createdb promptquest

# Run schema
psql -d promptquest -f db/schema.sql

# Seed with sample data
psql -d promptquest -f db/seed.sql
```

### 4. Start Development Servers

```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend
cd frontend
npm run dev
```

## Coding Standards

### General Principles

- **SOLID Principles**: Single responsibility, open/closed, Liskov substitution, interface segregation, dependency inversion
- **DRY**: Don't repeat yourself
- **KISS**: Keep it simple, stupid
- **Clean Code**: Readable, maintainable, and well-documented

### JavaScript/TypeScript Standards

#### Naming Conventions
```javascript
// Variables and functions: camelCase
const userName = 'john_doe'
function calculateUserScore() { }

// Classes: PascalCase
class UserService { }

// Constants: UPPER_SNAKE_CASE
const MAX_RETRY_ATTEMPTS = 3

// Files: kebab-case
user-service.js
task-controller.js
```

#### Function Guidelines
```javascript
// ✅ Good: Single responsibility, clear naming
async function createUser(userData) {
  try {
    validateUserData(userData)
    const hashedPassword = await hashPassword(userData.password)
    return await userRepository.create({
      ...userData,
      password: hashedPassword
    })
  } catch (error) {
    logger.error('Failed to create user', { error: error.message })
    throw new Error('User creation failed')
  }
}

// ❌ Bad: Too long, multiple responsibilities
async function createUserAndSendEmailAndUpdateAnalytics(userData, emailData, analyticsData) {
  // 50+ lines of mixed concerns
}
```

#### Error Handling
```javascript
// ✅ Good: Explicit error handling
try {
  const result = await riskyOperation()
  return { success: true, data: result }
} catch (error) {
  logger.error('Operation failed', { error: error.message })
  return { success: false, error: 'Operation failed' }
}

// ❌ Bad: Silent failures
const result = await riskyOperation() // What if this fails?
```

### React Standards

#### Component Structure
```jsx
// ✅ Good component structure
const UserCard = ({ user, onEdit, onDelete }) => {
  const [isLoading, setIsLoading] = useState(false)
  
  const handleEdit = async () => {
    setIsLoading(true)
    try {
      await onEdit(user.id)
    } catch (error) {
      console.error('Edit failed:', error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="user-card">
      <h3>{user.nickname}</h3>
      <button onClick={handleEdit} disabled={isLoading}>
        {isLoading ? 'Editing...' : 'Edit'}
      </button>
    </div>
  )
}
```

#### Props and State
```jsx
// ✅ Good: Clear prop types and state management
interface UserCardProps {
  user: User
  onEdit: (userId: string) => Promise<void>
  onDelete: (userId: string) => Promise<void>
}

const UserCard: React.FC<UserCardProps> = ({ user, onEdit, onDelete }) => {
  const [isLoading, setIsLoading] = useState(false)
  // Component logic
}
```

### Database Standards

#### Query Guidelines
```sql
-- ✅ Good: Parameterized queries
SELECT id, email, nickname FROM users WHERE id = $1 AND status = $2

-- ❌ Bad: SQL injection risk
SELECT * FROM users WHERE id = ${userId}
```

#### Naming Conventions
```sql
-- Tables: snake_case
CREATE TABLE user_submissions

-- Columns: snake_case
user_id, created_at, is_active

-- Indexes: descriptive names
CREATE INDEX idx_users_email ON users(email)
CREATE INDEX idx_submissions_user_task ON submissions(user_id, task_id)
```

## Commit Guidelines

### Commit Message Format

Use conventional commits format:
```
<type>(<scope>): <description>

[optional body]

[optional footer]
```

### Types
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting, etc.)
- `refactor`: Code refactoring
- `test`: Adding or updating tests
- `chore`: Maintenance tasks

### Examples
```bash
# Feature
git commit -m "feat(auth): add JWT token refresh functionality"

# Bug fix
git commit -m "fix(api): handle null values in user profile endpoint"

# Documentation
git commit -m "docs(api): update authentication endpoints documentation"

# Refactoring
git commit -m "refactor(services): extract AI evaluation logic to separate service"
```

### Commit Best Practices
- Write clear, descriptive commit messages
- Keep commits atomic (one logical change per commit)
- Use present tense ("add feature" not "added feature")
- Reference issues when applicable: "fix(api): resolve user validation error (#123)"

## Testing Guidelines

### Test Structure
```
tests/
├── unit/           # Unit tests
├── integration/    # Integration tests
├── e2e/           # End-to-end tests
└── fixtures/      # Test data
```

### Unit Tests
```javascript
// ✅ Good unit test
describe('UserService', () => {
  describe('createUser', () => {
    it('should create user with valid data', async () => {
      const userData = {
        email: 'test@example.com',
        password: 'password123',
        nickname: 'testuser'
      }
      
      const result = await userService.createUser(userData)
      
      expect(result.success).toBe(true)
      expect(result.user.email).toBe(userData.email)
    })
    
    it('should throw error for invalid email', async () => {
      const userData = {
        email: 'invalid-email',
        password: 'password123',
        nickname: 'testuser'
      }
      
      await expect(userService.createUser(userData))
        .rejects.toThrow('Invalid email format')
    })
  })
})
```

### Integration Tests
```javascript
// ✅ Good integration test
describe('User API', () => {
  it('should register new user', async () => {
    const userData = {
      email: 'newuser@example.com',
      password: 'password123',
      nickname: 'newuser'
    }
    
    const response = await request(app)
      .post('/api/users/register')
      .send(userData)
      .expect(201)
    
    expect(response.body.success).toBe(true)
    expect(response.body.data.user.email).toBe(userData.email)
  })
})
```

### Test Coverage
- Aim for >80% code coverage
- Test both success and error cases
- Mock external dependencies
- Use meaningful test descriptions

## Pull Request Process

### Before Submitting
1. **Sync with upstream**: `git fetch upstream && git merge upstream/main`
2. **Run tests**: `npm test`
3. **Run linting**: `npm run lint`
4. **Check formatting**: `npm run format`
5. **Test manually**: Verify your changes work as expected

### PR Description Template
```markdown
## Description
Brief description of changes

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Testing
- [ ] Unit tests added/updated
- [ ] Integration tests added/updated
- [ ] Manual testing completed

## Checklist
- [ ] Code follows project standards
- [ ] Self-review completed
- [ ] Documentation updated
- [ ] No breaking changes (or documented)
```

### Review Process
1. **Automated checks**: CI/CD pipeline runs tests and linting
2. **Code review**: At least one maintainer reviews the code
3. **Testing**: Reviewer tests the changes
4. **Approval**: Maintainer approves and merges

## Issue Reporting

### Bug Reports
Use the bug report template:
```markdown
## Bug Description
Clear description of the bug

## Steps to Reproduce
1. Go to '...'
2. Click on '...'
3. See error

## Expected Behavior
What should happen

## Actual Behavior
What actually happens

## Environment
- OS: [e.g., Windows 10]
- Browser: [e.g., Chrome 91]
- Version: [e.g., 1.0.0]

## Additional Context
Any other relevant information
```

### Feature Requests
Use the feature request template:
```markdown
## Feature Description
Clear description of the feature

## Use Case
Why is this feature needed?

## Proposed Solution
How should this feature work?

## Alternatives
Other solutions you've considered

## Additional Context
Any other relevant information
```

## Development Workflow

### Branch Naming
- `feature/description`: New features
- `bugfix/description`: Bug fixes
- `hotfix/description`: Critical fixes
- `docs/description`: Documentation updates

### Development Process
1. Create feature branch from `main`
2. Make changes following coding standards
3. Write tests for new functionality
4. Update documentation if needed
5. Run all checks and tests
6. Submit pull request
7. Address review feedback
8. Merge after approval

## Code Review Guidelines

### As a Reviewer
- Be constructive and helpful
- Focus on code quality and standards
- Test the changes thoroughly
- Ask questions if something is unclear
- Approve when ready

### As an Author
- Respond to feedback promptly
- Ask questions if feedback is unclear
- Make requested changes
- Update documentation if needed
- Thank reviewers for their time

## Release Process

### Version Numbering
- **Major** (1.0.0): Breaking changes
- **Minor** (0.1.0): New features
- **Patch** (0.0.1): Bug fixes

### Release Checklist
- [ ] All tests passing
- [ ] Documentation updated
- [ ] Version numbers updated
- [ ] Changelog updated
- [ ] Release notes prepared

## Getting Help

### Resources
- **Documentation**: Check the docs/ folder
- **Issues**: Search existing issues
- **Discussions**: Use GitHub Discussions
- **Code Review**: Ask questions in PR comments

### Contact
- **Maintainers**: @maintainer1, @maintainer2
- **Email**: dev@promptquest.com
- **Discord**: [Join our Discord server]

## Recognition

Contributors will be recognized in:
- CONTRIBUTORS.md file
- Release notes
- Project documentation
- Community highlights

Thank you for contributing to PromptQuest! 🎉
