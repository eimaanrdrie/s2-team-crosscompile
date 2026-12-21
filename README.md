
# s2-team-crosscompile · Section 2 · Group 09

CampusEats for IIUM: one app, every member's shop.

Live: https://s2-team-crosscompile.web.app

## Members

| Matric | Role | Shop | Feature | Branch | Folder |
|---|---|---|---|---|---|
| 2413081 | Setup lead | EAQ Restaurant | Surplus Food Share | feature-surplus | src/features/surplus/ |
| 2415805 | Team Member | Kafe Naz | Favourites | feature-favourites | src/features/favourites/ |
| 2411065 | Team Member | Kafe Top Global | Easy Ordering (OKU) | feature-oku | src/features/oku/ |
| 2412663 | Team Member | FAIZ CAFE | Ratings and Reviews | feature-ratings | src/features/ratings/ |
| 2414357 | Team Member | Firas Maju Corner | Order Chat | feature-order-chat | src/features/order-chat/ |



## Features

| Feature | Problem it solves (who it helps) | Screen / route | Firestore data | Planned offline strategy (v1.1) |
|---|---|---|---|---|
| Surplus Food Share | Reduces campus food waste by allowing vendors to offer surplus food at discounted prices and students to access affordable meals. | /surplus | surplusOffers collection with shopId, itemName, originalPrice, discountedPrice, quantity, and pickupDeadline | Cache previously loaded surplus food listings, display an offline notice, and require connectivity for reservations and updates. |
| Favourites | Allows for faster access to a user's preferred vendors and items they particularly like on the menu, prioritising them for the user's own convenience. | /favourites | favourites collection with vendorName, vendorId, shopId, itemName, originalPrice, quantity | Cache previously saved vendors and items as favourites. Require an internet connection to add or remove favourites. |
| Easy Ordering (OKU) | Helps students with visual impairments or mobility issues by providing large text, high contrast, and a one-tap reorder button, making the app accessible for everyone. | /settings (for toggles), /orders (for one-tap reorder), and updated Menu UI | users/{uid}/settings/accessibility document storing largeText (boolean) and highContrast (boolean) preferences | Cache accessibility settings in localStorage and previously loaded orders. Allow users to add previous order items to their local cart while offline, but require an internet connection for order submission. |
| Ratings and Reviews | Lets students give a 1–5 star rating and a short review after collecting an order, so other students can choose shops with confidence and vendors get feedback to improve. | /orders (rate button on collected orders) and /vendor/:id (average rating and reviews) | reviews collection (document ID = orderId, so one review per order) with orderId, shopId, studentUid, rating, comment and createdAt | Cache previously loaded reviews and ratings so they still show offline, display an offline notice, and require an internet connection to submit a review. |
| Order Chat | Allows students and vendors to communicate about a specific order, making it easier to clarify order changes, collection times and order status. | /orders/:orderId/chat | orders/{orderId}/messages subcollection | Cache previously loaded messages and keep unsent messages pending locally. Send pending messages when the internet connection returns. |

## Run it

1. `git clone https://github.com/eimaanrdrie/s2-team-crosscompile.git`
2. `cd s2-team-crosscompile`
3. `npm install`
4. Create `.env.local` with the `VITE_FIREBASE_*` configuration from the group chat. Never commit this file to GitHub.
5. `npm run dev`

## Test accounts (for the demo; passwords shared privately)

| Role | Email |
|---|---|
| Admin | admin@test.com |
| Vendor | vendor@test.com |
| Student | student@test.com |

## Tech

React 19 + Vite · React Router · Context API · Firebase Auth · Cloud Firestore · Firebase Hosting

Planned: vite-plugin-pwa (Workbox) for PWA installation and offline functionality.

Base application: official CampusEats Week 5 starter (Route B), extended with Week 6 and Week 7 shared infrastructure.

Shared infrastructure includes:

- Firebase Authentication with Email/Password and Google sign-in.
- Cloud Firestore integration for vendors, menus and orders.
- Real-time Firestore subscriptions.
- Student, vendor and admin roles.
- Role-based route protection.
- Vendor dashboard and shop management.
- Administrator-only shop seeding.
- Firestore Security Rules with the shared `shopOwner(shopId)` helper.
- Multi-vendor shop ownership.

## Releases

- v1.0: every shop + every feature (screen, data, rule). Deadline: 13 Dec 2026. Production deployment: 21 Dec 2026.
- v1.1 (due 27 Dec 2026): installable PWA with offline functionality for every feature. Pending implementation.

## AI use

See `AI_USAGE.md` (each member logs their own entries under their matric).

<!-- Rules: every member's matric must be in the Members table (the status check reads it).
     Matric numbers and test emails only: no names, phone numbers, real emails or passwords. -->
