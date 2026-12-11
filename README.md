# ⚡ GitHub Stats Studio

A high-performance, dynamic GitHub profile stats suite built with **Next.js**, **GitHub GraphQL API**, and the **Liquid Glass Design System**. Display your contribution streaks, overview metrics, most used languages, and activity graph directly on your GitHub profile README.

🌐 **Live Studio:** [https://githubstatsstudio.vercel.app](https://githubstatsstudio.vercel.app)

---

## 🚀 Available Endpoints

### 1. 🔥 Streak Stats (`/api/streak`)
```markdown
[![GitHub Streak](https://githubstatsstudio.vercel.app/api/streak?user=YOUR_USERNAME)](https://github.com/YOUR_USERNAME)
```

### 2. 📊 Overview Stats (`/api/stats`)
```markdown
[![GitHub Stats](https://githubstatsstudio.vercel.app/api/stats?user=YOUR_USERNAME)](https://github.com/YOUR_USERNAME)
```

### 3. 💻 Top Languages (`/api/top-langs`)
```markdown
[![Top Languages](https://githubstatsstudio.vercel.app/api/top-langs?user=YOUR_USERNAME)](https://github.com/YOUR_USERNAME)
```

### 4. 📈 Activity Graph (`/api/activity`)
```markdown
[![Activity Graph](https://githubstatsstudio.vercel.app/api/activity?user=YOUR_USERNAME)](https://github.com/YOUR_USERNAME)
```

---

## 🎨 Themes & Customization

You can customize the appearance by passing query parameters to any endpoint:

### Available Themes
Pass `?theme=<theme_name>`:
* `liquid_glass` (Vibrant Purple & Cyan Glow - Default)
* `default` (Rich Dark Indigo)
* `dark` (Modern Slate)
* `tokyonight`
* `dracula`
* `github_dark`
* `radical`
* `nord`
* `light`

### Query Options
| Parameter | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `user` | `string` | *(required)* | GitHub username |
| `theme` | `string` | `liquid_glass` | Preset theme name |
| `hide_border` | `boolean` | `false` | Set to `true` to hide the card border |
| `border_radius` | `number` | `12` | Border radius in pixels |
| `days` | `number` | `30` | Day window for `/api/activity` (`7`–`90`) |
| `timezone` | `string` | `UTC` | IANA timezone (e.g. `Asia/Dhaka`, `America/New_York`) |
| `bg_color` | `hex` | — | Custom background color (without `#`) |
| `ring_color` | `hex` | — | Custom streak ring color (without `#`) |
| `fire_color` | `hex` | — | Custom flame icon color (without `#`) |
| `curr_streak_num` | `hex` | — | Custom current streak number color |

---

## 🛠️ Self-Hosting & Development

### 1. Clone & Install Dependencies
```bash
git clone https://github.com/Tahsin005/githubstats.git
cd githubstats
npm install
```

### 2. Configure GitHub Token(s)
Copy `.env.example` to `.env.local`:
```bash
cp .env.example .env.local
```
Add one or more GitHub Personal Access Tokens (classic tokens require no special scopes):
```env
GITHUB_TOKENS=ghp_token1,ghp_token2
```
> Multi-token rotation ensures your service can serve thousands of profile hits per hour without exceeding GitHub's 5,000 points/hr limit.

### 3. Run Locally
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser to view the interactive preview dashboard!

---

## 🚢 Deploy to Vercel

1. Push your repository to GitHub.
2. Import the project in [Vercel](https://vercel.com).
3. Add `GITHUB_TOKENS` to your Vercel Environment Variables.
4. Deploy! Your API is ready at `https://githubstatsstudio.vercel.app/api/streak?user=YOUR_USERNAME`.
