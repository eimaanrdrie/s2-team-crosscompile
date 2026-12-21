# AI Usage Log

## 2413081 — Setup Lead

### Group Project Setup (3 December 2026)

- **Tool(s):** ChatGPT / Codex

- **What I asked for:** I asked AI to help me understand the group project requirements and identify the tasks needed for the 4 December checkpoint. I used it to clarify the GitHub collaboration workflow, branch protection, Firebase configuration and the differences between the individual lab requirements and the group project requirements.

  As I was using the official Week 5 starter, I requested step-by-step guidance and full-file code suggestions for adapting the Week 6 and Week 7 functionality to the shared application. This included Firestore integration, user roles, vendor ownership, security rules and admin-only shop seeding. I also asked for feedback on the shared codebase and guidance on planning my Surplus Food Share feature.

- **What I kept, changed or rejected, and why:** I kept the official Week 5 starter and extended it with the shared functionality required for the group project. I used the suggested code as a reference when making changes to the project files and followed the group requirements instead of repeating the individual matric-based lab features.

  I configured the GitHub repository, branch protection and shared Firebase project, set up the environment variables and Firebase configuration files, and worked on a separate `setup-firebase` branch. I retained my EAQ Restaurant data with matric-prefixed IDs and used the shared `shopOwner(shopId)` helper for vendor ownership checks. I also used a pull request to integrate the infrastructure into `main`.

  I created the admin and vendor accounts, seeded EAQ Restaurant, assigned its ownership in Firestore and tested the application using the vendor and student accounts. I chose Surplus Food Share as my individual feature and updated the README with its proposed route, Firestore data and offline strategy. I deferred the feature implementation and PWA work to their respective milestones.

- **One thing the AI got wrong and how I fixed it:** During the Firebase setup, the initial ownership instructions assumed that the seeded vendor document already contained an `ownerUid` field. When I inspected the EAQ Restaurant document in Firestore, the field was missing. I added `ownerUid` manually as a string using the UID of my separate vendor account, checked that the account had the `vendor` role, and tested the vendor dashboard after assigning ownership. This helped me understand the relationship between Firebase Authentication UIDs, Firestore user roles and shop ownership.

### v1.0 — Surplus Food Share (14 December 2026)

- **AI tool used:** ChatGPT.
- **What I asked for:** Assistance in implementing Surplus Food Share using the existing React and Firebase architecture. This included the student interface, vendor management interface, Firestore data model, reservation transactions, security rules and testing procedures.
- **What I kept, changed or rejected, and why:** I retained the existing application architecture, authentication, vendor dashboard and visual design. I used the AI-generated implementation with a pending reservation workflow that reduces available stock upon vendor confirmation. Offline functionality was deferred to v1.1.
- **How I verified the result:** I installed the implementation locally, completed the production build and manually tested offer creation, student reservations, vendor confirmation, stock reduction, rejection and cross-shop functionality using the shared Firebase project. I also performed allowed and denied Rules Playground tests. The vendor ownership simulation initially returned an execution error, while the student ownership, unauthenticated access and cross-shop denial tests produced the expected results.


### v1.0 - Final Integration and Deployment (21 December 2026)

- **Tool(s):** ChatGPT.
- **What I asked for:** I requested assistance in reviewing the integrated group repository, preparing deployment commands, comparing local and published Firestore security rules, and preparing a manual acceptance testing checklist.
- **What I kept, changed or rejected, and why:** I retained the existing five feature implementations and shared application architecture. I chose manual testing instead of introducing Firebase Emulator or additional dependencies. I deferred optional security enhancements and PWA implementation to avoid unnecessary changes to the integrated v1.0 application.
- **One thing the AI got wrong and how I fixed it:** The initial recommendation introduced additional security hardening and emulator testing before deployment. I clarified that the immediate objective was to complete the existing v1.0 requirements using the shared Firebase project. I retained the existing integrated rules and used Firebase CLI validation and manual testing instead.
- **Verification:** Dependency installation reported zero vulnerabilities. Lint completed with zero warnings and zero errors across 65 files. The production build succeeded. Firestore rules compiled successfully during a dry run. Firebase Hosting and Firestore rules were deployed successfully from commit de09c20.
- **Deployment URL:** https://s2-team-crosscompile.web.app

## 2414357 — Team Member

### Group Project Setup (4 December 2026)

- **Tool(s):** ChatGPT

- **What I asked for:** I used ChatGPT to guide me through the CampusEats group project setup, including checking my Firebase project access understanding the Git branch workflow and adding my shop information to `public/api/vendors.json`. I also asked for help reviewing the JSON structure and updating the project documentation. I asked ChatGPT to help me understand Feature 11 — Order Chat. This feature allows a student and a vendor to communicate about a specific order. I also asked for guidance on documenting the feature in the README, including its proposed screen route, Firestore data structure and offline strategy.

- **What I kept, changed or rejected, and why:** I kept the step-by-step Git guidance and used the suggested JSON structure for my Firas Maju Corner shop. I included eight menu items with unique IDs beginning with my matric number, together with their names, descriptions, prices, categories and availability. I used `git diff origin/main` to compare my local shop data with the original team version. After discovering that two existing shops were missing from my local file, I restored the original `vendors.json` from `origin/main` and added Firas Maju Corner again. I kept the proposed Order Chat documentation, including the `orders/{orderId}/messages` Firestore subcollection and an offline strategy for pending messages. These are plans for the feature, not completed implementation.

- **One thing the AI got wrong and how I fixed it:** The initial review of my pasted `vendors.json` did not reveal that the remote `main` branch contained two additional shops, Kafe Naz and Kafe Top Global. I checked the differences using `git diff origin/main`, identified the missing shop records, restored the original file from `origin/main` and added my own shop again. I then validated the JSON using PowerShell's `ConvertFrom-Json` command.

### v1.0 — Order Chat (14 December 2026)

- **Tool(s):** Claude

- **What I asked for:** I asked Claude to break down the v1.0 guide into steps for my Order Chat feature. Claude analysed the group repository and generated the feature files in `src/features/order-chat/` (`OrderChatPage.jsx`, `ChatButton.jsx`, `ChatMessage.jsx`, `MessageInput.jsx`, `chatService.js`, `chat.css`), the route in `App.jsx`, the Chat buttons in `OrdersPage.jsx` and `DashboardPage.jsx`, and a separate Order Chat rules block in `firestore.rules`. I applied the code as a Git patch on my `feature-order-chat` branch. I also asked for help testing the feature and the security rules.

- **What I kept, changed or rejected, and why:** I kept the generated structure because it reuses the existing `db`, `useAuth`, `Loading` component and order data, follows the `orders/{orderId}/messages` data model from the guide, and derives `shopId` from `order.vendorId` instead of hard-coding shop IDs. With the lead's permission, I added my rules block to the live Firestore rules in the Firebase Console without removing the existing blocks, including the Favourites rules.

- **One thing the AI got wrong and how I fixed it:** When the Rules Playground first showed an `invalid_argument` error on `exists()`, Claude suggested the cause was the function parameter name `orderId` and told me to rename it. I tested the original rules again with the correct document path and they worked, so the rename was not needed. I kept the original rules and did not publish the suggested change.

- **Verification:** `npm run build` completed successfully. I tested the chat live using two browser sessions (Test Student and my vendor account for Firas Maju Corner) and confirmed that messages appear without refreshing. I checked the saved message documents in Firestore (`shopId`, `senderUid`, `senderRole`, `message`, `createdAt`). In the Rules Playground, read was allowed for the order's student and for my vendor account, and denied for an unrelated UID and for another shop's vendor. Updating a message was denied.

## 2415805

### Group Project Setup (3 December 2026)

- **Tool(s):** Gemini

- **What I asked for:** I asked AI to assist me in writing the the table format written in README.md file. It assures me that I did everything almost correct, except for a couple of lines that needed to be removed.

- **What I kept, changed or rejected, and why:** I kept the change it suggested in order to assure the table displays correctly whenever a user visits our github repo.

- **One thing the AI got wrong and how I fixed it:** My AI request was a simple, straightforward one. Meaning there was really nothing for it to get wrong as I simply followed and made changes to my README.md file based on its comments.

## 2411065 — Team Member

### Group Project Setup (3 December 2026)

**Week 9 Entry**

- **Tool(s):** Deepseek / Chatgpt

- **What I asked for:** I asked for guidance to help me ease my understanding of Firebase based on Lab Week 7 & Week 8. It really helped me to do my task for the group project, specifically formatting my `vendors.json` and structuring my feature plan in the `README.md`.

- **What I kept, changed or rejected, and why:** I kept the JSON structure and the README table format the AI provided. I changed the menu item IDs from `my-1`, `my-2` to `2411065-m1`, `2411065-m2` because the project rules require every ID to start with my matric number. I rejected adding extra fields like `description` and `special` to ensure my shop format exactly matched the leader's example.

- **One thing the AI got wrong and how I fixed it:** The AI initially merged both my shop and the leader's shop into one giant code block when I just wanted mine formatted. I fixed it by clarifying my prompt to ask for only my shop's JSON format.

### 2411065 — Week 10 / v1.0

- **Tool(s):** DeepSeek / ChatGPT
- **What I asked for:** I asked AI to help me build the Easy Ordering (OKU) feature including the Accessibility Settings page, AccessibilityProvider/Loader to apply settings on sign-in, ReorderButton logic that checks current menu availability using order.vendorId, Firestore security rules for settings/accessibility, and CSS for high contrast.
- **What I kept, changed or rejected, and why:** I kept the React components and CSS styles, but I changed the addToCart logic to match our CartProvider which only accepts 1 parameter (using a loop for quantity). I rejected hard-coding shop IDs and used order.vendorId to fetch current menu. I also fixed a missing closing brace in firestore.rules.
- **One thing the AI got wrong and how I fixed it:** The AI initially wrote addToCart(menuItem, item.qty) with 2 parameters, but after checking CartProvider.jsx I noticed it only accepts 1 parameter, so I fixed it using a for-loop to add the correct quantity.

#### PR #10 review fixes (15 December 2026)

- **Tool(s):** ChatGPT
- **What I asked for:** I asked ChatGPT to interpret the reviewer feedback, inspect my OrdersPage.jsx code and guide me through fixing the reorder functionality and recovering my missing AI usage entry.
- **What I kept, changed or rejected, and why:** I used item.itemId to match current menu items, included vendorId and vendorName when adding items to the cart, and added navigation to /cart after a successful reorder. I retained the quantity loop, current menu prices and availability checks. I kept the existing shared CartProvider unchanged.
- **Verification:** I tested the reorder flow, including quantities, current prices, cart navigation, checkout, orders from two shops and unavailable items, and reported that all nine checklist items passed. Firestore rule verification and the final production build remain pending.
- **Documentation correction:** I recovered my original Week 10 entry from commit 86bdeba, preserved the other members' existing entries and excluded the Ratings and Reviews Week 10 entry, which belongs to PR #11.

## 2412663 — Team Member

### Week 9 — Group Project Setup (4 December 2026)

- **Tool(s):** Claude

- **What I asked for:** I used AI to help me understand the setup instructions, check the format of my shop entry in `vendors.json` and structure my feature plan in the README.

- **What I kept, changed or rejected, and why:** I kept the suggested format so my entries match the other members' entries. I used my own shop data from my individual project and made sure all IDs start with my matric number.

- **One thing the AI got wrong and how I fixed it:** Nothing significant, as I only used it for guidance and formatting.

### Week 10 — Ratings and Reviews (14 December 2026)

- **Tool(s):** Claude

- **What I asked for:** I asked Claude to guide me step by step in building Ratings and Reviews in `src/features/ratings/`, including the security rules.

- **What I kept, changed or rejected, and why:** I kept the design where the review ID is the order ID, so each order has only one review.

- **One thing the AI got wrong and how I fixed it:** Nothing significant, as I only used it for guidance and formatting.

## 2415805 - Team Member

### Favourites feature (14 December 2026)

- **Tool(s):** Claude

- **What I asked for:** files and structure suggestion of my feature and checking my rules placement.

- **What I kept, changed or rejected, and why:** Edited the suggested file structure so that my feature doesn't use too many files.

- **One thing the AI got wrong and how I fixed it:** My AI request was a simple, straightforward one. Meaning there was really nothing for it to get wrong as I simply followed and made changes to my README.md file based on its comments.
