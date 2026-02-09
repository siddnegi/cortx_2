# CortX Native Mobile App

The React Native mobile app for CortX — an AI-powered clinical decision support tool for healthcare professionals. Built with [Expo](https://expo.dev) (SDK 54), React Native 0.81, and TypeScript.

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
- **`app.json`** — Expo app configuration (name, version, icon, splash screen)
- **`package.json`** — Dependencies and npm scripts
- **`tsconfig.json`** — TypeScript compiler settings
- **`eslint.config.js`** — Code linting rules

---

### Core Folders

#### **`app/`** — File-based Routing (Expo Router)

Navigation structure mirrors folder hierarchy:

- **`_layout.tsx`** — Root layout. Wraps the entire app in `<AuthProvider>` and `<ThemeProvider>` (dark/light mode via React Navigation).
- **`index.tsx`** — Entry/splash screen. Checks `isAuthenticated` from `AuthContext` and redirects to `/(main)/chat` or `/(auth)/landing`.
- **`(auth)/`** — Authentication flow (Stack navigator, `slide_from_right` animation, no headers)
  - `landing.tsx` — Welcome screen with CortX branding, "Register" and "Sign In" buttons
  - `login.tsx` — Email input → calls `sendOTP` → navigates to OTP screen
  - `signup.tsx` — Full registration form with Terms & Privacy Policy modals → calls `register` → navigates to OTP screen
  - `otp.tsx` — OTP verification (shared by login & signup). Receives `email` as route param. Calls `verifyOTP` → navigates to `/(main)/chat`
- **`(main)/`** — Protected screens (Drawer navigator via `expo-router/drawer` with `react-native-gesture-handler`)
  - `chat.tsx` — Main chat interface. Currently renders static mock messages (one `UserMessage`, one `AIMessage` with a mock reference) and a `ChatInput`. Message sending and state management are not yet wired up.
  - `profile.tsx` — User profile display. Currently uses hardcoded user data (not connected to `AuthContext`). Shows Privacy Policy, Terms of Use, and Log Out buttons.
  - `settings.tsx` — Placeholder screen ("Settings Screen - UI components to be implemented")

---

#### **`components/`** — Reusable UI Components

Organized by feature/type. Each subfolder has an `index.ts` barrel file for clean imports.

**`buttons/`** — Action components
| Component | Description |
|---|---|
| `PrimaryButton` | Main CTA — black filled button with white text, loading spinner support |
| `SecondaryButton` | Secondary action — white button with black border, loading spinner support |
| `IconButton` | Icon-only circular button using `@expo/vector-icons` Ionicons |
| `SendButton` | Small round black button with send arrow icon |
| `TextButton` | Text-only button (no background). Also exports `SmallTextButton` — smaller, underlined variant |
| `AddButton` | Round "+" button that opens an `ActionSheetIOS` modal with Image/Camera/Files options |

**`inputs/`** — Form fields
| Component | Description |
|---|---|
| `TextInput` | Generic labeled text input with error/helper text, 50px height, bordered |
| `EmailInput` | Email-specific input with mail icon, email keyboard type, auto-complete |
| `OTPInput` | Single large centered input, number-pad only, letter-spaced. Auto-submits on 6-digit completion |
| `ChatInput` | Row of `AddButton` + multiline text input + `SendButton`. Placeholder "Ask any medical question..." |
| `Checkbox` | Custom checkbox with label text, error state support |
| `Dropdown` | Styled trigger that opens a full-screen modal with scrollable options list and checkmark selection. Exports `DropdownOption` type |

**`forms/`** — Complete form components with validation
| Component | Description |
|---|---|
| `LoginForm` | Title, subtitle, `EmailInput`, "Send OTP" button, "Sign Up" link. Includes email validation |
| `SignupForm` | Scrollable form: Full Name, Email, Specialty dropdown (36 options), HCP-only warning, Medical Council Number, "How did you hear about us?" dropdown (11 options with "other" free text), attestation + terms checkboxes, bottom Privacy/Terms links. Exports `SignupData` interface |
| `OTPForm` | Title, shows email, `OTPInput`, "Verify" button, "Resend OTP" link. Auto-submits on 6-digit completion |
| `ProfileEditForm` | Editable fields: Full Name, Email (disabled), Specialty, Institution, Years of Experience, Country. Save/Cancel buttons with validation |
| `AnswerFeedbackForm` | Modal with free-text input, context-aware checkboxes (positive: Accurate/Actionable/Complete/Helpful; negative: Inaccurate/Insufficient/Didn't Answer/Outdated/Missing Info), and a `DefaultToast` on submit |

**`cards/`** — Container components
| Component | Description |
|---|---|
| `Card` | Generic container with rounded corners, optional border/shadow. Supports `default`, `outlined`, and `elevated` variants. Wraps children in `TouchableOpacity` when `onPress` is provided |
| `ReferenceCard` | Displays citation index `[n]`, clickable underlined title (opens DOI via `expo-web-browser`), truncated authors, italic journal name, pub date, citation count, and quartile badge |

**`chat/`** — Chat message components
| Component | Description |
|---|---|
| `UserMessage` | Right-aligned black bubble with white text. Optional timestamp |
| `AIMessage` | Left-aligned text (no bubble). Below content: thumbs up/down `IconButton`s and copy button. If references exist, renders a "References:" section with `ReferenceCard`s. Opens `AnswerFeedbackForm` modal on thumbs up/down. Feedback submission is TODO |

**`loading/`** — Loading states
| Component | Description |
|---|---|
| `LoadingSpinner` | Centered `ActivityIndicator` wrapper |
| `QueryLoading` | Multi-stage animated loading: three pulsing dots + contextual stage text (e.g., "Retrieving peer-reviewed evidence..."). Uses `react-native-reanimated` for opacity animation. Stages: `searching` → `retrieving` → `analyzing` → `prioritizing` → `synthesizing` |

**`avatars/`**
| Component | Description |
|---|---|
| `Avatar` | Circle avatar — shows image if `source` URI provided, otherwise displays initials on dark background. Sizes: small (32px), medium (48px), large (64px) |

**`navigation/`**
| Component | Description |
|---|---|
| `Header` | 60px header bar: left menu button (if `showMenuButton`), centered tappable "CortX" logo (navigates to chat or landing based on auth), right section (currently empty). Opens `SidePanel` via custom animated modal with spring slide + fade |
| `SidePanel` | "New Session" button, "RECENT SESSIONS" header, scrollable list of sessions (currently 10 hardcoded mock sessions), bottom user profile section with `Avatar` initials + name + specialty + chevron |

**`modal/`** — Legal content modals
| Component | Description |
|---|---|
| `PrivacyPolicy` | Full-page sheet modal with scrollable privacy policy text (13 sections covering data collection, usage, security, rights, GDPR/CCPA). Header with close button |
| `Terms` | Full-page sheet modal with scrollable Terms of Service text (11 sections covering acceptance, medical disclaimer, IP, liability, termination). Header with close button |

**`notifications/`** — In-app notifications
| Component | Description |
|---|---|
| `DefaultToast` | Top-positioned notification that fades/slides in, auto-dismisses (default 3s), tappable to dismiss |
| `DefaultSnackbar` | Bottom-positioned notification that slides up. Color-coded by type (`success`/`error`/`info`) with matching icon. Optional action button. Close button. Auto-dismisses only when no action |

---

#### **`contexts/`** — React Context Providers

**`AuthContext.tsx`** — Authentication state management
- **State**: `user` (User | null), `token` (string | null), `isLoading` (boolean)
- **Derived**: `isAuthenticated` (computed from `!!token && !!user`)
- **Methods**:
  - `register(email, fullName)` — Create new account (currently mock — generates fake token/user)
  - `sendOTP(email)` — Request OTP code (currently mock — console.log only)
  - `verifyOTP(email, otp)` — Verify OTP and login (currently mock — generates fake token/user)
  - `logout()` — Deletes token and user from SecureStore, sets state to null
- **Storage**: Uses `expo-secure-store` for encrypted persistence of `auth_token` and `auth_user` (JSON-serialized). On mount, `useEffect` restores session from storage.

> ⚠️ All auth methods except `logout` are mock implementations — real API integration is pending.

---

#### **`constants/`** — Design System

**`theme.ts`** — Comprehensive light-mode theme configuration
- **Colors**: Monochrome palette (primary: `#000000`, secondary: `#ffffff`, accent: `#4A90E2`), with nested objects for `background` (5 shades), `text` (4 levels), `border` (3), `status` (error/success/warning/info), `ui` (overlay/shadow/disabled)
- **Typography**: 8 presets — h1, h2, h3, body, bodySmall, caption, captionSmall, button — each with fontSize, fontWeight, lineHeight
- **Spacing**: 6 levels — xs (4), sm (8), md (16), lg (24), xl (32), xxl (48)
- **BorderRadius**: sm (4), md (8), lg (12), xl (16), round (9999)
- **Shadows**: 3 presets — small, medium, large — with iOS shadow properties + Android elevation
- **Layout**: maxWidth (600), headerHeight (60), tabBarHeight (50), inputHeight (50)

---

#### **`types/`** — TypeScript Definitions

**`index.ts`** — Shared interfaces
| Type | Fields |
|---|---|
| `User` | id, email, full_name, specialty, institution, years_of_experience, country, medical_council_number |
| `Message` | id, role (`user` \| `assistant`), content, references (Reference[]), created_at, session_id, timing (preprocessing/retrieval/analysis numbers) |
| `Conversation` | id, title, created_at, updated_at, messages (Message[]) |
| `Reference` | title, authors (string[]), journal, publication_date, doi, url, citations_count, quartile, pmid, abstract |
| `AuthContextType` | user, token, isLoading, isAuthenticated, register, sendOTP, verifyOTP, logout |

> Note: `Conversation` and `Message` types are defined but not yet consumed anywhere — they will be used once chat state management and the API layer are implemented.

---

#### **`services/`** — API Layer (Not yet implemented)

Empty folder. Will contain:
- `api.ts` — Axios instance with auth interceptor
- `auth.service.ts` — Auth API calls to FastAPI backend
- `chat.service.ts` — Chat/session API calls

> `axios` is already installed as a dependency.

---

#### **`config/`** — App Configuration (Not yet implemented)

Empty folder. Will contain environment-specific settings (API base URL, feature flags, etc.)

---

#### **`hooks/`** — Custom React Hooks
- `use-color-scheme.ts` — Re-exports React Native's `useColorScheme`
- `use-color-scheme.web.ts` — Web variant, waits for hydration before returning the color scheme (SSR-safe)
- `use-theme-color.ts` — Theme color utilities (incomplete)

---

#### **`assets/`** — Static Files
- `images/` — App images, icons, logos

---

## 🔄 Data Flow

```
User Action (Screen)
    ↓
Form Component (Validation)
    ↓
Context (AuthContext)
    ↓
[TODO] Service Layer (API Calls via Axios)
    ↓
[TODO] FastAPI Backend
```

---

## 📦 Key Dependencies

| Package | Purpose |
|---|---|
| `expo@~54.0.33` | Core Expo SDK |
| `react@19.1.0` / `react-native@0.81.5` | UI framework |
| `expo-router@~6.0.23` | File-based navigation |
| `@react-navigation/drawer` | Drawer navigator for main screens |
| `react-native-reanimated@~4.1.1` | Animations (QueryLoading pulsing dots, SidePanel transitions) |
| `react-native-gesture-handler@~2.28.0` | Gesture support for drawer and modals |
| `expo-secure-store@^15.0.8` | Encrypted auth token/user persistence |
| `axios@^1.13.4` | HTTP client (installed, not yet used) |
| `react-native-markdown-display@^7.0.2` | Markdown rendering (installed, not yet used — intended for AI responses) |
| `expo-web-browser` | Opening reference/citation links in-app |
| `@expo/vector-icons` | Icon library (Ionicons, MaterialIcons) |

---

## 📊 Implementation Progress

### ✅ Complete — UI & Component Library
- Authentication screens (Landing, Login, Signup, OTP) with full validation
- Navigation structure (file-based routing, Stack for auth, Drawer for main)
- Complete design system (theme, spacing, colors, typography, shadows)
- All form components (Login, Signup, OTP, ProfileEdit, AnswerFeedback)
- All input components (Text, Email, OTP, Chat, Checkbox, Dropdown)
- All button variants (Primary, Secondary, Icon, Send, Text, Add)
- Chat message components (UserMessage bubble, AIMessage with references & feedback)
- Card components (generic Card, ReferenceCard with DOI links & quartile badges)
- Loading states (LoadingSpinner, multi-stage QueryLoading animation)
- Navigation components (Header with animated SidePanel)
- Notification components (Toast, Snackbar with type variants)
- Legal modals (Privacy Policy, Terms of Service)
- Avatar component with image/initials fallback
- TypeScript interfaces for all data models
- Auth context with SecureStore persistence (mock implementation)

### ❌ Pending — Core Functionality
- API service layer (`services/` — Axios instance, auth & chat service files)
- App configuration (`config/` — API base URL, environment variables)
- Real backend integration for auth (replace mock implementations in AuthContext)
- Chat state management (message list, session handling, sending messages)
- Chat screen wired to real backend (currently static mock data)
- SidePanel wired to real session history (currently 10 hardcoded mock sessions)
- Profile screen connected to AuthContext user data (currently hardcoded)
- Settings screen UI implementation (currently a placeholder)
- AI response markdown rendering (using installed `react-native-markdown-display`)
- Answer feedback submission to backend (currently console.log)

---

## 🏗️ Architecture & Principles

- **Expo conventions** — File-based routing (`app/`), Expo SDK modules
- **Modular components** — Grouped by type with barrel `index.ts` files for clean imports
- **TypeScript-first** — All components, contexts, and types are strongly typed
- **Composition over configuration** — Small, focused, reusable components composed in screens
- **Separation of concerns** — Screens handle layout, components handle UI, contexts handle state, services handle API calls

---

## Learn More

- [Expo documentation](https://docs.expo.dev/)
- [Expo Router](https://docs.expo.dev/router/introduction/)
- [React Navigation](https://reactnavigation.org/)
