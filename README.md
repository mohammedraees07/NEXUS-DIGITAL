# Nexus Digital - Full Stack AI Marketing Platform

## 1. Project Setup

### Backend (Server & Database)
1. Navigate to the `backend` folder.
2. Install dependencies:
   ```bash
   npm install express mongoose dotenv cors bcryptjs jsonwebtoken @google/genai stripe
   ```
3. **Important**: Open the `.env` file in the `backend` folder and add your keys (see Section 2).
4. Run the server:
   ```bash
   node server.js
   ```

### Frontend (User Interface)
1. Open a new terminal.
2. Install dependencies (if using a local bundler like Vite/CRA) or just ensure the file server is running if using the raw provided files.
3. The frontend is configured to look for the backend at `http://localhost:5000`.

## 2. API Keys & Configuration

You need to obtain the following keys for the app to function 100%:

### Google Gemini API (For AI Tools)
- **Why?** Powers the Blog Generator, SEO Analyzer, and Chatbot.
- **Where?** Get a free key at [Google AI Studio](https://aistudio.google.com/app/apikey).
- **Action:** Paste it into `backend/.env` as `API_KEY`.

### Stripe (For Payments)
- **Why?** Handles the subscription payments in the "Pricing" section.
- **Where?** Register at [Stripe Dashboard](https://dashboard.stripe.com/register).
- **Action:** 
  1. Get your **Secret Key** (`sk_test_...`) and paste into `backend/.env` as `STRIPE_SECRET_KEY`.
  2. Get your **Publishable Key** (`pk_test_...`) and update `components/PaymentModal.tsx` (Line 10).

### MongoDB (Database)
- **Why?** Stores users, blogs, and messages.
- **Action:** 
  - If you have MongoDB installed locally, the default URI `mongodb://localhost:27017/nexus_digital` works automatically.
  - If using cloud, paste your MongoDB Atlas Connection String into `backend/.env`.

## 3. Features
- **Authentication**: Secure Login/Register with bcrypt hashing.
- **AI Tools**: Content Generation, SEO Analysis, Ad Variations.
- **Payments**: Secure Credit Card processing via Stripe.
- **Admin Dashboard**: Manage users, view contact form submissions, and write blogs.
