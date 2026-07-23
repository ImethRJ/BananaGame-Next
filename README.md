# 🍌 Banana Game (Next.js)

An interactive, visual, banana-themed math puzzle game built with **Next.js 16**, **React 19**, **TypeScript**, and **Tailwind CSS v4**.

![Banana Game](/public/welcome_banana.png)

---

## ✨ Features

- **🎮 Multiple Game Modes**:
  - **🏆 Classic Mode**: Timed arcade challenge with lives and difficulty settings.
  - **⚡ Survival Mode**: Time-attack mode where correct answers add bonus seconds and incorrect answers deduct time.
  - **🧘 Zen Practice Mode**: Unlimited time, no stress — perfect for relaxed practice.
  - **🕹️ Mini-Game**: Interactive side game for quick fun!

- **🎯 Variable Difficulty Settings**:
  - **Easy**: For beginners and casual play.
  - **Medium**: Balanced challenge.
  - **Hard**: Test your quick math reflexes.
  - **Insane**: Extreme pressure with fast countdowns and 1 life.

- **📊 Leaderboard & Analytics Dashboard**:
  - Track high scores, total games played, accuracy rates, and level progress.
  - Local persistence for player name and performance statistics.

- **🎨 Modern UI & Sound Effects**:
  - Sleek glassmorphism dark/light design system built with Tailwind CSS.
  - Audio sound effects for interactions, correct/wrong answers, and game events.
  - Dynamic confetti particle effects powered by `canvas-confetti`.

---

## 🚀 Tech Stack

- **Framework**: [Next.js 16](https://nextjs.org/) (App Router)
- **UI Library**: [React 19](https://react.dev/)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/)
- **Icons**: [Lucide React](https://lucide.dev/)
- **Effects**: [Canvas Confetti](https://www.npmjs.com/package/canvas-confetti)

---

## 🛠️ Getting Started

### Prerequisites

- **Node.js**: `v18.x` or higher
- **npm** / **yarn** / **pnpm** / **bun**

### Installation

1. **Clone the repository**:
   ```bash
   git clone https://github.com/ImethRJ/BananaGame-Next.git
   cd BananaGame-Next
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Run the development server**:
   ```bash
   npm run dev
   ```

4. **Open in browser**:
   Navigate to [http://localhost:3000](http://localhost:3000) to start playing!

---

## 📁 Project Structure

```text
BananaGame-Next/
├── public/                # Static assets & splash images
├── src/
│   ├── app/
│   │   ├── api/quiz/      # API endpoint for math quiz puzzles
│   │   ├── globals.css    # Global styles & Tailwind CSS setup
│   │   ├── layout.tsx     # Root layout with providers
│   │   └── page.tsx       # Main game container page
│   ├── components/
│   │   ├── GameBoard.tsx      # Core math puzzle board & answer input
│   │   ├── Leaderboard.tsx    # High scores & player ranking table
│   │   ├── MiniGame.tsx       # Bonus offline mini-game
│   │   └── StatsDashboard.tsx # Player stats & game performance
│   ├── context/
│   │   └── GameContext.tsx    # Global game state & local storage hook
│   └── utils/
│       └── audio.ts           # Web Audio synthesizer & sound player
├── package.json           # Dependencies & scripts
└── README.md              # Project documentation
```

---

## 📜 Available Scripts

- `npm run dev` – Starts the local development server on `http://localhost:3000`.
- `npm run build` – Builds the production-ready application bundle.
- `npm run start` – Runs the built production app.
- `npm run lint` – Runs ESLint code quality checks.

---

## 📄 License

Distributed under the MIT License.
