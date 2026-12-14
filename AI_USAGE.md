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

<<<<<<< HEAD
## 2414357 — Team Member

### Group Project Setup (4 December 2026)

- **Tool(s):** ChatGPT

- **What I asked for:** I used ChatGPT to guide me through the CampusEats group project setup, including checking my Firebase project access understanding the Git branch workflow and adding my shop information to `public/api/vendors.json`. I also asked for help reviewing the JSON structure and updating the project documentation. I asked ChatGPT to help me understand Feature 11 — Order Chat. This feature allows a student and a vendor to communicate about a specific order. I also asked for guidance on documenting the feature in the README, including its proposed screen route, Firestore data structure and offline strategy.

- **What I kept, changed or rejected, and why:** I kept the step-by-step Git guidance and used the suggested JSON structure for my Firas Maju Corner shop. I included eight menu items with unique IDs beginning with my matric number, together with their names, descriptions, prices, categories and availability. I used `git diff origin/main` to compare my local shop data with the original team version. After discovering that two existing shops were missing from my local file, I restored the original `vendors.json` from `origin/main` and added Firas Maju Corner again. I kept the proposed Order Chat documentation, including the `orders/{orderId}/messages` Firestore subcollection and an offline strategy for pending messages. These are plans for the feature, not completed implementation.

- **One thing the AI got wrong and how I fixed it:** The initial review of my pasted `vendors.json` did not reveal that the remote `main` branch contained two additional shops, Kafe Naz and Kafe Top Global. I checked the differences using `git diff origin/main`, identified the missing shop records, restored the original file from `origin/main` and added my own shop again. I then validated the JSON using PowerShell's `ConvertFrom-Json` command.
=======
## 2415805
>>>>>>> origin/main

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

## 2412663 — Team Member

### Week 9 — Group Project Setup (4 December 2026)

- **Tool(s):** Claude

- **What I asked for:** I used AI to help me understand the setup instructions, check the format of my shop entry in `vendors.json` and structure my feature plan in the README.

- **What I kept, changed or rejected, and why:** I kept the suggested format so my entries match the other members' entries. I used my own shop data from my individual project and made sure all IDs start with my matric number.

- **One thing the AI got wrong and how I fixed it:** Nothing significant, as I only used it for guidance and formatting.

## 2415805 - Team Member

### ### Favourites feature (14 December 2026)

- **Tool(s):** Claude

- **What I asked for:** files and structure suggestion of my feature and checking my rules placement.

- **What I kept, changed or rejected, and why:** Edited the suggested file structure so that my feature doesn't use too many files.

- **One thing the AI got wrong and how I fixed it:** My AI request was a simple, straightforward one. Meaning there was really nothing for it to get wrong as I simply followed and made changes to my README.md file based on its comments.
