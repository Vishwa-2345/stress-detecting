# Stress Detection System Setup Guide

## Overview
This system enables staff members to send requests to administrators through a web-based interface. Staff can submit various types of requests (resource requests, leave requests, IT support, etc.) and administrators can view, approve, or reject these requests.

## Backend Setup

### 1. Navigate to Backend Directory
```bash
cd "d:\Stress detection\stress-detecting\backend"
```

### 2. Install Dependencies
```bash
pip install -r requirements.txt
```

### 3. Initialize Database
```bash
python -c "from app.core.database import init_db; init_db()"
```

### 4. Start the Backend Server
```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

The backend API will be available at: `http://localhost:8000`
API documentation (Swagger UI): `http://localhost:8000/docs`

## Frontend Setup

### 1. Navigate to Frontend Directory
```bash
cd "d:\Stress detection\stress-detecting\project"
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Start the Development Server
```bash
npm run dev
```

The frontend will be available at: `http://localhost:5173`

## System Features

### For Staff Members:
1. **Submit Requests**: Use the request form to submit various types of requests
   - Resource requests (equipment, supplies, etc.)
   - Leave requests
   - IT support tickets
   - Facility issues
   - Other custom requests

2. **Track Request Status**: View all submitted requests with status tracking
   - Pending: Request submitted, awaiting review
   - In Review: Admin is reviewing the request
   - Approved: Request has been approved
   - Rejected: Request has been rejected with reason

3. **Request Details**: Each request includes:
   - Title and description
   - Request type and priority level
   - Department information
   - Estimated cost (optional)
   - Deadline (optional)
   - Status updates and admin responses

### For Administrators:
1. **Request Management**: View and manage all staff requests
   - Filter by status, type, or priority
   - View requester information and details
   - Assign requests to specific admins

2. **Request Actions**:
   - Approve requests with admin response
   - Reject requests with detailed reasons
   - Mark requests as "In Review"
   - Add internal comments and notes

3. **Dashboard Integration**: Request data is integrated into admin dashboard
   - Request summary statistics
   - Recent requests overview
   - Priority and status breakdowns

## API Endpoints

### Authentication
- `POST /api/v1/auth/login` - User login
- `POST /api/v1/auth/register` - User registration

### Requests
- `GET /api/v1/requests` - Get all requests (admin only)
- `POST /api/v1/requests` - Create new request
- `GET /api/v1/requests/my-requests` - Get user's own requests
- `GET /api/v1/requests/{id}` - Get specific request
- `PUT /api/v1/requests/{id}/status` - Update request status (admin only)
- `GET /api/v1/requests/summary` - Get request statistics (admin only)

### Dashboard
- `GET /api/v1/dashboard/admin` - Admin dashboard data (includes request data)
- `GET /api/v1/dashboard/staff` - Staff dashboard data
- `GET /api/v1/dashboard/student` - Student dashboard data

## Usage Instructions

### For Staff:
1. Login to the system
2. Navigate to the "Requests" tab
3. Fill out the request form on the left side:
   - Enter a clear title and detailed description
   - Select the appropriate request type
   - Set priority level (Low, Medium, High, Urgent)
   - Add department and estimated cost if applicable
   - Set deadline if needed
4. Click "Submit Request"
5. View submitted requests on the right side
6. Track status updates from administrators

### For Administrators:
1. Login with admin credentials
2. Navigate to the "Requests" tab to see all staff requests
3. Use filters to find specific requests by status, type, or priority
4. For pending requests, use action buttons to:
   - **Approve**: Approve the request with optional response message
   - **Reject**: Reject with detailed reason
   - **Mark In Review**: Set status to in-review while processing
5. View request details including requester information
6. Dashboard overview shows request summary statistics

## Database Schema

### Request Model:
- ID, title, description
- Request type (enum)
- Status (pending, in_review, approved, rejected)
- Priority level
- Requester information
- Admin response and rejection reason
- Timestamps for tracking

### Request Comments:
- Comments on requests
- Internal/external comment types
- User attribution and timestamps

## Development Notes

- Backend built with FastAPI and SQLAlchemy
- Frontend built with React, TypeScript, and Tailwind CSS
- Real-time status updates through API polling
- Role-based access control (admin vs staff permissions)
- Responsive design for mobile and desktop use

## Troubleshooting

### Backend Issues:
- Ensure Python dependencies are installed
- Check database connection and initialization
- Verify port 8000 is available

### Frontend Issues:
- Ensure Node.js dependencies are installed
- Check that backend is running on port 8000
- Verify API endpoints are accessible

### Authentication:
- Ensure users are created with appropriate roles
- Check JWT token handling for API requests
- Verify localStorage for token persistence

## Next Steps

1. Create initial admin and staff users
2. Test the request submission workflow
3. Customize request types and priorities as needed
4. Set up email notifications for request updates
5. Add file attachment support for requests
6. Implement request escalation workflows