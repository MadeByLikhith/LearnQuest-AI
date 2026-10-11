# 🌟 LearnQuest AI — SAMARTHA Hackathon Project

> **Theme:** School Gamified Learning & Innovation in Education  
> **Topic:** Adaptive Mastery-Based Learning for Class 6 Mathematics (Fractions)  
> **Design Language:** Minimal-Cartoon Educational Experience (Duolingo-inspired aesthetic with original branding)  
> **Target Audience:** School students (Grade 6) and Mathematics Teachers  

[![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=flat&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-20232A?style=flat&logo=react&logoColor=61DAFB)](https://reactjs.org/)
[![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=flat&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?style=flat&logo=supabase&logoColor=white)](https://supabase.com/)

---

## 🎯 1. Product Identity & Problem Statement

- **Product Name:** LearnQuest AI
- **Tagline:** Learn. Play. Master.
- **Supporting Message:** *"Every mistake is a step toward mastery."*
- **Original Mascot:** **Questie** — A cheerful, round little explorer companion wearing a blue explorer cap and carrying fraction tools.

Fractions represent one of the most persistent cognitive hurdles for Class 6 school students. Traditional gamification uses points and leaderboards that encourage superficial guessing. **LearnQuest AI** transforms this into an adaptive journey:
1. **Whole-Number Bias:** Overcomes the instinct that $1/5 > 1/3$ because $5 > 3$.
2. **Denominator Fallacy:** Visualizes why denominators are not added ($1/4 + 2/4 = 3/4$, not $3/8$).
3. **Ratio Confusion:** Connects shaded parts to the whole rather than unshaded parts.
4. **Adaptive Gating:** Unlocks subsequent levels only after reaching an $80\%$ mastery threshold across at least 5 questions.

---

## 🎨 2. Visual Design Language (Duolingo-Inspired Aesthetic)

The application features a friendly minimal-cartoon aesthetic with:
- **Warm Cream Background:** `#FFFCF5` with crisp `#FFFFFF` cards and `#E5E7EB` borders.
- **Vibrant Accent Palette:**
  - Primary Green: `#58CC02` (3D bottom shadow: `#46A302`)
  - Sky Blue: `#1CB0F6` (3D bottom shadow: `#1899D6`)
  - Sunflower Yellow: `#FFC800` (3D bottom shadow: `#E5A500`)
  - Coral Red: `#FF4B4B` (3D bottom shadow: `#EA2B2B`)
  - Deep Navy Text & Headings: `#17345C`
- **Tactile 3D Buttons & Cards:** Rounded rectangular controls with solid darker bottom shadows (`btn-3d-green`, `btn-3d-blue`, `btn-3d-white`) that press down on click.
- **Duolingo-Style Quiz Dock:** Bottom sliding feedback bar that illuminates in soft green (`#DDF8E8`) on success and soft coral (`#FFE5E5`) on errors, with mascot reactions.
- **Stepping-Stone Missions Path:** Visual winding quest path with circular milestone nodes, crowns, stars, and checkpoints.
- **Typography:** Friendly, rounded **Nunito** headings and readable **Inter** interface text.

---

## 🚀 3. Core Features & Architectural Modules

### 🏠 A. Welcoming Landing Page
- 2-column hero with headline, CTA buttons, and Questie vector illustration with floating fraction tiles.
- 3 Core Benefit highlight cards.
- 4-step sequence: Choose a mission $\rightarrow$ Solve a challenge $\rightarrow$ Understand mistakes $\rightarrow$ Master the concept.

### 🧭 B. Student Learning Home
- Welcoming greeting with learner's name and Questie mascot.
- Daily streak (🔥 3), XP lightning counter (⚡), and competencies mastered.
- 3 Progressive Mission Cards (Fraction Explorer, Fraction Detective, Real-World Fractions) with lock states and progress rings.

### 🛣️ C. Interactive Learning Path
- Stepping-stone roadmap with circular milestone nodes.
- Unlocks sequentially upon achieving an $80\%$ mastery score.

### ❓ D. Adaptive Quiz Interface
- Progress bar and streak counter.
- Interactive fraction models: Fraction bars, pizza circles, grids, number lines, and chocolate bars.
- 3D option cards (`btn-quiz-option`) with letters `A`, `B`, `C`, `D`.
- Bottom feedback dock with age-appropriate misconception explanations.

### 💡 E. Mistake-to-Mastery Engine
- Detect $\rightarrow$ Explain $\rightarrow$ Practice $\rightarrow$ Verify $\rightarrow$ Update Mastery.
- Transparent adaptive rationale badges.

### 📈 F. Pre-Test vs Post-Test Gain
- Side-by-side comparison quantifying percentage-point gains ($+\Delta\%$) and listing concepts improved vs needing practice.

### 👩‍🏫 G. Teacher Intervention Hub
- Recharts concept mastery bar chart with target $80\%$ benchmark line.
- Automated reteaching alerts for concepts $<65\%$.
- Aggregated misconception frequency tracker.
- Student roster with detailed drill-down modal.

### 🌐 H. Bilingual Interface (English & తెలుగు)
- Full toggle between English and Telugu across all headers, questions, and feedback.

### 💾 I. Dual Persistence Engine
- Supabase PostgreSQL persistence with Row-Level Security.
- Full offline LocalStorage fallback with demo reset.

---

## 💻 4. How to Run Locally

```powershell
# 1. Navigate to the project directory
cd "C:\Users\ponna\Downloads\LearnQuest AI"

# 2. Run development server
npm run dev
```

Open `http://localhost:5173` in your browser.

To verify the production build:
```powershell
npm run build
npm run preview
```
*(Verified: TypeScript and Vite production build compiles in ~1.8s with 0 errors).*

---

## 🗄️ 5. Supabase Setup (Optional)

1. Open the **SQL Editor** in your [Supabase Dashboard](https://supabase.com).
2. Execute `supabase/schema.sql` and `supabase/seed.sql`.
3. Set your credentials in `.env`:
   ```env
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key
   ```
*(If unconfigured, the app automatically runs in High-Fidelity Local Engine mode).*

---

## 🎬 6. 3-Minute Hackathon Presentation Script

| Time | Step | Action & Key Talking Point |
|---|---|---|
| **0:00 - 0:30** | **Landing Page** | Showcase the modern, minimal-cartoon landing page. Introduce Questie the mascot and the tagline: *"Make every mistake a step toward mastery."* |
| **0:30 - 1:00** | **Diagnostic Assessment** | Click **"Start Learning"** $\rightarrow$ Start Diagnostic. Select Option A on Question 4 (*"1/5 > 1/3 because 5 > 3"*). Show the bottom feedback dock diagnosing the whole-number fallacy with visual fraction models. |
| **1:00 - 1:45** | **Stepping-Stone Missions Path** | Navigate to **Missions**. Show the Duolingo-style stepping stone path. Answer questions in Mission 1 to show the adaptive difficulty bump and confetti celebration upon reaching $80\%$ mastery. |
| **1:45 - 2:15** | **Teacher Intervention Hub** | Open **Teacher Hub**. Point out the **Recharts Concept Mastery Bar Chart**, the **"Recommended Concepts for Reteaching"** card, and open a student detail modal. |
| **2:15 - 2:45** | **Learning Gain Showcase** | Open **Pre/Post Test**. Switch to demo learner **Ananya Iyer** in the top-right pill to show her baseline Pre-Test ($40\%$) vs Post-Test ($100\%$) demonstrating a **$+60\%$ learning gain**. |
| **2:45 - 3:00** | **Regional Accessibility** | Toggle **తెలుగు (Telugu)** in the navbar. Highlight ethical data privacy and offline resilience. |
