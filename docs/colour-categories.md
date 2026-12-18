# Project Colour Categories

Uniformity is more important than distinguishability: every project keeps the
same layout and typography, colour is only an accent (badge, top border, icon ring).

| Category | Colour | Token | Examples |
|---|---|---|---|
| AI | Blue `#2563eb` | `--cat-ai` | ai-chat-webui, agent-office |
| Developer Tools | Cyan `#06b6d4` | `--cat-devtools` | infra-pilot, forgecms |
| Office | White/Silver `#c0c6ce` | `--cat-office` | ed-docs, cooperating-screen |
| Community | Violet `#8b5cf6` | `--cat-community` | forum-for-nerds, streuland |
| Games | Green `#22c55e` | `--cat-games` | stranded-horizons, ShadowUnity |

Usage: import `app/src/categories.css`, add the category class
(`cat-ai`, `cat-devtools`, `cat-office`, `cat-community`, `cat-games`)
plus `cat-card` or `cat-badge`. At 20-30 projects the categories carry the
overview; below that they stay a quiet accent.
