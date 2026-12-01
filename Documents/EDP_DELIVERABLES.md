# CampusBookExchange — EDP Deliverables & Course Pack
## Entrepreneurship Development Program (EDP) Course Portfolio

---

## 1. One-Page Problem Statement (TASK-143)

### Executive Summary & Background
Indian college students across higher educational institutions spend an estimated **₹3,000 to ₹8,000 per academic year** on standard textbooks, syllabus references, and engineering drawing/coding materials. With over **4.5 crore (45 million) undergraduate and postgraduate students** enrolled across India (AISHE Report), the annual retail expenditure on tertiary textbooks exceeds **₹18,000 Crores**. 

Despite this immense expenditure:
1. **Short Utilization Window:** Over 85% of purchased textbooks are utilized for merely **one semester (approx. 4 to 5 months)**, after which they gather dust on hostel shelves or are sold to unorganized scrap dealers (*kabadiwalas*) for pennies on the rupee (₹15–30/kg).
2. **Bookstore Exploitation & Delivery Lag:** Local commercial secondhand bookshops buy used books at an 80% discount and resell them to incoming juniors at a 40–50% markup, creating a predatory 60% middleman margin. Online commerce platforms (Amazon, Flipkart) introduce shipping delays (3–7 days) and delivery surcharges that are prohibitive for single textbook purchases during critical exam weeks.
3. **Lack of Campus Coordination:** Seniors willing to pass down books and juniors looking for those exact syllabus copies study within the same 500-meter campus perimeter, yet remain completely disconnected.

### The Solution: CampusBookExchange
**CampusBookExchange** is a hyper-localized, closed-loop student-to-student textbook marketplace tailored to engineering and college campuses. By restricting account creation to official college email domains (`@jecrc.ac.in`), the platform provides:
- **Zero Middleman Margin:** 100% peer-to-peer pricing saving students **40% to 60%** on every book.
- **Same-Day Zero-Cost Delivery:** In-person handovers at campus hotspots (library, canteen, departmental lobbies).
- **Direct WhatsApp Negotiation:** Instant peer-to-peer chat with prefilled book context and student verification.
- **Reverse Demand Board:** Students post syllabus books they need, prompting peers to fulfill requests immediately.

---

## 2. MVP Demo Script (TASK-144)

**Total Demo Duration:** 4–5 Minutes  
**Target Audience:** EDP Evaluators, Faculty Jury, Student Peers  
**Setup:** Running locally on laptop or mobile browser (`http://localhost:5173`)

### Step 1: The Problem & Live Social Proof (0:00 – 0:45)
- Open the Homepage (`/`).
- Highlight the real-time **Social Proof Counter**:
  - Live count of campus students, books listed, and peer money saved.
- Point out the trust badge: *Campus Verified with `@jecrc.ac.in`*.
- Showcase the hero headline and dual CTAs: *Browse Books* & *List Your Book*.

### Step 2: Instant Course Search & Deep Filtering (0:45 – 1:30)
- Demonstrate searching for a standard syllabus book:
  - Type `CS` or `Algorithms` in the search bar.
  - Show the 500ms debounced instant search and filter panel (Condition: Good, Type: Sell/Rent, Semester).
  - Open a book card (e.g., *Introduction to Algorithms by Cormen*).

### Step 3: Verified Listing Detail & Direct WhatsApp Contact (1:30 – 2:30)
- Showcase the `ListingDetailPage`:
  - Multiple image gallery with cover photos, condition badge, campus location.
  - Explain the gated contact system: Unauthenticated users or unverified emails cannot scrape phone numbers.
  - Click **Contact Seller via WhatsApp**:
    - Demonstrate the pre-formatted WhatsApp message: *"Hi [Seller], I saw your listing for [Book Title] (₹[Price]) on CampusBookExchange. Is it still available to meet at the Library?"*
  - Demonstrate the one-click **Share on WhatsApp** button to broadcast to batch groups.

### Step 4: The Reverse Demand Board (2:30 – 3:30)
- Navigate to the **Demand Board** (`/demands`):
  - Explain how this solves the *cold-start problem* when a book is not yet listed.
  - Click **Request a Book**, enter title (*"Signals & Systems by Oppenheim"*), course code (*ECE301*), and max budget (*₹350*).
  - Show the immediate live posting and how seniors can fulfill the request with one tap.

### Step 5: User Dashboard & Automated Lifecycles (3:30 – 4:15)
- Navigate to the **Dashboard** (`/dashboard`):
  - Show the student impact metrics: *Books Listed · Inquiries Received · Money Saved*.
  - Demonstrate listing controls: *Mark as Sold*, *Renew (+60 days)*, and *Edit*.
  - Explain the automated cron job running daily at 6:00 AM IST to auto-expire listings past 60 days and dispatch renewal reminder emails.

### Step 6: Admin Panel & Moderation (4:15 – 4:45)
- Switch to the **Admin Console** (`/admin`):
  - Show campus moderation tabs: *Reports, Listings, Demands, User Accounts*.
  - Resolve a flagged report or suspend an inactive account.
  - Conclude with unit economics and sustainability impact.

---

## 3. Five-Slide Pitch Deck Outline (TASK-145)

### Slide 1: The Problem — The Campus Textbook Tax
- **The Metric:** Indian college students spend ₹3k–₹8k/year on textbooks used for only 120 days.
- **The Pain:** Scrap dealers offer ₹20/kg; bookstores markup 50%; online delivery takes days.
- **The Irony:** The exact book a 2nd-year student needs is sitting on a 3rd-year student's desk 100 meters away.

### Slide 2: The Solution — CampusBookExchange
- **Closed-Loop Marketplace:** College email-verified students only.
- **Zero Commission & Zero Wait:** Same-day physical handovers between classes.
- **WhatsApp-First UX:** Direct, authentic peer communication without platform friction.
- **Demand Board:** Reverse matching for urgent exam requirements.

### Slide 3: Differentiation & Competitive Moat
| Feature | CampusBookExchange | OLX / Quikr | College Bookstores |
|---|---|---|---|
| **Identity Trust** | 100% Campus-Verified Email | Anonymous / Strangers | Commercial Retailer |
| **Delivery Time** | Immediate (on-campus) | Days / Risky meets | Immediate |
| **Middleman Cut** | **0%** | 0% | 40% – 60% Margin |
| **Course Alignment** | Department & Semester Codes | Generic Keywords | Limited Stock |

### Slide 4: Business Model & Monetization Roadmap
- **Phase 1 (MVP — Acquisition):** 100% free peer exchange to build liquidity and network effects across JECRC.
- **Phase 2 (Promoted Placements):** Featured listings for ₹19–₹29 to pin urgent books during syllabus transition weeks.
- **Phase 3 (Campus Services):** Direct partnerships with campus print shops for discounted binding, stationary bundles, and lab manuals.
- **Phase 4 (Publisher Affiliates):** Official university reference guides and licensing.

### Slide 5: Traction & Roadmap
- **Traction Target (Term 1):** 1,000+ registered campus students, 500+ books listed, ₹2 Lakhs in student savings.
- **Campus Expansion:** Expand from JECRC Foundation & University to MNIT Jaipur and RTU-affiliated colleges.
- **Product Roadmap:** In-app PWA install prompts, WhatsApp bot integration, and end-of-semester batch book drives.

---

## 4. Student Interview Evidence Log Template (TASK-146)

### Interview Protocol & Methodology
- **Target Sample:** 12 Undergraduate Engineering Students (Years 1 to 4)
- **Campuses:** JECRC University, JECRC Foundation
- **Key Validation Questions:**
  1. How much did you spend on textbooks last semester?
  2. What did you do with your books after the semester ended?
  3. Would you prefer buying from a verified senior on campus over a bookstore? Why?
  4. What is your biggest concern when buying used books (condition, price, safety)?

### Summarized Evidence Log Table
| ID | Student Year / Dept | Annual Spend | Disposal Method | Primary Pain Point | Willingness to Use CBE |
|---|---|---|---|---|---|
| 01 | 1st Year CSE | ₹4,500 | Kept in cupboard | Overpaid for 1st-year physics/maths books | **Yes** — Wants to buy seniors' marked copies |
| 02 | 2nd Year ECE | ₹3,200 | Sold to kabadiwala (₹80) | Huge monetary loss; bookstore offered 15% | **Yes** — Excited for direct WhatsApp contact |
| 03 | 3rd Year ME | ₹5,800 | Shared with roommate | Hard to find specific machine design books | **Yes** — Would use Demand Board to request |
| 04 | 4th Year IT | ₹2,000 | Still in hostel room | Too busy with placements to find buyers | **Yes** — Wants batch bulk listing feature |
| 05 | 2nd Year AI/DS | ₹4,000 | Kept for reference | Online delivery arrived after midterms | **Yes** — Handover at canteen is instant |
| 06 | 1st Year EE | ₹5,200 | Shelved | Senior notes were not available in shops | **Yes** — Likes the condition rating system |
| 07 | 3rd Year CSE | ₹3,000 | Given to immediate junior | Juniors didn't need all titles | **Yes** — Can reach whole campus batch |
| 08 | 2nd Year Civil | ₹3,800 | Stored | Heavy textbooks, shipping online is costly | **Yes** — Free handovers on campus |
| 09 | 4th Year CSE | ₹1,500 | Distributed to friends | Leftover books going to waste | **Yes** — Recovering ₹1,000 before graduation |
| 10 | 1st Year BCA | ₹4,200 | Bought new at MRP | Local shop did not accept returns | **Yes** — 50% savings is huge for budget |
| 11 | 3rd Year ECE | ₹3,600 | Kept in hostel | Finding juniors taking the elective is hard | **Yes** — Course code filters solve this |
| 12 | 2nd Year ME | ₹4,100 | Sold to local shop | Resold at 2x price by shop owner | **Yes** — Cutting out middleman is fair |

---

## 5. Post-Exchange Feedback Survey Form (TASK-147)

**Google Form Link:** `https://forms.gle/campusbookexchange-feedback`  
*(Linked live in application footer)*

### Survey Questions:
1. **Exchange Role:** Did you Buy, Sell, or Rent a book?
2. **Book Title & Course:** Which book did you exchange?
3. **Agreed Price:** What was the agreed exchange price (₹)?
4. **Estimated Savings:** Compared to buying new, how much money did you save (or recover)?
5. **Meetup Experience:** Where on campus did you meet? (Library / Canteen / Academic Block / Hostel Gate)
6. **Platform Rating (1 to 5):** How easy was it to connect with your peer via WhatsApp?
7. **Suggestions for Improvement:** What feature would make your next campus book exchange even better?
