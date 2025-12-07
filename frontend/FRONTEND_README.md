# Cortx AI Frontend

## Overview
React + TypeScript frontend for Cortx AI medical research assistant with ChatGPT-style interface.

## Tech Stack
- **Framework**: React 18 + TypeScript
- **Build Tool**: Vite 7.2.5 (with rolldown)
- **Styling**: Tailwind CSS 4.1.17
- **Routing**: React Router DOM v7
- **HTTP Client**: Axios 1.13.2
- **Markdown**: react-markdown 10.1.0
- **Font**: DM Sans (Google Fonts)

## Project Structure
```
frontend/
├── src/
│   ├── components/
│   │   ├── ChatInput.tsx       # Message input with auto-resize
│   │   ├── ChatMessage.tsx     # Message bubbles with references
│   │   └── Sidebar.tsx         # Conversation list & user profile
│   ├── contexts/
│   │   └── AuthContext.tsx     # Auth state management
│   ├── pages/
│   │   ├── Login.tsx           # Two-step OTP login
│   │   ├── Signup.tsx          # Doctor registration
│   │   └── Chat.tsx            # Main chat interface
│   ├── types/
│   │   └── index.ts            # TypeScript interfaces
│   ├── utils/
│   │   └── axios.ts            # HTTP client with interceptors
│   ├── config/
│   │   └── api.ts              # API endpoints
│   ├── App.tsx                 # Router setup
│   ├── main.tsx                # Entry point
│   └── index.css               # Global styles
├── .env                        # Environment variables
├── index.html                  # HTML template
├── tailwind.config.js          # Tailwind configuration
├── postcss.config.js           # PostCSS configuration
├── package.json                # Dependencies
└── vite.config.ts              # Vite configuration
```

## Features

### Authentication
- **Signup**: Doctor registration with 13 medical specialties
  - Full name, email, password
  - Medical license number, specialty
  - Hospital/clinic name, years of experience
- **Login**: Two-step email + OTP verification
  - 6-digit OTP sent via email
  - JWT token stored in localStorage
  - Auto-redirect on successful auth

### Chat Interface
- **Conversation Management**:
  - Create new conversations
  - List all conversations with message counts
  - Delete conversations
  - Auto-select most recent conversation

- **Message Display**:
  - User/Assistant message bubbles
  - Markdown rendering for formatted text
  - PubMed/PMC reference cards
  - Reference details: title, authors, journal, quartile, citations, DOI
  - Collapsible timing information
  - Loading states with spinners

- **Message Input**:
  - Auto-resize textarea (max 200px)
  - Enter to send, Shift+Enter for new line
  - Disabled during processing
  - Character limit indicator (optional)

### State Management
- **AuthContext**: Global authentication state
  - User profile data
  - JWT token management
  - Login/logout actions
  - Auto-verify token on mount
  - localStorage persistence

### API Integration
- **Axios Instance**: 
  - Base URL: http://localhost:8000
  - Request interceptor: Adds JWT token
  - Response interceptor: Handles 401 (auto-logout)
  - Error handling with user-friendly messages

### Routing
- **Protected Routes**: Redirect to /login if not authenticated
- **Public Routes**: Redirect to /chat if authenticated
- **Routes**:
  - `/` → Redirect to /chat or /login
  - `/login` → Login page
  - `/signup` → Signup page
  - `/chat` → Main chat interface

## Environment Variables
Create `.env` file:
```env
VITE_API_URL=http://localhost:8000
```

## Development

### Install Dependencies
```bash
cd frontend
npm install
```

### Start Development Server
```bash
npm run dev
```
Frontend runs on http://localhost:5173

### Build for Production
```bash
npm run build
```
Output in `dist/` directory

### Preview Production Build
```bash
npm run preview
```

## Styling

### Color Palette
- **Primary**: Sky blue (#0ea5e9, #0284c7, #0c4a6e)
- **Background**: White (#ffffff)
- **Text**: Gray-900 (#111827)
- **Borders**: Gray-100, Gray-200, Gray-300

### Custom CSS Classes
- `.btn-primary`: Primary button with hover effect
- `.btn-secondary`: Secondary button style
- `.input-field`: Text input with focus ring
- `.card`: Card container with shadow
- `.message-bubble`: Base message bubble style
- `.message-user`: User message styling (blue tint)
- `.message-assistant`: Assistant message styling (gray tint)

### Responsive Design
- Mobile-first approach
- Sidebar overlay on mobile (<768px)
- Fixed sidebar on desktop (≥768px)
- Flexible message layout
- Touch-friendly button sizes

## Integration with Backend

### API Endpoints Used
- `POST /api/auth/signup`: Doctor registration
- `POST /api/auth/request-otp`: Request OTP for login
- `POST /api/auth/verify-otp`: Verify OTP and get JWT token
- `GET /api/auth/me`: Verify token and get user profile
- `GET /api/conversations`: List all conversations
- `POST /api/conversations`: Create new conversation
- `GET /api/conversations/{id}/messages`: Get conversation messages
- `POST /api/conversations/{id}/query`: Send medical query
- `DELETE /api/conversations/{id}`: Delete conversation

### Data Flow
1. **Signup**: Form → `/api/auth/signup` → Success message → Redirect to login
2. **Login**: Email → `/api/auth/request-otp` → OTP sent → Verify OTP → JWT token → AuthContext → Redirect to chat
3. **Chat**: Load conversations → Select conversation → Load messages → Send query → Display response with references

## Testing

### Manual Testing Checklist
- [ ] Signup with valid doctor details
- [ ] Receive OTP email (check spam folder)
- [ ] Login with OTP
- [ ] Token persists after page refresh
- [ ] Create new conversation
- [ ] Send medical query
- [ ] View PubMed/PMC references
- [ ] Click reference DOI links
- [ ] Delete conversation
- [ ] Logout
- [ ] Protected routes work
- [ ] Mobile responsive design

### Known Issues
- None currently

## Deployment

### Build Configuration
- Ensure `VITE_API_URL` points to production backend
- Build with `npm run build`
- Deploy `dist/` folder to static hosting (Vercel, Netlify, etc.)

### Production Checklist
- [ ] Update `VITE_API_URL` to production backend URL
- [ ] Test build locally with `npm run preview`
- [ ] Configure CORS on backend for production frontend domain
- [ ] Add custom domain (optional)
- [ ] Enable HTTPS
- [ ] Set up CI/CD (optional)

## Development Tips

### Hot Reload
Vite provides instant hot module replacement. Changes appear immediately without full page reload.

### TypeScript
All components are strongly typed. Refer to `src/types/index.ts` for API response interfaces.

### Debugging
- Use React DevTools for component inspection
- Use Network tab in browser for API calls
- Check console for errors
- Verify token in localStorage (key: `token`)

### Adding Features
1. Update TypeScript interfaces in `src/types/index.ts`
2. Create/modify components in `src/components/`
3. Add API endpoints in `src/config/api.ts`
4. Update Axios calls in page components
5. Test thoroughly before committing

## Resources
- [React Documentation](https://react.dev)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Tailwind CSS](https://tailwindcss.com/docs)
- [Vite Guide](https://vite.dev/guide/)
- [React Router](https://reactrouter.com)
