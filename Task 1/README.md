# AuraNav - Interactive Navigation Menu

A modern, responsive, and interactive navigation menu built using **HTML5**, **CSS3**, and **JavaScript**.

🔗 **Live Demo:** [https://skillcraft-technology-internship-ta.vercel.app/](https://skillcraft-technology-internship-ta.vercel.app/)

---

## 🌟 Key Features

1. **Fixed Positioning (`position: fixed`)**
   - Stays anchored at the top of the viewport across all pages and sections.
   - Includes `scroll-padding-top` so anchor jumps never hide content beneath the fixed header.

2. **Adaptive Scroll Interactivity**
   - **Background & Border Shift:** Automatically transitions from a subtle translucent bar to an elevated glassmorphic dark container (`rgba(15, 23, 42, 0.92)`) with a glowing boundary and drop shadow when scrolled past 50px.
   - **Shrink Effect:** Header padding gently compresses from `1.25rem` down to `0.85rem` for a sleek dynamic experience.
   - **Reading Progress Bar:** Displays real-time reading/scroll percentage along the top edge of the navigation menu.

3. **Dynamic Hover Interactivity**
   - **JavaScript Dynamic Color Tinting:** Links contain unique `data-color` values. Hovering dynamically alters font colors, adds glowing drop shadows, and applies subtle background tints in real time.
   - **Active Section Scrollspy:** Automatically tracks the user's viewport position via `IntersectionObserver` and highlights the current section in the navigation menu.
   - **Dropdown Submenu:** Features animated chevrons and a smooth fade/slide dropdown on hover/focus and click.

4. **Multi-Page Consistency**
   - Demonstrated across `index.html` (single-page smooth sections) and `about.html` (multi-page persistence).

5. **Responsive & Accessible**
   - Mobile hamburger drawer with animated hamburger-to-cross transformation.
   - Keyboard accessibility (`Escape` key closes drawer, `tabindex` / `aria-expanded` attributes included).

---

## 📁 File Structure

```
Task 1/
├── index.html       # Primary landing page showcasing all interactive sections
├── about.html       # Secondary page proving multi-page fixed navigation persistence
├── style.css        # CSS variables, glassmorphism, responsive styles & transitions
├── script.js        # Scroll detection, hover styling, scrollspy & mobile drawer logic
└── README.md        # Documentation and feature guide
```

---

## 🚀 How to Open

Double-click `index.html` or open it with any web browser (Chrome, Edge, Firefox, Safari).
You can also launch a lightweight local server if desired:
```bash
npx serve .
# or
python -m http.server 8080
```
