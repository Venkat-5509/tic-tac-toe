3D Tic‑Tac‑Toe (mobile friendly)

Files:
- index.html — main app
- style.css — visual styles and 3D look
- script.js — game logic, minimax AI, confetti

How to open:
- Open `d:\html\tic-tac-toe-3d\index.html` directly in a mobile browser (best) or desktop browser.
- For best results run a local HTTP server and open on your phone via LAN.
  - Using Python (PowerShell):

```powershell
cd d:\html\tic-tac-toe-3d
python -m http.server 8000
# then open http://<your-pc-ip>:8000 in mobile browser
```

Usage:
- Tap a tile to place X (by default). Toggle "Play AI" to play against the built-in AI.
- "New Game" starts a fresh board. Hold "New Game" for 1.2s to clear scores.
- Scores persist in localStorage.

Notes & ideas to extend:
- Add online multiplayer via WebRTC.
- Add sound effects and richer particle system.
- Replace minimax with difficulty slider (randomized moves for easier difficulty).

Enjoy! Open an issue or edit the files to tweak visuals.
