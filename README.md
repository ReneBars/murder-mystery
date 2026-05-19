# Murder at the Metropolitan Museum

A browser-based murder-mystery detective game. A guest curator has been found dead in her office at the Metropolitan Museum after closing hours. You play as the lead detective: interview suspects, search locations, collect evidence, and make your accusation.

## The case

- **Victim**: Professor Catherine Hayes, Guest Curator
- **Cause of death**: poisoned with rare oleander extract mixed into her tea
- **Location**: private office in the museum
- **Time of death**: 10:30 PM
- **Last seen**: arguing with someone in the corridor at 10:15 PM

## Gameplay

You have three actions available:

- **Interview** — talk to each of the four suspects. Each gives a statement and reveals clues about their alibi, motive, and access. Interviewing more than two suspects unlocks additional evidence details.
- **Search** — investigate four museum locations (Director's Office, Basement Archives, Security Office, Supply Closet). Each location contains evidence items and is only accessible to certain suspects.
- **Accuse** — once you think you know who did it, make your accusation. A correct guess solves the case. An incorrect guess gives you a hint and lets you keep investigating.

The game tracks your progress: which suspects you have interviewed, which locations you have searched, all evidence discovered, and how many accusations you have made. You can reset the game at any time.

## Suspects

| Suspect | Role | Cover story | Motive |
|---|---|---|---|
| Victoria Sterling | Museum Director | Reviewing security footage in her office | Victim threatened to expose embezzlement |
| Dr. Marcus Webb | Art Historian | Cataloging artifacts in the basement | Professional jealousy over a recent publication |
| Elena Rodriguez | Security Guard | On patrol rounds during the incident | Victim discovered her side business selling replica artifacts |
| James Mitchell | Night Janitor | Cleaning the east wing galleries | Victim got him fired from a previous job |

## Project structure

```
murder_mystery_backend.py         Flask API server. Holds all game data
                                  (suspects, locations, weapon, solution)
                                  and endpoints for gameplay actions.
murder_mystery_types.ts           TypeScript interfaces and a client-side
                                  game state manager class.
New folder/
  murder_mystery_frontend.html    Frontend UI for the game.
  game.js                         Client-side game logic.
Run Murder Mystery Game.txt       Quick-start instructions.
```

## API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/game-intro` | Case briefing, victim details, setting |
| GET | `/api/suspects` | List all four suspects |
| GET | `/api/locations` | List all searchable locations |
| POST | `/api/interview/{id}` | Interview a suspect (id: 1-4) |
| POST | `/api/search/{id}` | Search a location (id: 1-4) |
| POST | `/api/accuse/{id}` | Accuse a suspect (id: 1-4) |
| GET | `/api/progress` | Current player progress |
| POST | `/api/reset` | Reset the game to the beginning |

## Requirements

- Python 3.10+
- Flask, Flask-CORS

## Run it

1. Install dependencies:

   ```bash
   py -m pip install flask flask-cors
   ```

2. Start the backend:

   ```bash
   cd "C:\Projects\Murder Mystery"
   py murder_mystery_backend.py
   ```

3. Open `New folder/murder_mystery_frontend.html` in your browser (or navigate to <http://localhost:5000> if the backend serves it).

4. Read the case briefing, interview suspects, search locations, and make your accusation when ready.
