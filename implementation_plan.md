# OfferHub Sri Lanka — Implementation Plan

Build a production-grade **Deals + Marketplace + Loyalty + Payments + Merchant Platform** in `d:\OfferApp-Own` as a monorepo. All user types (Normal User, Business Owner, Admin) sign in via the **same auth portal** at a single localhost address.

## Existing Reference Project Analysis

I've thoroughly analysed the existing project at `d:\offerApp-17\offerapp`. Here's what's already built:

| Area | Status | Notes |
|------|--------|-------|
| Monorepo structure | ✅ Working | npm workspaces: `apps/admin`, `apps/mobile`, `packages/*`, `functions` |
| Mobile app (Expo) | ✅ Partially built | Home, Search, Saved, Profile, Login, Register, Cart, Admin tab, AI assistant |
| Admin panel (Next.js) | ✅ Partially built | Dashboard, Offers CRUD, Moderation, Categories stub, RBAC auth |
| Firebase Auth | ✅ Working | Email/password, Google stub, admin auto-provisioning |
| Firestore | ✅ Working | `offers`, `admins`, `auditLogs`, `users`, `categories` collections |
| Mock data | ✅ Extensive | 180 products across 18 categories, 30+ Sri Lankan brands |
| Unified dev server | ✅ Working | `dev.mjs` runs Admin(8081) + Mobile(8082) + API(8000) with rewrites |
| Cart & Checkout | ⚠️ Partial | CartContext exists, checkout page is a stub |
| Payment system | ⚠️ Stub | PaymentGatewayScreen exists but limited |
| Loyalty/Rewards | ❌ Missing | Not implemented |
| Business Dashboard | ❌ Missing | No merchant-facing features |
| Notifications (FCM) | ❌ Missing | Local notification lib exists, no FCM |
| Maps/GPS | ❌ Missing | District filter exists, no map integration |
| Advanced Search | ⚠️ Basic | Text search exists, no advanced filters |
| Categories Management | ❌ Stub | Empty page |
| Banner Management | ❌ Missing | No CMS for banners |
| Orders System | ❌ Missing | No order tracking |
| Reviews/Ratings | ❌ Missing | Not implemented |
| Offline Support | ❌ Missing | No caching strategy |

## User Review Required

> [!IMPORTANT]
> **Target Directory**: The plan builds the project in `d:\OfferApp-Own` (your active workspace). Should I:
> - **Option A (Recommended)**: Copy the existing `d:\offerApp-17\offerapp` as a starting base, then enhance it significantly with all missing features?
> - **Option B**: Build from scratch using `offerApp-17` only as a reference for patterns and data?

> [!IMPORTANT]
> **Firebase Configuration**: The `.env.local` currently has placeholder values (`your_api_key_here`). You'll need to provide real Firebase credentials for the app to connect. Do you have an existing Firebase project, or should I set up the code to work with Firebase emulators for local development?

> [!WARNING]
> **Scope vs. Timeline**: This is an extremely large application (comparable to a full startup product). The full spec covers 50+ screens, 15+ Firestore collections, payment integrations, FCM, Google Maps, AI recommendations, etc. I recommend building in **phases** so you get a working app quickly and can iterate. The plan below is structured in 10 phases, roughly ordered by priority.

## Open Questions

1. **Brand Name**: The reference project uses "Offer Lanka". Your prompt says "OfferHub Sri Lanka". Which name should we use?
2. **Payment Gateways**: Real integrations with LankaQR, Genie, FriMi, Koko, MintPay require merchant accounts and API keys. Should these be **simulated** for now, or do you have API credentials?
3. **Google Maps**: Requires a Google Maps API key. Do you have one, or should I use a placeholder with OpenStreetMap fallback?
4. **Voice Search**: Should this use the device's native speech-to-text, or a cloud API?
5. **Redux Toolkit**: The existing project uses React Context. The spec asks for Redux Toolkit. Should I migrate to Redux, or keep the simpler Context pattern for state management?

---

## Proposed Changes

### Phase 1: Project Foundation & Monorepo Setup

Bootstrap the monorepo in `d:\OfferApp-Own` with the proven architecture from the reference project.

#### [NEW] Root monorepo configuration

| File | Purpose |
|------|---------|
| `package.json` | npm workspaces: `apps/admin`, `apps/mobile`, `packages/*`, `functions` |
| `tsconfig.json` | Base TypeScript config |
| `firebase.json` | Firebase project configuration |
| `firestore.rules` | Security rules with RBAC |
| `firestore.indexes.json` | Composite indexes for queries |
| `.env.local` | Firebase credentials (template) |
| `dev.mjs` | Unified dev server launcher |
| `.gitignore` | Standard ignores |

#### [NEW] `packages/shared/` — Shared types & constants

| File | Purpose |
|------|---------|
| `types/index.ts` | TypeScript interfaces: `User`, `Offer`, `Product`, `Order`, `Business`, `Review`, `Coupon`, `RewardPoints`, `Banner`, `Category`, `Notification` |
| `constants/categories.ts` | All 18 categories with icons |
| `constants/brands.ts` | 30+ Sri Lankan brands with logo URLs |
| `constants/districts.ts` | All 26 districts |
| `constants/paymentMethods.ts` | Payment method definitions |

---

### Phase 2: Firebase Backend & Firestore Schema

#### [NEW] Firestore Collections Design

```
├── users/{userId}
│   ├── name, email, phone, profilePic, role ("user"|"business"|"admin")
│   ├── location: { lat, lng, district }
│   ├── preferences: { categories[], brands[], notifications: {} }
│   ├── rewardPoints: number
│   ├── referralCode, referredBy
│   ├── createdAt, lastLoginAt
│   └── Sub-collections:
│       ├── favorites/{offerId}
│       ├── searchHistory/{searchId}
│       ├── shoppingList/{itemId}
│       └── paymentMethods/{methodId}
│
├── businesses/{businessId}
│   ├── ownerId, name, description, logo, coverImage
│   ├── category, location, contactInfo
│   ├── verificationStatus: "pending"|"approved"|"rejected"
│   ├── subscriptionPlan, subscriptionExpiry
│   ├── rating, reviewCount
│   └── createdAt
│
├── offers/{offerId}
│   ├── businessId, title, description, images[]
│   ├── category, subcategory, brand
│   ├── originalPrice, offerPrice, discountPercentage
│   ├── validFrom, validUntil
│   ├── termsAndConditions, location, district
│   ├── type: "discount"|"flash_sale"|"cashback"|"coupon"|"bogo"
│   ├── status: "pending"|"approved"|"rejected"|"expired"
│   ├── featured, sponsored
│   ├── viewCount, saveCount, redeemCount
│   └── createdAt
│
├── products/{productId}
│   ├── businessId, offerId (optional), title, description
│   ├── images[], category, brand
│   ├── price, comparePrice, variants[]
│   ├── stock, sku
│   ├── rating, reviewCount
│   └── createdAt
│
├── orders/{orderId}
│   ├── userId, businessId, items[]
│   ├── subtotal, discount, deliveryFee, total
│   ├── paymentMethod, paymentStatus
│   ├── status: "placed"|"confirmed"|"processing"|"shipped"|"delivered"|"cancelled"
│   ├── shippingAddress, trackingNumber
│   └── createdAt, updatedAt
│
├── reviews/{reviewId}
│   ├── userId, targetType ("offer"|"product"|"business"), targetId
│   ├── rating (1-5), comment, images[]
│   └── createdAt
│
├── coupons/{couponId}
│   ├── code, description, discountType, discountValue
│   ├── minOrderAmount, maxDiscount
│   ├── validFrom, validUntil, usageLimit, usedCount
│   └── businessId (optional — null for platform coupons)
│
├── banners/{bannerId}
│   ├── imageUrl, title, linkType, linkId
│   ├── position, priority, isActive
│   └── validFrom, validUntil
│
├── categories/{categoryId}
│   ├── name, icon, color, parentId (nullable)
│   ├── sortOrder, isActive
│   └── offerCount
│
├── notifications/{notificationId}
│   ├── userId (null for global), title, body, type
│   ├── data: { offerId, productId, orderId }
│   ├── isRead
│   └── createdAt
│
├── rewardPoints/{pointId}
│   ├── userId, points, type ("purchase"|"referral"|"review"|"daily_login"|"redemption")
│   ├── description, relatedId
│   └── createdAt
│
├── admins/{adminId}
│   ├── name, email, role, districts[], permissions[]
│   ├── mfaEnabled, isActive
│   └── lastLogin, createdAt
│
└── auditLogs/{logId}
    ├── adminId, adminEmail, action, targetId, details
    └── timestamp
```

#### [NEW] `firestore.rules` — Enhanced security

- Users can only read/write their own data
- Business owners can manage their own business & offers
- Admins have role-based access (super_admin > regional_admin > moderator > support_agent)
- Public read for approved offers, products, categories, banners
- Immutable audit trail

---

### Phase 3: Authentication System (Unified Portal)

All users (Normal, Business, Admin) use the **same sign-in page**. After authentication, the app checks the user's role and redirects accordingly.

#### Mobile App (`apps/mobile/`)

| File | Purpose |
|------|---------|
| `app/(tabs)/login.tsx` | Unified login — Email/Password + Google + Apple |
| `app/register.tsx` | User registration with role selection (User / Business Owner) |
| `app/verify.tsx` | OTP verification |
| `src/lib/auth.ts` | Auth helper functions |
| `src/lib/firebase.ts` | Firebase initialization |

#### Admin Panel (`apps/admin/`)

| File | Purpose |
|------|---------|
| `src/app/login/page.tsx` | Admin login page |
| `src/components/AuthProvider.tsx` | Auth context with role detection |
| `src/components/RoleGuard.tsx` | Route protection by role |

**Auth Flow:**
```
User opens app → Login screen
  → Enters credentials → Firebase Auth
  → Check Firestore role:
    → "admin" in admins collection → Redirect to Admin Panel
    → "business" in users.role → Redirect to Business Dashboard
    → "user" in users.role → Redirect to Home Screen
```

---

### Phase 4: Mobile App — Core User Experience

#### Home Screen Enhancements (`apps/mobile/`)

| File | Purpose |
|------|---------|
| `app/(tabs)/home.tsx` | **Enhanced** — Hero banner slider, Flash sales countdown, Featured stores, Category grid, AI picks, Nearby offers, Trending |
| `src/components/HeroBanner.tsx` | Auto-sliding banner carousel from Firestore `banners` collection |
| `src/components/FlashSaleTimer.tsx` | Countdown timer component |
| `src/components/CategoryGrid.tsx` | 14-category icon grid |
| `src/components/OfferCard.tsx` | Reusable offer card with store badge, discount %, price, save button |
| `src/components/StoreCircle.tsx` | Brand circle avatar component |
| `src/components/SkeletonLoader.tsx` | Skeleton loading placeholders |

#### Offer Details (`apps/mobile/`)

| File | Purpose |
|------|---------|
| `app/offer/[id].tsx` | **Enhanced** — Full offer detail with image gallery, store info, price comparison, T&C, redeem/share/save buttons, similar offers, reviews |
| `src/components/PriceHistoryChart.tsx` | Price history graph (already exists, enhance) |
| `src/components/ReviewSection.tsx` | Reviews list with ability to add review |
| `src/components/ShareSheet.tsx` | Native share functionality |

#### Search System (`apps/mobile/`)

| File | Purpose |
|------|---------|
| `app/(tabs)/search.tsx` | **Enhanced** — Advanced filters panel (category, brand, location, discount %, price range, rating, expiry), voice search button, recent searches, trending searches |
| `src/components/FilterPanel.tsx` | Slide-up filter modal |
| `src/components/VoiceSearchButton.tsx` | Speech-to-text integration |

#### Profile & Settings (`apps/mobile/`)

| File | Purpose |
|------|---------|
| `app/(tabs)/profile.tsx` | **Enhanced** — Personal info, saved offers, order history, reward points, coupons, notification settings, payment methods, dark mode toggle |
| `src/components/ProfileHeader.tsx` | User avatar, name, points badge |
| `src/components/OrderHistoryList.tsx` | Past orders with status |
| `src/components/RewardPointsCard.tsx` | Points balance & history |

---

### Phase 5: Product Marketplace

| File | Purpose |
|------|---------|
| `app/product/[id].tsx` | Product detail — images gallery, variants, add to cart, reviews, seller info |
| `app/(tabs)/CartScreen.tsx` | **Enhanced** — Full cart with quantity controls, coupon input, price summary |
| `app/(tabs)/checkout.tsx` | **Enhanced** — Shipping address, payment method selection, order summary |
| `app/payment/[orderId].tsx` | Payment processing screen |
| `app/order/[orderId].tsx` | Order confirmation & tracking |
| `src/lib/CartContext.tsx` | **Enhanced** — Persistent cart with AsyncStorage |
| `src/lib/orderService.ts` | Order CRUD operations |
| `src/components/ProductCard.tsx` | Product card for marketplace grid |
| `src/components/QuantitySelector.tsx` | +/- quantity control |
| `src/components/PaymentMethodPicker.tsx` | Sri Lankan payment methods (Visa, MC, LankaQR, Genie, FriMi, Dialog Finance, Koko, MintPay, COD) |

---

### Phase 6: Notifications System

| File | Purpose |
|------|---------|
| `app/notifications.tsx` | **Enhanced** — Categorized notification list (offers, orders, system) |
| `src/lib/notifications.ts` | **Enhanced** — FCM registration, local notification handling |
| `src/lib/notificationPreferences.ts` | User notification preferences |
| `functions/src/notifications.ts` | Cloud Function: send push notifications on offer publish, expiry, flash sale start, price drop |

---

### Phase 7: Loyalty & Rewards System

| File | Purpose |
|------|---------|
| `app/rewards.tsx` | Rewards dashboard — points balance, earn/redeem history, available rewards |
| `src/lib/rewardsService.ts` | Points earning & redemption logic |
| `src/components/RewardCard.tsx` | Individual reward item |
| `functions/src/rewards.ts` | Cloud Function: award daily login points, purchase points, referral bonus |

**Points Structure:**
- Purchase: 1 point per Rs. 100 spent
- Referral: 50 points per successful referral
- Review: 10 points per review
- Daily login: 5 points/day
- Redemption: 100 points = Rs. 50 discount

---

### Phase 8: Business Owner Dashboard

Business owners get a dedicated dashboard accessible from the same app.

| File | Purpose |
|------|---------|
| `app/business/dashboard.tsx` | Business overview — stats, recent orders, offer performance |
| `app/business/offers.tsx` | Manage offers — create, edit, toggle active/inactive |
| `app/business/products.tsx` | Product catalog management |
| `app/business/orders.tsx` | Incoming orders & fulfillment |
| `app/business/analytics.tsx` | Sales charts, offer views, conversion rates |
| `app/business/notifications.tsx` | Push notification composer |
| `app/business/settings.tsx` | Business profile, payment settings |
| `src/lib/businessService.ts` | Business CRUD & analytics queries |

---

### Phase 9: Admin Panel (Next.js) — Full Feature Set

#### [MODIFY] Existing pages + [NEW] missing pages

| File | Action | Purpose |
|------|--------|---------|
| `src/app/page.tsx` | MODIFY | Enhanced dashboard — live stats (users, offers, revenue, orders), activity feed, charts |
| `src/app/offers/page.tsx` | MODIFY | Enhanced — bulk actions, status filters, search |
| `src/app/categories/page.tsx` | MODIFY | **Full CRUD** — add/edit/delete/reorder categories with icons |
| `src/app/moderation/page.tsx` | MODIFY | Enhanced — offer & business approval queue |
| `src/app/users/page.tsx` | NEW | User management — list, search, ban/unban, role assignment |
| `src/app/businesses/page.tsx` | NEW | Business verification — approve/reject, view details |
| `src/app/banners/page.tsx` | NEW | Banner CMS — upload, schedule, reorder |
| `src/app/orders/page.tsx` | NEW | Order oversight — all orders, filter by status |
| `src/app/analytics/page.tsx` | NEW | Revenue analytics — charts, export |
| `src/app/notifications/page.tsx` | NEW | Send global/targeted push notifications |
| `src/app/coupons/page.tsx` | NEW | Platform coupon management |
| `src/app/admin-settings/page.tsx` | MODIFY | Staff onboarding, role management, system config |
| `src/components/Sidebar.tsx` | MODIFY | Add all new navigation links |
| `src/components/StatsCard.tsx` | NEW | Reusable dashboard stat card |
| `src/components/DataTable.tsx` | NEW | Reusable sortable/filterable data table |
| `src/components/ChartWidget.tsx` | NEW | Reusable chart component |

---

### Phase 10: Polish & Production Readiness

| Feature | Implementation |
|---------|---------------|
| **Dark Mode** | Theme context with system preference detection, CSS variables for admin, RN theme for mobile |
| **Skeleton Loading** | Shimmer placeholders on every data-fetching screen |
| **Pull to Refresh** | `RefreshControl` on all scrollable lists |
| **Offline Support** | Firestore persistence enabled, AsyncStorage cache for critical data |
| **Animations** | `react-native-reanimated` for smooth transitions, Animated API for micro-interactions |
| **Responsive Design** | Mobile-first with tablet/desktop adaptations for web view |
| **SEO (Admin)** | Proper meta tags, semantic HTML on admin panel |
| **Performance** | Image lazy loading, query pagination, memoization |
| **Low bandwidth optimization** | Compressed images, minimal bundle size, progressive loading |

---

## Architecture Diagram

```mermaid
graph TB
    subgraph "Client Apps"
        MA["📱 Mobile App<br/>Expo / React Native<br/>Port 8082"]
        AD["🖥️ Admin Panel<br/>Next.js<br/>Port 8081"]
    end
    
    subgraph "Firebase Backend"
        FA["🔐 Firebase Auth"]
        FS["📄 Cloud Firestore"]
        ST["📁 Firebase Storage"]
        FC["🔔 Cloud Messaging"]
        CF["⚡ Cloud Functions"]
    end
    
    subgraph "Services"
        API["🐍 FastAPI<br/>AI/ML Service<br/>Port 8000"]
    end
    
    MA --> FA
    MA --> FS
    MA --> ST
    MA --> FC
    AD --> FA
    AD --> FS
    AD --> ST
    CF --> FC
    CF --> FS
    API --> FS
    
    subgraph "Unified Entry"
        DEV["dev.mjs<br/>Single launcher"]
    end
    
    DEV --> MA
    DEV --> AD
    DEV --> API
```

## Navigation Structure

```mermaid
graph LR
    subgraph "Mobile App Tabs"
        H["🏠 Home"]
        S["🔍 Search"]
        SC["📷 Scan"]
        SV["❤️ Saved"]
        P["👤 Profile"]
    end
    
    subgraph "User Screens"
        OD["Offer Details"]
        PD["Product Details"]
        CT["Cart"]
        CO["Checkout"]
        PM["Payment"]
        OT["Order Tracking"]
        RW["Rewards"]
        NF["Notifications"]
    end
    
    subgraph "Business Screens"
        BD["Business Dashboard"]
        BO["Manage Offers"]
        BP["Manage Products"]
        BOR["Orders"]
        BA["Analytics"]
    end
    
    H --> OD
    H --> PD
    S --> OD
    SV --> OD
    P --> CT
    CT --> CO
    CO --> PM
    PM --> OT
    P --> RW
    P --> BD
    BD --> BO
    BD --> BP
    BD --> BOR
    BD --> BA
```

---

## Verification Plan

### Automated Tests
```bash
# Type checking
npx tsc --noEmit --workspace=apps/admin
npx tsc --noEmit --workspace=apps/mobile

# Build verification
npm run build --workspace=apps/admin

# Start dev servers
node dev.mjs
```

### Manual Verification
1. **Auth Flow**: Register as user → Login → Check home screen loads
2. **Auth Flow**: Login with admin credentials → Check admin redirect
3. **Offers**: Create offer from admin → Verify it appears in mobile app
4. **Cart/Checkout**: Add items → Cart → Checkout → Payment (simulated)
5. **Categories**: Full CRUD in admin panel
6. **Notifications**: Trigger notification from admin → Verify in mobile
7. **Business Dashboard**: Register as business → Add offers → View analytics
8. **Responsive**: Test on mobile viewport (375px), tablet (768px), desktop (1440px)
9. **Dark Mode**: Toggle in profile settings → Verify all screens
10. **Offline**: Disable network → Verify cached data displays

---

## Estimated Effort by Phase

| Phase | Description | Files | Priority |
|-------|-------------|-------|----------|
| 1 | Project Foundation | ~15 | 🔴 Critical |
| 2 | Firebase Schema | ~8 | 🔴 Critical |
| 3 | Auth System | ~10 | 🔴 Critical |
| 4 | Core Mobile UX | ~20 | 🔴 Critical |
| 5 | Marketplace | ~15 | 🟡 High |
| 6 | Notifications | ~5 | 🟡 High |
| 7 | Loyalty System | ~6 | 🟢 Medium |
| 8 | Business Dashboard | ~10 | 🟡 High |
| 9 | Admin Panel | ~20 | 🔴 Critical |
| 10 | Polish | ~15 | 🟢 Medium |

**Total: ~124 files across all phases**
