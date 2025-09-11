# Feature Branch Workflow Guide

## 🌿 Git Feature Branch Workflow

This guide explains how to use feature branches for development in PromptQuest.

## 📋 Workflow Steps

### 1. Create a Feature Branch
```bash
# Switch to main branch and pull latest changes
git checkout main
git pull origin main

# Create and switch to new feature branch
git checkout -b feature/your-feature-name
```

### 2. Develop Your Feature
```bash
# Make your changes
# Edit files, add new features, fix bugs, etc.

# Stage your changes
git add .

# Commit with descriptive message
git commit -m "feat: add new feature description"
```

### 3. Push Feature Branch
```bash
# Push feature branch to GitHub
git push origin feature/your-feature-name
```

### 4. Create Pull Request
1. Go to GitHub repository
2. Click "Compare & pull request"
3. Add description of your changes
4. Request review from team members
5. Merge when approved

### 5. Merge to Main
```bash
# Switch back to main
git checkout main

# Pull latest changes
git pull origin main

# Delete feature branch locally
git branch -d feature/your-feature-name

# Delete feature branch on GitHub
git push origin --delete feature/your-feature-name
```

## 🏷️ Branch Naming Conventions

- `feature/description` - New features
- `bugfix/description` - Bug fixes
- `hotfix/description` - Critical fixes
- `refactor/description` - Code refactoring
- `docs/description` - Documentation updates

## 📝 Commit Message Format

Use conventional commits:
- `feat:` - New feature
- `fix:` - Bug fix
- `docs:` - Documentation changes
- `style:` - Code style changes
- `refactor:` - Code refactoring
- `test:` - Adding tests
- `chore:` - Maintenance tasks

## 🔄 Example Workflow

```bash
# Start new feature
git checkout main
git pull origin main
git checkout -b feature/user-profiles

# Make changes
# ... edit files ...

# Commit changes
git add .
git commit -m "feat: add user profile editing functionality"

# Push feature branch
git push origin feature/user-profiles

# Create PR on GitHub, then merge
# After merge, clean up
git checkout main
git pull origin main
git branch -d feature/user-profiles
git push origin --delete feature/user-profiles
```

## ✅ Benefits

- **Isolated development** - Work on features without affecting main
- **Code review** - PRs allow team review before merging
- **Rollback safety** - Easy to revert if issues arise
- **Collaboration** - Multiple developers can work on different features
- **Clean history** - Main branch stays clean and stable
