# 🌍 GlobeTrotter

A comprehensive travel planning application that helps users plan, organize, and manage their trips with detailed itineraries, activities, and budget tracking.

## ✨ Features

### 🗺️ **Trip Planning**
- Create and manage multiple trips with detailed information
- Add destinations (stops) to your trips with dates
- Organize places to visit within each destination
- Plan activities at each location with time slots

### 📅 **Calendar Integration**
- Visual calendar view of all your planned activities
- Multiple view modes: Month, Week, Day, and Agenda
- Color-coded events by status (Planned, In Progress, Completed, Cancelled)
- Interactive event details and filtering

### 💰 **Budget Management**
- Track estimated costs for activities and places
- Multiple currency support (INR, USD, EUR, GBP, JPY, CAD, AUD)
- Budget overview and expense tracking

### 👥 **User Management**
- User authentication and profiles
- Personal trip management
- Public/private trip visibility settings

### 🎨 **Modern UI/UX**
- Responsive design for desktop and mobile
- Clean, intuitive interface with Tailwind CSS
- Interactive components with smooth animations
- Accessible design patterns

## 🛠️ Tech Stack

### **Frontend**
- **React 19** - Modern React with latest features
- **Vite** - Fast build tool and dev server
- **Tailwind CSS 4** - Utility-first CSS framework
- **Radix UI** - Accessible UI components
- **React Router** - Client-side routing
- **React Big Calendar** - Calendar component
- **Jotai** - State management
- **Lucide React** - Modern icon library
- **date-fns** - Date manipulation
- **Axios** - HTTP client

### **Backend**
- **Node.js** - JavaScript runtime
- **Express.js** - Web application framework
- **MongoDB** - NoSQL database
- **Mongoose** - MongoDB object modeling
- **JWT** - Authentication tokens
- **bcryptjs** - Password hashing
- **Helmet** - Security middleware
- **CORS** - Cross-origin resource sharing

## 🚀 Getting Started

### **Prerequisites**
- Node.js (v18 or higher)
- MongoDB (local or cloud instance)
- Git

### **Installation**

1. **Clone the repository**
   ```bash
   git clone https://github.com/Adi-Chavan/GlobeTrotter.git
   cd GlobeTrotter
   ```

2. **Backend Setup**
   ```bash
   cd backend
   npm install
   
   # Create environment file
   cp .env.example .env
   # Edit .env with your configuration
   
   # Start backend server
   npm run dev
   ```

3. **Frontend Setup**
   ```bash
   cd ../client
   npm install
   
   # Start frontend development server
   npm run dev
   ```

4. **Access the application**
   - Frontend: http://localhost:5173
   - Backend API: http://localhost:5000
   - Health Check: http://localhost:5000/health

### **Environment Variables**

Create a `.env` file in the backend directory:

```env
# Server Configuration
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173

# Database
MONGODB_URI=mongodb://localhost:27017/globetrotter

# JWT
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRE=7d

# Security
BCRYPT_ROUNDS=12
```

## 📁 Project Structure

```
GlobeTrotter/
├── backend/                 # Express.js API server
│   ├── config/             # Database and app configuration
│   ├── middleware/         # Custom middleware
│   ├── models/            # Mongoose models
│   ├── routes/            # API routes
│   ├── scripts/           # Utility scripts
│   └── server.js          # Entry point
│
├── client/                # React frontend
│   ├── public/            # Static assets
│   ├── src/
│   │   ├── components/    # Reusable components
│   │   │   ├── ui/        # UI components (buttons, cards, etc.)
│   │   │   ├── Auth/      # Authentication components
│   │   │   ├── Calendar/  # Calendar components
│   │   │   ├── Profile/   # User profile components
│   │   │   └── Trip/      # Trip-related components
│   │   ├── hooks/         # Custom React hooks
│   │   ├── lib/           # Utility functions and atoms
│   │   ├── App.jsx        # Main app component
│   │   └── main.jsx       # Entry point
│   └── vite.config.js     # Vite configuration
│
└── README.md              # This file
```

## 🔗 API Endpoints

### **Authentication**
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get user profile
- `PUT /api/auth/profile` - Update user profile

### **Trips**
- `GET /api/trips/my` - Get user's trips
- `POST /api/trips` - Create new trip
- `GET /api/trips/:id` - Get trip details
- `PUT /api/trips/:id` - Update trip
- `DELETE /api/trips/:id` - Delete trip

### **Trip Management**
- `POST /api/trips/:id/stops` - Add trip stop
- `POST /api/trips/:tripId/stops/:stopId/places` - Add place
- `POST /api/trips/:tripId/stops/:stopId/places/:placeId/activities` - Add activity


## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the ISC License.

## 🔧 Development Notes

### **Database Schema**
- **Trip** → **Stop** → **Place** → **Activity** (hierarchical structure)
- User authentication with JWT tokens
- Proper indexing for query performance

### **Frontend Architecture**
- Component-based architecture with reusable UI components
- State management with Jotai atoms
- Custom hooks for API interactions
- Responsive design with mobile-first approach

### **Security Features**
- Password hashing with bcrypt
- JWT token authentication
- Rate limiting on API endpoints
- CORS configuration
- Helmet security headers

## 🐛 Known Issues

- Calendar authentication uses temporary development user ID
- File upload for cover photos stores File objects (needs backend integration)
- Some edge cases in date validation may need refinement

## 🚧 Future Enhancements

- [ ] Real-time collaboration on trips
- [ ] Integration with travel APIs (flights, hotels)
- [ ] Offline mode support
- [ ] Mobile app development
- [ ] Advanced budget analytics
- [ ] Trip sharing and social features
- [ ] Weather integration
- [ ] Map integration with routing

## 📞 Support

For support, email your questions or create an issue in the GitHub repository.

---

**Happy Traveling! 🧳✈️**