# AdFlow Pro

AI-powered global ads marketplace with public browsing, full CRUD system, role-based moderation, and modern UI.

## Features

- ✅ Public ads marketplace
- ✅ Role-based dashboards (Client, Moderator, Admin)
- ✅ Full CRUD system
- ✅ AI-powered ad generation
- ✅ Real-time updates
- ✅ Modern dark SaaS UI
- ✅ Responsive design

## Tech Stack

- **Frontend**: Next.js 14 (App Router), Tailwind CSS, Zustand, Framer Motion
- **Backend**: Supabase (PostgreSQL + Auth + Storage + Realtime)
- **Deployment**: Vercel/Netlify

## Setup

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up Supabase:
   - Create a new Supabase project
   - Run the SQL schema from `schema.sql` in the Supabase SQL editor
   - Copy your project URL and anon key to `.env.local`:
     ```
     NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
     NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
     SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
     ```

4. Seed sample data:
   ```bash
   node seed.js
   ```

5. Run the development server:
   ```bash
   npm run dev
   ```

6. Open [http://localhost:3000](http://localhost:3000) in your browser

## Sample Test Accounts

Use these credentials to test the application:

### Client Account
- **Email:** `test@example.com`
- **Password:** `password123`
- **Role:** Client
- **Access:** Dashboard, Create Ads, Marketplace

### Demo Accounts (For Manual Testing)
Create additional test accounts with these roles:

#### Moderator Account
- **Email:** `moderator@example.com`
- **Password:** `moderator123`
- **Role:** Moderator
- **Access:** Dashboard, Marketplace, Moderator Panel (approve/reject ads)

#### Admin Account
- **Email:** `admin@example.com`
- **Password:** `admin123`
- **Role:** Admin
- **Access:** All features, Admin Panel, User Management

**Note:** Sample data (10 ads) is automatically seeded when running `node seed.js`

## Database Schema

### Users Table
- id (uuid, FK to auth.users)
- name (text)
- email (text)
- role (client | moderator | admin)
- created_at (timestamp)

### Ads Table
- id (uuid)
- title (text)
- category (text)
- city (text)
- price (decimal)
- description (text)
- image (text)
- status (pending | approved | rejected | published)
- user_id (uuid, FK to users)
- created_at (timestamp)
- updated_at (timestamp)

## Row Level Security (RLS)

- Public can view approved/published ads
- Users can view/edit their own ads
- Admins/Moderators can update all ads

## Roles & Permissions

### Client
- View public ads
- Create, edit, delete own ads
- View dashboard with own stats

### Moderator
- All client permissions
- Approve/reject pending ads
- View moderator panel

### Admin
- All moderator permissions
- User management
- View all ads and analytics

## API Endpoints

All data operations are handled through Supabase client directly:

- `fetchAds()` - Get ads based on user role
- `createAd()` - Create new ad (status: pending)
- `updateAd()` - Update ad (resets to pending)
- `deleteAd()` - Delete ad
- `approveAd()` - Approve ad (moderator/admin only)

## Real-time Updates

Supabase subscriptions automatically sync data across all clients in real-time.

## AI Feature

Mock AI generation for ad titles and descriptions. In production, integrate with OpenAI or similar service.

## Deployment

1. Push to GitHub
2. Connect to Vercel/Netlify
3. Add environment variables
4. Deploy!

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

MIT License