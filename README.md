# Bank360 - Secure Multi-App Banking Dashboard

Bank360 is a secure banking ecosystem featuring a main dashboard, a secondary fraud analyzer application, and a shared backend. It demonstrates advanced concepts like Azure AD integration (mocked), JWT-based cross-app authentication, real-time streaming AI, and complex data management (multi-column sorting).

---

## Setup & Run Instructions

The project is organized as a monorepo. To get started, follow these steps in order:

### 1. Start the Backend API
The backend handles authentication, dummy data generation, and AI streaming.
```bash
cd server
npm install    # First time only
npm run dev    # Starts with nodemon for auto-reload
```
*   **Port**: `3001`
*   **Env Config**: You can adjust `JWT_EXPIRY` in `server/.env`.

### 2. Start the Main Dashboard
The primary portal for customers and bankers.
```bash
cd client
npm install
npm run dev
```
*   **Port**: `5173`

### 3. Start the Fraud Analyzer App
A specialized sub-app launched from the main dashboard.
```bash
cd fraud-app
npm install
npm run dev
```
*   **Port**: `5174`

---

## Azure AD Configuration

Bank360 uses `@azure/msal-react` for enterprise-grade authentication. 

### Identity Provider (MOCK)
For development purposes, the MSAL instance is mocked in `client/src/authConfig.js` to simulate a real Azure AD handshake while allowing local functionality without a live tenant.
*   **Client ID**: `00000000-0000-0000-0000-000000000000`
*   **Authority**: `https://login.microsoftonline.com/common`
*   **Redirect URI**: `http://localhost:5173`

### Session Persistence
To prevent users from being logged out on page refresh, the mock state is persisted in **`sessionStorage`**. Upon every reload, the app:
1.  Retrieves the stored token.
2.  Decodes the JWT payload.
3.  Checks the `exp` claim against current time (`Date.now()`).
4.  Restores or clears the session accordingly.

---

## JWT Flow Between Applications

Authentication is stateless and flows through JSON Web Tokens (JWT).

### 1. Minting (The Login)
When a user signs in, the **Backend** issues a signed JWT using a private `MOCK_SECRET_KEY`. This token contains user roles (`admin`, `staff`) and the expiration timestamp.

### 2. Validation
All requests from the React apps to the Backend carry this token in the `Authorization: Bearer` header. The Backend middleware (`/server/middleware/auth.js`) verifies the cryptographic signature.

### 3. Cross-App Launch (The Redirect)
When launching the **Fraud Analyzer** from the Dashboard:
1.  The Dashboard sends the user's current token to the Backend.
2.  The Backend verifies it and issues a specialized, short-lived "Launch Token".
3.  The Dashboard redirects the user to the Fraud App URL with the token appended as a query parameter (`?token=...`).
4.  The Fraud App reads this token, validates it, and establishes a local session.

### 4. Automatic Expiry
If the JWT expires while the user is active, the app will:
*   Catch the `401 Unauthorized` response from the API.
*   Instantly trigger a global logout and redirect to the **Sign-in page**.

---

## Chatbot Streaming Implementation

The chatbot leverages **Server-Sent Events (SSE)** to provide a smooth, ChatGPT-like typing experience.

1.  **Request**: The Client initiates an `EventSource` connection to `/api/chat/stream?prompt=...`.
2.  **Streaming**: The Backend breaks the AI response into small chunks and sends them one by one through the open HTTP connection.
3.  **Real-time Rendering**: In `client/src/components/Chatbot.jsx`, the response state is updated cumulatively as each chunk arrives.
4.  **Completion**: When the Backend sends the `[DONE]` signal, the connection is closed, and the full message is finalized in the chat history.

