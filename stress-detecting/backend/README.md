# Stress Detection System - Backend

A comprehensive FastAPI backend for the Stress Detection System that monitors and analyzes user stress levels with role-based access for students, staff, and administrators.

## Features

- **Authentication & Authorization**: JWT-based auth with role-based access control
- **User Management**: Support for Admin, Staff, and Student roles
- **Stress Data Collection**: Record and analyze stress metrics
- **Dashboard Analytics**: Interactive charts and statistics
- **Alert System**: Automated stress level monitoring and alerts
- **RESTful API**: Well-documented API endpoints
- **Database Support**: SQLite, PostgreSQL, MySQL support
- **Security**: CORS, rate limiting, input validation

## Technology Stack

- **Framework**: FastAPI 0.104+
- **Database**: SQLAlchemy ORM with SQLite/PostgreSQL/MySQL
- **Authentication**: JWT with bcrypt password hashing
- **Validation**: Pydantic models
- **Testing**: Pytest
- **Documentation**: Auto-generated OpenAPI/Swagger docs

## Project Structure

```
backend/
├── app/
│   ├── api/
│   │   ├── api_v1/
│   │   │   ├── endpoints/
│   │   │   │   ├── auth.py          # Authentication endpoints
│   │   │   │   ├── users.py         # User management
│   │   │   │   ├── stress_data.py   # Stress data CRUD
│   │   │   │   └── dashboard.py     # Dashboard data
│   │   │   └── api.py               # API router
│   │   └── deps.py                  # Dependencies
│   ├── core/
│   │   ├── config.py                # Configuration
│   │   ├── database.py              # Database setup
│   │   └── security.py              # Security utilities
│   ├── models/
│   │   ├── user.py                  # User model
│   │   ├── stress_data.py           # Stress data models
│   │   └── session.py               # Session models
│   ├── schemas/
│   │   ├── user.py                  # User schemas
│   │   ├── auth.py                  # Auth schemas
│   │   ├── stress_data.py           # Stress data schemas
│   │   └── dashboard.py             # Dashboard schemas
│   ├── services/
│   │   ├── auth_service.py          # Auth business logic
│   │   ├── user_service.py          # User business logic
│   │   ├── stress_analysis_service.py # Stress analysis
│   │   └── dashboard_service.py     # Dashboard logic
│   ├── utils/
│   │   ├── validators.py            # Input validation
│   │   ├── helpers.py               # Utility functions
│   │   └── constants.py             # App constants
│   ├── middleware/
│   │   └── cors.py                  # CORS and middleware
│   └── main.py                      # Application entry point
├── tests/                           # Test files
├── migrations/                      # Database migrations
├── requirements.txt                 # Python dependencies
├── .env.example                     # Environment variables template
├── Dockerfile                       # Docker configuration
└── README.md                        # This file
```

## Quick Start

### Prerequisites

- Python 3.11+
- pip or pipenv

### Installation

1. **Clone the repository**
   ```bash
   cd backend
   ```

2. **Create virtual environment**
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

3. **Install dependencies**
   ```bash
   pip install -r requirements.txt
   ```

4. **Set up environment variables**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

5. **Run the application**
   ```bash
   uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
   ```

6. **Access the API**
   - API: http://localhost:8000
   - Documentation: http://localhost:8000/docs
   - Alternative docs: http://localhost:8000/redoc

## API Endpoints

### Authentication
- `POST /api/v1/auth/register` - Register new user
- `POST /api/v1/auth/login` - User login
- `POST /api/v1/auth/logout` - User logout
- `GET /api/v1/auth/me` - Get current user
- `POST /api/v1/auth/change-password` - Change password

### Users
- `GET /api/v1/users/` - Get all users (Admin)
- `GET /api/v1/users/me` - Get current user profile
- `GET /api/v1/users/{user_id}` - Get user by ID
- `PUT /api/v1/users/me` - Update current user
- `PUT /api/v1/users/{user_id}` - Update user (Admin)

### Stress Data
- `POST /api/v1/stress/` - Create stress entry
- `GET /api/v1/stress/` - Get user stress data
- `GET /api/v1/stress/summary` - Get stress summary
- `GET /api/v1/stress/{entry_id}` - Get specific entry
- `PUT /api/v1/stress/{entry_id}` - Update stress entry
- `DELETE /api/v1/stress/{entry_id}` - Delete stress entry

### Dashboard
- `GET /api/v1/dashboard/admin` - Admin dashboard
- `GET /api/v1/dashboard/student` - Student dashboard
- `GET /api/v1/dashboard/staff` - Staff dashboard

## User Roles

### Student
- Record personal stress data
- View personal dashboard and analytics
- Receive stress alerts and recommendations

### Staff
- View department-level analytics
- Monitor student stress alerts
- Access departmental reports

### Admin
- Full system access
- User management
- System-wide analytics
- Alert management

## Database Models

### User
- Personal information and credentials
- Role-based permissions
- Profile settings

### StressData
- Stress level measurements (0-10 scale)
- Associated factors and context
- Timestamps and metadata

### StressAlert
- Automated alerts for high stress levels
- Acknowledgment tracking
- Alert types and priorities

## Configuration

### Environment Variables

Key environment variables in `.env`:

```bash
# Security
SECRET_KEY="your-secret-key"

# Database
DATABASE_URL="sqlite:///./stress_detection.db"

# CORS
BACKEND_CORS_ORIGINS="http://localhost:3000,http://localhost:5173"

# Admin User
FIRST_SUPERUSER="admin@example.com"
FIRST_SUPERUSER_PASSWORD="admin123"
```

### Database Options

**SQLite (Development)**
```bash
DATABASE_URL="sqlite:///./stress_detection.db"
```

**PostgreSQL (Production)**
```bash
DATABASE_URL="postgresql://user:password@localhost:5432/stress_detection"
```

**MySQL**
```bash
DATABASE_URL="mysql+pymysql://user:password@localhost:3306/stress_detection"
```

## Docker Deployment

1. **Build the image**
   ```bash
   docker build -t stress-detection-backend .
   ```

2. **Run the container**
   ```bash
   docker run -d -p 8000:8000 --env-file .env stress-detection-backend
   ```

## Development

### Running Tests
```bash
pytest
```

### Code Formatting
```bash
black app/
isort app/
```

### Database Migrations
```bash
alembic revision --autogenerate -m "Description"
alembic upgrade head
```

## API Documentation

The API is automatically documented using OpenAPI/Swagger:

- **Swagger UI**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc
- **OpenAPI JSON**: http://localhost:8000/openapi.json

## Security Features

- JWT token authentication
- Password hashing with bcrypt
- CORS protection
- Rate limiting
- Input validation and sanitization
- Security headers middleware

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support and questions, please contact the development team.