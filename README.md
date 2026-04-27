# 🚀 AdFlow Pro — AI-Powered Ads Marketplace

[![Next.js](https://img.shields.io/badge/Next.js-14-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.3+-38B2AC?style=for-the-badge&logo=tailwind-css)](https://tailwindcss.com/)
[![Supabase](https://img.shields.io/badge/Supabase-Database-3ECF8E?style=for-the-badge&logo=supabase)](https://supabase.com/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-3178C6?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org/)
[![Live Demo](https://img.shields.io/badge/Live_Demo-🚀-FF4B4B?style=for-the-badge)](https://ads-flow-pro-chi.vercel.app/)

**AdFlow Pro** is a state-of-the-art, AI-enhanced global marketplace for advertisements. Designed with a premium dark-mode aesthetic and a robust role-based access control (RBAC) system, it provides a seamless experience for buyers, sellers, and moderators alike.

---

## 🔗 Live Experience
Experience the platform live: **[https://ads-flow-pro-chi.vercel.app/](https://ads-flow-pro-chi.vercel.app/)**

---

## 🔄 Project Workflow

```mermaid
graph TD
    A[User Sign Up] --> B{Role?}
    B -- Client/Seller --> C[Create Ad Listing]
    C --> D[Status: Pending]
    D --> E[Moderator Review]
    E -- Rejected --> F[Update/Fix Ad]
    F --> D
    E -- Approved --> G[Status: Published]
    G --> H[Visible in Marketplace]
    H --> I[Direct Purchase/Favorite]
    
    B -- Moderator/Admin --> E
```

---

## 🏗️ System Architecture

```mermaid
graph LR
    User((User)) <--> NextJS[Next.js 14 Frontend]
    NextJS <--> SupabaseAuth[Supabase Auth]
    NextJS <--> SupabaseDB[(PostgreSQL DB)]
    NextJS <--> SupabaseStorage[Supabase Storage]
    NextJS <--> Realtime[Real-time Sync]
    
    subgraph Cloud
        SupabaseAuth
        SupabaseDB
        SupabaseStorage
        Realtime
    end
```

---

## ✨ Core Functionalities

### 🛍️ Public Marketplace
- **Dynamic Browsing**: Explore a curated list of approved and published advertisements from around the world.
- **Smart Filtering**: Advanced search capabilities by category, city, and price range.
- **Visual Excellence**: High-fidelity ad cards with smooth transitions and premium hover effects.

### 🔐 Authentication & Security
- **Secure Auth**: Powered by Supabase Auth with secure session management.
- **Role-Based Access**: Specialized dashboards for Clients, Moderators, and Admins.
- **Protected Routes**: Middleware-driven route protection ensuring data privacy.

### 📝 Ad Management (Full CRUD)
- **Interactive Forms**: Intuitive ad creation and editing with real-time validation.
- **AI-Powered Content**: (Experimental) Automated generation of ad titles and descriptions for maximum impact.
- **Image Hosting**: Secure image uploads and management via Supabase Storage.

### 🛡️ Moderation System
- **Approval Workflow**: A dedicated panel for moderators to review, approve, or reject pending submissions.
- **Quality Control**: Ensures only high-quality, safe content reaches the public marketplace.

### 💳 Premium Checkout
- **Secure Payments**: A sleek, high-end checkout experience for purchasing items directly.
- **Encrypted Transactions**: Mock API integration showing a production-ready payment flow with visual card previews.

---

## 🔑 Demo Credentials

Use these pre-configured accounts to explore the different perspectives of the platform:

| Role | Email | Password | Permissions |
| :--- | :--- | :--- | :--- |
| **Super Admin** | `admin@example.com` | `admin123` | Full system control, user management, and analytics. |
| **Admin** | `admin@example.com` | `admin123` | System-wide moderation and ad management. |
| **Moderator** | `moderator@example.com` | `moderator123` | Review pending ads, approve/reject content. |
| **Seller / Client** | `test@example.com` | `password123` | Post ads, manage personal inventory, and favorites. |

---

## 🛠️ Tech Stack

- **Frontend**: [Next.js 14](https://nextjs.org/) (App Router), [React 18](https://reactjs.org/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/), [Framer Motion](https://www.framer.com/motion/) (Animations)
- **State Management**: [Zustand](https://github.com/pmndrs/zustand)
- **Backend**: [Supabase](https://supabase.com/) (PostgreSQL, Auth, Realtime, Storage)
- **Icons**: [Heroicons](https://heroicons.com/)

---

## 📁 Project Structure

```bash
Ads_Flow_Pro/
├── app/                  # Next.js App Router (Pages & API)
│   ├── ad/               # Ad details & viewing
│   ├── admin/            # Admin control panel
│   ├── auth/             # Login & Registration
│   ├── dashboard/        # User-specific dashboard
│   ├── marketplace/      # Public browsing area
│   ├── moderator/        # Content moderation panel
│   └── payment/          # Secure checkout flow
├── components/           # Reusable UI Components
│   ├── AdCard.tsx        # Premium ad display card
│   ├── AdForm.tsx        # Dynamic ad creation form
│   ├── Navigation.tsx    # Responsive main menu
│   └── Sidebar.tsx       # Dashboard navigation
├── lib/                  # Utility functions & Supabase client
├── stores/               # Zustand state stores
├── types/                # TypeScript interfaces
└── schema.sql            # Database schema & RLS policies
```

## 📊 Database Entity Relationship
```mermaid
erDiagram
    USERS ||--o{ ADS : "creates"
    USERS ||--o{ FAVORITES : "saves"
    ADS ||--o{ FAVORITES : "is favorited"
    
    USERS {
        uuid id PK
        string name
        string email
        string role
        timestamp created_at
    }
    
    ADS {
        uuid id PK
        string title
        string category
        string city
        decimal price
        string status
        uuid user_id FK
    }
    
    FAVORITES {
        uuid id PK
        uuid user_id FK
        uuid ad_id FK
        timestamp created_at
    }
```

---

## 🚀 Getting Started

### 1. Prerequisites
- Node.js 18+ installed
- A Supabase project created

### 2. Installation
```bash
git clone https://github.com/awaisali022/Ads_Flow_Pro_AI.git
cd Ads_Flow_Pro
npm install
```

### 3. Environment Setup
Create a `.env.local` file in the root directory:
```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
```

### 4. Database Configuration
1. Open your Supabase SQL Editor.
2. Copy and run the contents of `schema.sql` to set up tables and RLS policies.

### 5. Seed Initial Data
```bash
node seed.js
```

### 6. Launch
```bash
npm run dev
```
Navigate to `http://localhost:3000` to see AdFlow Pro in action!

---

## 📜 License
Distributed under the MIT License. See `LICENSE` for more information.

---

<p align="center">
  Built with ❤️ by <b>Awais Ali</b>
</p>