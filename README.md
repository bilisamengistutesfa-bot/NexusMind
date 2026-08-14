# NexusMind - The Problem-Solving Network

A modern, real-time social platform for problem-solving, collaboration, and knowledge sharing.

This is the **frontend repository** for NexusMind. The backend is maintained in a separate repository.

## Features

### Core Features
- **Real-time Notifications**: Instant updates for mentions, replies, follows, and solutions
- **Real-time Messaging**: Live chat with conversation management
- **Problem Posts**: Share problems and get solutions from the community
- **Solutions System**: Vote on and mark helpful solutions
- **User Profiles**: Customizable profiles with interests and expertise
- **Social Features**: Follow users, save posts, activity tracking
- **Search**: Global search across users and posts
- **Feedback System**: User feedback collection and management

### Advanced Features
- **Streak System**: Daily engagement tracking with streaks
- **Badge System**: Achievement badges for various activities
- **Expertise Tracking**: Domain-based expertise scores
- **Leaderboards**: Global and domain-specific rankings
- **Personalized Feed**: AI-powered feed personalization

## Tech Stack

### Frontend
- **React 19** with TypeScript
- **Vite** for build tooling
- **React Router** for navigation
- **Firebase** for authentication

### Backend (Separate Repository)
- **Node.js** with Express
- **MongoDB** with Mongoose
- **Firebase Admin** for token verification
- **REST API** for data operations

## Getting Started

### Prerequisites
- Node.js 18+ installed
- Firebase project (for authentication)
- Backend API running (see backend repository)
- Git and GitHub account

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/yourusername/nexusmind-frontend.git
cd nexusmind-frontend
```

2. **Install dependencies**
```bash
npm install
```

3. **Set up Firebase**
   - Create a project at https://console.firebase.google.com
   - Enable Authentication (Email/Password, Google, etc.)
   - Get your Firebase config from Project Settings

4. **Configure environment variables**
```bash
cp .env.example .env
```

Edit `.env` with your credentials:
```env
VITE_API_URL=http://localhost:3001/api
VITE_FIREBASE_API_KEY=your-firebase-api-key
VITE_FIREBASE_AUTH_DOMAIN=your-firebase-auth-domain
VITE_FIREBASE_PROJECT_ID=your-firebase-project-id
# ... other Firebase config
```

5. **Run development server**
```bash
npm run dev
```

Open http://localhost:5173 in your browser.

### Backend Setup

The backend must be running separately. See the [backend repository](https://github.com/yourusername/nexusmind-backend) for setup instructions.

## Deployment

### Frontend (Vercel)

1. Push code to GitHub
2. Import project to Vercel
3. Configure:
   - Framework: Vite
   - Build Command: `npm run build`
   - Output Directory: `dist`
4. Add environment variables:
   - `VITE_API_URL`: Your backend API URL
   - `VITE_FIREBASE_API_KEY`: Your Firebase API key
   - Other Firebase config variables
5. Deploy

### Backend (Render)

The backend is deployed separately to Render. See the [backend repository](https://github.com/yourusername/nexusmind-backend) for deployment instructions.

## Real-Time Features

The application uses polling and real-time updates through the backend API:

- **Notifications**: Polling for new notifications
- **Messaging**: Real-time message updates
- **Posts**: Dynamic feed updates
- **Voting**: Instant vote count updates
- **Profiles**: Real-time profile changes

## Project Structure

```
nexusmind-frontend/
├── src/
│   ├── components/      # React components
│   ├── pages/          # Page components
│   ├── lib/            # API clients and utilities
│   │   ├── apiClient.ts       #Backend API client
│   │   ├── firebase.ts        # Firebase client
│   │   └── personalization.ts # Feed personalization
│   ├── hooks/          # Custom React hooks
│   ├── types.ts        # TypeScript types
│   └── App.tsx         # Main app component
├── public/             # Static assets
└── package.json        # Dependencies
```

## Database Schema

The database (MongoDB) includes collections for:
- **users**: User profiles and settings
- **posts**: Problem posts and content
- **solutions**: Solutions to problems
- **notifications**: Real-time notifications
- **conversations**: Messaging conversations
- **messages**: Individual messages
- **comments**: Post comments
- **feedback**: User feedback
- And more...

See the backend repository for complete Mongoose schema definitions.

## Environment Variables

Required variables in `.env`:

```env
# Backend API
VITE_API_URL=http://localhost:3001/api

# Firebase (for authentication)
VITE_FIREBASE_API_KEY=your-firebase-api-key
VITE_FIREBASE_AUTH_DOMAIN=your-firebase-auth-domain
VITE_FIREBASE_PROJECT_ID=your-firebase-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-firebase-storage-bucket
VITE_FIREBASE_MESSAGING_SENDER_ID=your-firebase-messaging-sender-id
VITE_FIREBASE_APP_ID=your-firebase-app-id
VITE_FIREBASE_MEASUREMENT_ID=your-firebase-measurement-id
```

## API Usage

### Using the API Client

```typescript
import { apiClient } from './lib/apiClient';

// Get posts
const posts = await apiClient.get('/posts');

// Create a post
const post = await apiClient.post('/posts', {
  title: 'My Problem',
  content: 'Description...',
  category: 'technical'
});

// Update user profile
await apiClient.put('/users/profile', {
  bio: 'New bio',
  interests: ['coding', 'design']
});
```

## Security

- **Firebase Authentication**: Secure user authentication
- **JWT Tokens**: Secure API communication
- **CORS Configuration**: Controlled cross-origin access
- **Environment Variables**: Sensitive data never committed to git
- **Backend Validation**: Server-side data validation

## Performance

- **Database Indexes**: Optimized queries for common operations
- **API Caching**: Efficient data fetching
- **Lazy Loading**: Components load data as needed
- **Pagination**: Large datasets are paginated

## Monitoring

Monitor your application through:
- **Vercel Dashboard**: Frontend performance, logs
- **Render Dashboard**: Backend performance, logs (see backend repo)
- **Browser Console**: Client-side errors and warnings

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For issues and questions:
- Open an issue on GitHub
- Check Firebase documentation
- Review the backend repository for API documentation

## Roadmap

- [ ] File upload integration (cloud storage)
- [ ] Video streaming support
- [ ] Advanced analytics dashboard
- [ ] Mobile app (React Native)
- [ ] WebSocket support for real-time features
- [ ] Advanced real-time features (typing indicators, etc.)
