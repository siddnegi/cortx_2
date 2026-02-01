# CortX Native Mobile App

This is the React Native mobile application for CortX, built with [Expo](https://expo.dev) and TypeScript.

## Get Started

1. Install dependencies
   ```bash
   npm install
   ```

2. Start the development server
   ```bash
   npx expo start
   ```

3. Run on your device
   - Scan QR code with Expo Go app (iOS/Android)
   - Press `i` for iOS simulator
   - Press `a` for Android emulator

---

## 📁 Code Structure

### Root Configuration
- **`app.json`** - Expo app configuration (name, version, icon, splash screen)
- **`package.json`** - Dependencies and npm scripts
- **`tsconfig.json`** - TypeScript compiler settings
- **`eslint.config.js`** - Code linting rules

---

### Core Folders

#### **`app/`** - File-based Routing (Expo Router)
Navigation structure mirrors folder hierarchy:

- **`_layout.tsx`** - Root layout, wraps entire app with `<AuthProvider>`
- **`index.tsx`** - Entry point, redirects to `/landing` or `/chat` based on auth
- **`(auth)/`** - Authentication screens (Stack navigator)
  - `landing.tsx` - Welcome screen with Sign In/Sign Up buttons
  - `login.tsx` - Email input for existing users
  - `signup.tsx` - Registration form with validation
  - `otp.tsx` - OTP verification screen
- **`(main)/`** - Protected screens (Drawer navigator)
  - `chat.tsx` - Main chat interface
  - `profile.tsx` - User profile display
  - `settings.tsx` - App settings with logout

---

#### **`components/`** - Reusable UI Components

Organized by feature/type for modularity:

**`buttons/`** - Action components
- `PrimaryButton` - Main CTAs (black background)
- `SecondaryButton` - Secondary actions (white with border)
- `IconButton` - Icon-only buttons
- `SendButton` - Chat-specific send button
- `TextButton` - Text links (e.g., "Resend OTP")

**`inputs/`** - Form fields
- `TextInput` - Generic text input with labels
- `EmailInput` - Email with validation icon
- `OTPInput` - 6-digit code input
- `ChatInput` - Multiline chat input
- `Dropdown` - Modal-based select with options
- `Checkbox` - Checkbox with label and error states

**`forms/`** - Complete form components
- `LoginForm` - Email input form
- `SignupForm` - Full registration (email, name, specialty, medical council number, checkboxes)
- `OTPForm` - OTP verification with resend
- `ProfileEditForm` - Edit user profile details

**`cards/`** - Container components
- `Card` - Generic card container with variants
- `ReferenceCard` - Citation display with metadata

**`loading/`** - Loading states
- `LoadingSpinner` - Generic spinner
- `QueryLoading` - Multi-stage query loading animation

**`avatars/`**
- `Avatar` - User avatar with initials fallback

**`navigation/`**
- `Header` - Custom "CortX" header with menu/logout

**`chat/`** - Chat-specific components (to be implemented)

**`ui/`** - Expo template components
- `collapsible.tsx` - Accordion component (for reference cards)

---

#### **`contexts/`** - React Context Providers

**`AuthContext.tsx`** - Authentication state management
- **State**: `user`, `token`, `isLoading`, `isAuthenticated`
- **Methods**: 
  - `register(email, fullName)` - Create new account
  - `sendOTP(email)` - Request OTP code
  - `verifyOTP(email, otp)` - Verify OTP and login
  - `logout()` - Clear session
- **Storage**: Uses `expo-secure-store` for encrypted token persistence

---

#### **`constants/`** - Design System

**`theme.ts`** - Comprehensive theme configuration
- **Colors**: Primary, secondary, text, background, status colors
- **Typography**: Font sizes, weights, line heights (h1, h2, h3, body, caption)
- **Spacing**: Consistent scale (xs: 4, sm: 8, md: 16, lg: 24, xl: 32, xxl: 48)
- **BorderRadius**: Corner radius values (sm, md, lg, xl, round)
- **Shadows**: Shadow presets (small, medium, large)
- **Layout**: App-wide layout constants (maxWidth, headerHeight, etc.)

---

#### **`types/`** - TypeScript Definitions

**`index.ts`** - Shared interfaces
- `User` - User profile (id, email, full_name, specialty, etc.)
- `Message` - Chat message (role, content, references, timing)
- `Conversation` - Chat session (id, title, messages)
- `Reference` - Citation metadata (title, authors, journal, DOI, quartile)
- `AuthContextType` - Auth context interface

---

#### **`services/`** - API Layer (Step 6 - Not yet implemented)
Will contain:
- `api.ts` - Axios instance with auth interceptor
- `auth.service.ts` - Auth API calls to FastAPI backend
- `chat.service.ts` - Chat API calls

---

#### **`config/`** - App Configuration
Environment-specific settings (API URLs, feature flags)

---

#### **`hooks/`** - Custom React Hooks
- `use-theme-color.ts` - Theme color utilities
- `use-color-scheme.ts` - Light/dark mode detection

---

#### **`assets/`** - Static Files
- `images/` - App images, icons, logos

---

## 🔄 Data Flow

```
User Action (Screen)
    ↓
Form Component (Validation)
    ↓
Context (AuthContext/ChatContext)
    ↓
[Future] Service Layer (API Calls)
    ↓
[Future] FastAPI Backend
```

---

## 📊 Implementation Progress

✅ **Complete**
- Authentication UI (Landing, Login, Signup, OTP)
- Form validation and error handling
- Navigation structure (file-based routing)
- Design system (theme, spacing, colors)
- Reusable component library

⏳ **In Progress**
- Chat components (Step 3)

❌ **Pending**
- Chat UI implementation
- Settings screen UI
- Profile screen UI
- API service layer
- Backend integration

---

## 🏗️ Folder Structure Philosophy

This structure follows:
- **Expo conventions** for routing (`app/`) and project setup
- **React best practices** for contexts and hooks
- **Modular organization** - components grouped by type for reusability
- **TypeScript-first** - All components and utilities are strongly typed

**Key principles:**
- Keep files small and focused
- Composition over configuration
- Reusable components in `components/`, feature-specific logic in screens

---

## Learn More

- [Expo documentation](https://docs.expo.dev/)
- [Expo Router](https://docs.expo.dev/router/introduction/)
- [React Navigation](https://reactnavigation.org/)

## Community

- [Expo on GitHub](https://github.com/expo/expo)
- [Discord community](https://chat.expo.dev)
