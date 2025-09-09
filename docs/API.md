# PromptQuest API Documentation

## Base URL
- Development: `http://localhost:3000`
- Production: `https://api.promptquest.com`

## Authentication

All protected endpoints require a JWT token in the Authorization header:
```
Authorization: Bearer <your-jwt-token>
```

## Response Format

### Success Response
```json
{
  "success": true,
  "data": { ... },
  "message": "Operation successful",
  "timestamp": "2024-01-01T00:00:00Z"
}
```

### Error Response
```json
{
  "success": false,
  "error": "Error message",
  "details": { ... },
  "timestamp": "2024-01-01T00:00:00Z"
}
```

## User Endpoints

### Register User
```http
POST /api/users/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123",
  "nickname": "username"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid",
      "email": "user@example.com",
      "nickname": "username",
      "points": 0,
      "role": "user"
    },
    "token": "jwt-token"
  },
  "message": "User created successfully"
}
```

### Login User
```http
POST /api/users/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid",
      "email": "user@example.com",
      "nickname": "username",
      "points": 150,
      "role": "user"
    },
    "token": "jwt-token"
  },
  "message": "Login successful"
}
```

### Get User Profile
```http
GET /api/users/profile
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "email": "user@example.com",
    "nickname": "username",
    "avatar_url": "https://example.com/avatar.jpg",
    "points": 150,
    "role": "user",
    "status": "active",
    "created_at": "2024-01-01T00:00:00Z"
  }
}
```

### Update User Profile
```http
PUT /api/users/profile
Authorization: Bearer <token>
Content-Type: application/json

{
  "nickname": "new_username",
  "avatar": "https://example.com/new-avatar.jpg"
}
```

### Get Leaderboard
```http
GET /api/users/leaderboard
```

**Query Parameters:**
- `limit` (optional): Number of results (default: 100)
- `offset` (optional): Number of results to skip (default: 0)

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "nickname": "top_user",
      "avatar_url": "https://example.com/avatar.jpg",
      "points": 1000,
      "rank": 1,
      "challenges_completed": 15,
      "average_score": 85.5
    }
  ]
}
```

## Task Endpoints

### Get All Tasks
```http
GET /api/tasks
```

**Query Parameters:**
- `difficulty` (optional): Filter by difficulty (beginner, intermediate, advanced)
- `limit` (optional): Number of results (default: 20)
- `offset` (optional): Number of results to skip (default: 0)

**Response:**
```json
{
  "success": true,
  "data": {
    "tasks": [
      {
        "id": "uuid",
        "title": "Write a Creative Story Prompt",
        "description": "Create a prompt that will generate an engaging short story...",
        "difficulty": "beginner",
        "points_reward": 25,
        "created_by_nickname": "admin",
        "submission_count": 42,
        "created_at": "2024-01-01T00:00:00Z"
      }
    ],
    "pagination": {
      "limit": 20,
      "offset": 0,
      "total": 1
    }
  }
}
```

### Get Task by ID
```http
GET /api/tasks/:id
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "title": "Write a Creative Story Prompt",
    "description": "Create a prompt that will generate an engaging short story...",
    "difficulty": "beginner",
    "points_reward": 25,
    "created_by": "uuid",
    "created_by_nickname": "admin",
    "is_active": true,
    "created_at": "2024-01-01T00:00:00Z"
  }
}
```

### Submit Task Solution
```http
POST /api/tasks/:id/submit
Authorization: Bearer <token>
Content-Type: application/json

{
  "prompt_text": "Write a compelling short story about a time traveler..."
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "submission_id": "uuid",
    "status": "processing"
  },
  "message": "Submission created successfully"
}
```

### Get Task Submissions
```http
GET /api/tasks/:id/submissions
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "task_id": "uuid",
      "prompt_text": "Write a compelling short story...",
      "ai_output": "Great prompt! Your story concept is compelling...",
      "score": 88,
      "points_awarded": 22,
      "status": "completed",
      "created_at": "2024-01-01T00:00:00Z"
    }
  ]
}
```

## Admin Endpoints

### Create Task (Admin Only)
```http
POST /api/tasks
Authorization: Bearer <admin-token>
Content-Type: application/json

{
  "title": "New Challenge",
  "description": "Challenge description...",
  "difficulty": "intermediate",
  "points_reward": 50
}
```

### Update Task (Admin Only)
```http
PUT /api/tasks/:id
Authorization: Bearer <admin-token>
Content-Type: application/json

{
  "title": "Updated Challenge",
  "description": "Updated description...",
  "difficulty": "advanced",
  "points_reward": 100,
  "is_active": true
}
```

### Delete Task (Admin Only)
```http
DELETE /api/tasks/:id
Authorization: Bearer <admin-token>
```

## Error Codes

### HTTP Status Codes
- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `409` - Conflict
- `429` - Too Many Requests
- `500` - Internal Server Error

### Error Types
- `VALIDATION_ERROR` - Input validation failed
- `AUTHENTICATION_ERROR` - Invalid credentials
- `AUTHORIZATION_ERROR` - Insufficient permissions
- `NOT_FOUND` - Resource not found
- `CONFLICT` - Resource already exists
- `RATE_LIMIT_EXCEEDED` - Too many requests
- `INTERNAL_ERROR` - Server error

## Rate Limiting

- **General API**: 100 requests per 15 minutes per IP
- **Authentication**: 10 requests per 15 minutes per IP
- **Submission**: 5 requests per 15 minutes per user

## Webhooks

### Submission Processed
```json
{
  "event": "submission.processed",
  "data": {
    "submission_id": "uuid",
    "user_id": "uuid",
    "task_id": "uuid",
    "score": 85,
    "points_awarded": 42,
    "status": "completed"
  },
  "timestamp": "2024-01-01T00:00:00Z"
}
```

## SDK Examples

### JavaScript/Node.js
```javascript
const axios = require('axios')

const api = axios.create({
  baseURL: 'https://api.promptquest.com',
  headers: {
    'Content-Type': 'application/json'
  }
})

// Add auth token
api.interceptors.request.use(config => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Submit a task
const submitTask = async (taskId, promptText) => {
  try {
    const response = await api.post(`/api/tasks/${taskId}/submit`, {
      prompt_text: promptText
    })
    return response.data
  } catch (error) {
    console.error('Submission failed:', error.response.data)
    throw error
  }
}
```

### Python
```python
import requests

class PromptQuestAPI:
    def __init__(self, base_url, token=None):
        self.base_url = base_url
        self.session = requests.Session()
        if token:
            self.session.headers.update({
                'Authorization': f'Bearer {token}'
            })
    
    def submit_task(self, task_id, prompt_text):
        response = self.session.post(
            f'{self.base_url}/api/tasks/{task_id}/submit',
            json={'prompt_text': prompt_text}
        )
        response.raise_for_status()
        return response.json()
```

## Testing

### Postman Collection
Import the Postman collection from `docs/postman/PromptQuest-API.postman_collection.json`

### cURL Examples
```bash
# Register user
curl -X POST http://localhost:3000/api/users/register \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"password123","nickname":"username"}'

# Get tasks
curl -X GET http://localhost:3000/api/tasks

# Submit task (with token)
curl -X POST http://localhost:3000/api/tasks/uuid/submit \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer your-token" \
  -d '{"prompt_text":"Your prompt here"}'
```
