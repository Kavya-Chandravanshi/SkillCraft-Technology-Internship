# Kavya Chandravanshi — Full-Stack Developer & UI/UX Architect Portfolio

A modern, high-performance, responsive personal portfolio website showcasing full-stack web developer skills, production projects, professional background, education, and career accomplishments.

🔗 **Live Demo:** [https://skillcraft-technology-internship-ta-one.vercel.app/](https://skillcraft-technology-internship-ta-one.vercel.app/)

---

## 🌟 Key Features & Highlights

1. **Hero Section (Home)**:
   - Captivating headline with an interactive dynamic typing effect (`Typed.js` style vanilla JS engine).
   - High-fidelity vector avatar illustration with layered glowing gradients and floating tech badges (`React 19`, `Next.js`, `Node.js`, `99.9% Uptime`).
   - Summary of skills, quick contact pill with 1-click clipboard email copy, and direct social links (GitHub, LinkedIn, Twitter/X, Email).
   - Live metrics strip (45+ completed projects, 500k+ active users, 100/100 Lighthouse performance, 2.5k+ GitHub stars).

2. **About Me Section**:
   - Detailed background story covering the journey from computer science theory at UC Berkeley to leading modern web engineering teams.
   - Core engineering pillars: Performance Obsessed, Design System Advocate, Resilient Backend, and Collaborative Mentor.
   - Quick snapshot sidebar (location, availability status, degrees, languages, and personal passions).

3. **Skills & Technical Arsenal**:
   - Interactive category filter tabs: *All Disciplines*, *Frontend & UI/UX*, *Backend & Architecture*, *Database & Cloud*, and *DevOps & Testing*.
   - Animated skill mastery progress bars with proficiency percentages and key library tag clouds.

4. **Professional Experience**:
   - Vertical timeline layout with expandable accomplishments, quantifiable impact metrics, and tech tags:
     - **Senior Full Stack Engineer & Tech Lead** @ *Apex Cloud Systems* (2023 — Present)
     - **Full Stack Web Developer** @ *Horizon Digital Labs* (2021 — 2023)
     - **Frontend Web Developer** @ *PixelCraft Interactive* (2019 — 2021)

5. **Education & Certifications**:
   - Degree details: **Bachelor of Science in Computer Science** (Magna Cum Laude, GPA 3.89) from the University of California, Berkeley with relevant coursework.
   - Industry credentials: AWS Certified Solutions Architect, Meta Full-Stack Engineer, MongoDB Certified Developer, Web Accessibility Specialist (WAS).

6. **Featured Projects & Accomplishments Showcase**:
   - Interactive category filter: *All Projects*, *Full-Stack SaaS*, *E-Commerce & Mobile*, *Real-Time & AI*.
   - 6 detailed project showcases with vector mockup banners:
     - **Nexus Cloud Analytics**: High-performance real-time SaaS metrics platform.
     - **AuraCommerce Platform**: Sub-second headless e-commerce storefront with Stripe integration.
     - **SynthCode AI IDE & Copilot**: In-browser collaborative code editor with streaming LLM completions.
     - **PulseFlow Health Tracker**: Offline-first PWA with SVG biometric rings and IndexedDB sync.
     - **CollabBoard Shared Canvas**: Infinite whiteboard with WebRTC and Yjs CRDTs.
     - **CloudPulse Edge Monitor**: Distributed multi-region probe monitoring and alerting suite.
   - **Interactive Project Deep-Dive Modal**: Clicking "View Details" opens a detailed architectural modal with the challenge, solution, quantifiable outcomes, and repository links.
   - Notable Industry Accomplishments: 1st Place at SV Hackathon 2024, 2,500+ GitHub Stars, and Bay Area Meetup speaker.

7. **Interactive Resume Modal**:
   - View formatted resume directly within the web application with a dedicated print / PDF export stylesheet (`@media print`).

8. **Interactive Contact Section**:
   - Client-side validated form (Name, Email, Subject, Inquiry Type, Message) with real-time feedback.
   - Simulated asynchronous submission with loading spinner and floating Toast Notification popup.
   - Direct contact channels with one-click email copy to clipboard.

9. **Theme Toggle (Dark / Light Mode)**:
   - Instant theme toggle with localStorage persistence and system color scheme detection.

---

## 📁 File Structure

```text
Task 4/
├── index.html              # Main semantic HTML5 markup
├── css/
│   └── style.css           # Custom styles, glassmorphism, animations, print stylesheet
├── js/
│   └── main.js             # Vanilla JS interactions (Typing, Modals, Filters, Toast, Theme)
├── assets/
│   ├── avatar.svg          # Professional developer avatar vector illustration
│   ├── favicon.svg         # Modern code monogram favicon
│   ├── project-1.svg       # Nexus Analytics dashboard mockup
│   ├── project-2.svg       # AuraCommerce storefront mockup
│   ├── project-3.svg       # SynthCode AI IDE mockup
│   ├── project-4.svg       # PulseFlow Health mockup
│   ├── project-5.svg       # CollabBoard whiteboard mockup
│   └── project-6.svg       # CloudPulse monitoring platform mockup
└── README.md               # Documentation
```

---

## 🚀 How to Run & Preview

### Option 1: Direct Browser Opening
Simply double-click or open `index.html` in any modern web browser (Chrome, Edge, Firefox, Safari).

### Option 2: Local HTTP Server (Python)
Run the following in the project root:
```bash
python -m http.server 8000
```
Then visit `http://localhost:8000` in your browser.

### Option 3: VS Code Live Server
Right-click on `index.html` and select **"Open with Live Server"**.
