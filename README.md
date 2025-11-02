# Contact Management App

A simple CRUD (Create, Read, Update, Delete) contact management application built with:
- **Frontend**: React + Vite
- **Backend**: Node.js + Express
- **Database**: MySQL

## 📁 Project Structure

```
contact-management-app/
├── frontend/               # React + Vite frontend
│   ├── src/
│   │   ├── App.jsx        # Main component
│   │   ├── App.css        # Styles
│   │   ├── main.jsx       # Entry point
│   │   └── index.css      # Global styles
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── backend/                # Node.js + Express backend
│   ├── server.js          # Single file backend
│   └── package.json
├── README.md
└── EC2-DEPLOYMENT-GUIDE.md
```

## ✨ Features

- ✅ Create new contacts
- ✅ View all contacts
- ✅ Update existing contacts
- ✅ Delete contacts
- ✅ Responsive design
- ✅ Simple and clean UI
- ✅ No Redux or complex state management

## 🚀 Local Development Setup

### Prerequisites
- Node.js (v16 or higher)
- MySQL Server
- npm or yarn

### 1. Setup MySQL Database

```sql
-- Login to MySQL
mysql -u root -p

-- Create database
CREATE DATABASE contact_db;

-- Use the database
USE contact_db;

-- Table will be created automatically by the backend
```

### 2. Setup Backend

```bash
# Navigate to backend folder
cd backend

# Install dependencies
npm install

# Edit server.js and update MySQL credentials:
# - host: 'localhost'
# - user: 'root'
# - password: 'your_password'
# - database: 'contact_db'

# Start backend server
npm start
```

Backend will run on: `http://localhost:5000`

### 3. Setup Frontend

```bash
# Open new terminal
# Navigate to frontend folder
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

Frontend will run on: `http://localhost:3000`

## 📡 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/contacts` | Get all contacts |
| GET | `/api/contacts/:id` | Get single contact |
| POST | `/api/contacts` | Create new contact |
| PUT | `/api/contacts/:id` | Update contact |
| DELETE | `/api/contacts/:id` | Delete contact |
| GET | `/health` | Health check |

### Request Body Format (POST/PUT)
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "1234567890"
}
```

## 🧪 Testing the API

### Using cURL:

```bash
# Get all contacts
curl http://localhost:5000/api/contacts

# Create contact
curl -X POST http://localhost:5000/api/contacts \
  -H "Content-Type: application/json" \
  -d '{"name":"John Doe","email":"john@example.com","phone":"1234567890"}'

# Update contact
curl -X PUT http://localhost:5000/api/contacts/1 \
  -H "Content-Type: application/json" \
  -d '{"name":"Jane Doe","email":"jane@example.com","phone":"0987654321"}'

# Delete contact
curl -X DELETE http://localhost:5000/api/contacts/1
```

## 🎨 Screenshots

### Main Interface
- Contact form for adding/editing
- Contact list with cards
- Edit and Delete buttons

## 🔧 Configuration

### Backend Configuration (server.js)
```javascript
// MySQL credentials - Line 14
const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: 'your_password',  // CHANGE THIS
  database: 'contact_db'
});

// Port - Line 8
const PORT = 5000;
```

### Frontend Configuration (App.jsx)
```javascript
// API URL - Line 4
const API_URL = 'http://localhost:5000/api/contacts';
```

For production, update to your EC2 public IP:
```javascript
const API_URL = 'http://your-ec2-ip:5000/api/contacts';
```

## 📦 Build for Production

### Frontend Build
```bash
cd frontend
npm run build
```

Build files will be in `frontend/dist/`

## 🚀 Deployment

See [EC2-DEPLOYMENT-GUIDE.md](./EC2-DEPLOYMENT-GUIDE.md) for detailed instructions on deploying to AWS EC2, including:
- EC2 instance setup
- MySQL installation
- Backend deployment
- Frontend deployment
- Nginx configuration

## 🐛 Troubleshooting

### Backend Issues

**Error: Cannot connect to MySQL**
- Check MySQL is running: `sudo systemctl status mysql`
- Verify credentials in `server.js`
- Check MySQL user permissions

**Port 5000 already in use**
- Change PORT in `server.js`
- Or kill the process: `lsof -ti:5000 | xargs kill`

### Frontend Issues

**CORS Error**
- Ensure backend has `cors` middleware enabled
- Check API_URL is correct

**Cannot fetch contacts**
- Verify backend is running on port 5000
- Check browser console for errors
- Test API endpoint with curl

## 📝 Database Schema

```sql
CREATE TABLE contacts (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL,
  phone VARCHAR(20) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## 🛠️ Tech Stack

- **Frontend**: React 18, Vite 5
- **Backend**: Node.js, Express 4
- **Database**: MySQL 8
- **HTTP Client**: Fetch API
- **Styling**: Pure CSS

## 📄 License

ISC

## 👤 Author

Created for learning purposes

## 🤝 Contributing

This is a simple educational project. Feel free to fork and modify!
