# 05 · Onboarding

**Status:** 🧪 third version built on branch `claude/new-opening`, 27 Dec 2026. Not in a store build yet. The owner tried a clickable preview first and approved it.

## The flow
The learner does something on every screen instead of reading slides and ticking lists. A trail of dots shows the six steps after the first screen; Back (also Android's back button) goes one step back and keeps the answers.

| # | Screen | What happens |
|---|---|---|
| 1 | **Run your first line of code** | `print("Hello, …")` with a blank for their name. *Run* shows the output. The name is optional (`Hello, world`); the word filter blocks offensive names. *I already have an account* is here |
| 2 | **Where are you now?** | A road with five stops: Class 8 to 10 · Class 11 or 12 · College (also asks the year) · Working · Somewhere else. The logo walks to the stop they tap |
| 3 | **Fill the blank with your goal** | `my_goal = "…"`: crack placements · pass my exams · build my own apps · switch to a tech job · have fun with code |
| 4a | **Pick your language for coding rounds** (placements only) | The same program in Python, C, C++ and Java |
| 4b | **What would you love to make?** (other goals) | Six pictures that move when tapped: websites · mobile apps · data · AI · time savers · not sure |
| 5 | **Three puzzles** | What does this print · tap the line with the mistake · how many checks to find a name. Can be skipped at any point |
| 6 | **When will you code?** | Morning / Lunch / Evening / Night changes the sky; a slider sets 5 / 10 / 20 / 30 minutes (goal 10 / 20 / 40 / 60 XP). *Remind me at …* asks for notification permission; *Continue without a reminder* skips it |
| 7 | **Your plan is ready** | The path with *Start here* on the right stop. *Start my first lesson* opens it. *See all paths* lets them pick another, or *Decide later* |

- **Languages** come from `LANGS` (`src/content/paths/index.ts`). A new one also needs `LANG_NAME`, `LANG_SAMPLES`, a stop on the SDE path, and mock questions. C++ was added on 2 Jan 2027.
- The first screen does **not** download Python: that line always prints the same text. The output of every other sample and puzzle is checked by really running it in `data.test.ts`.

## How the recommendation works
`src/content/paths/recommend.ts`:
1. Class 11–12 preparing for exams → **CBSE Computer Science**.
2. Placements → always **Software Engineer (Placements)**.
3. Otherwise by what they want to make: websites or mobile apps → **Frontend** · data → **Data Analyst** · AI → **AI Engineer** · time savers → **Python Foundations**.
4. “Not sure yet” → by goal: exams → **Python**, build → **Frontend**, switch → **Data Analyst**, fun → **Python**.

**Where they start** (`startPoint`):
- Class 8–10 start with Logic & Blocks.
- On the placements path the puzzles decide: 0 or 1 solved, or skipped → the basics of their language; 2 → Classic coding questions; 3 → Data structures and algorithms. Earlier stops are ticked as already known, so Home and the path agree. The learner can untick them on the path.
- Everyone else starts at the first part of their path taught in the app (e.g. Frontend → HTML, Data Analyst → SQL).

**Level** (used elsewhere in the app): Class 8–12 → school, College → college, others → curious.

## How the answers are used
| Answer | Where it shows up |
|---|---|
| Who (class / college / working) | Level (Profile caption, recommended track), starting track, CBSE suggestion for school students |
| Why | **Made for you** card on Home: placements → the placement score card at the top instead ([02-practice](02-practice.md)), exams → CBSE track (school) or mock tests, build → guided projects, switch → your path, fun → playground |
| Interest | The recommended career path; that path’s tracks come first in the Home track rail (saffron dot) |
| Minutes a day | Daily goal (Home ring), and the reminder text (“20 minutes of code today…”) |
| Name, path | Greeting and the daily reminder (“Ananya, Yatri is waiting for you”, “One lesson closer to becoming a Data Analyst”) |

## Your learning plan (change answers later)
Profile → **Your learning plan** opens `src/app/plan.tsx`: the same questions, pre-filled. Learners with the placement goal can change their language here too; the college year and puzzle score are kept. Saving updates the daily goal and level, reschedules the reminder text, and the Home suggestion changes at once. It also shows the path that fits the new answers with **Switch to …**. Learners from the old onboarding start with answers guessed from their level.

## What is saved
`name`, `level`, `stageId` (starting track), `pathId`, `dailyGoal`, `about` (the answers, with the optional `year`, `lang` and `puzzles`), `pathMarks` (stops ticked by the puzzles), `reminder`. All sync with the account. An anonymous `onboarding_done` event records the answers (no name, and not the college year).

## Rules
- Every question is a tap or two; only the name is typed, and it is optional.
- The recommendation is a suggestion; learners can choose any path or none.
- No fake numbers (learner counts, reviews).
- Respects “reduce motion”: things jump to their place instead of gliding.

## Where it lives in the code
| Part | Files |
|---|---|
| Screens | `src/app/onboarding.tsx` (flow and saving), `src/features/onboarding/` (one component per screen, words and puzzles in `data.ts`), `src/app/plan.tsx` |
| Question options on “Your learning plan” | `src/content/plan.ts` |
| Suggestions, path tracks | `suggestionFor`, `pathStageIds`, `minutesForGoal` in `src/content/paths/recommend.ts`; `src/components/ForYouCard.tsx` |
| Reminder text | `reminderMessage` in `src/lib/reminders.ts` |
| Recommendation rules | `src/content/paths/recommend.ts` |
| Saving | `finishOnboarding` in `src/state/progress.tsx`; `dailyGoal`, `about` in `src/state/model.ts` |
| Personal daily goal on Home | `src/app/(tabs)/index.tsx` |
| Reminder time in Profile | `src/app/(tabs)/profile.tsx` |

## Tests
- `src/features/onboarding/__tests__/`: the whole flow for a placement student and for a beginner who skips; Back keeps answers; rude names; every code sample and puzzle answer is run for real.
- `recommend.test.ts` also: every answer combination gets a real suggestion; path tracks are real and in order; goal ↔ minutes.
- `progress.test.tsx`: changing the plan updates goal and level.
- `src/lib/__tests__/reminders.test.ts`: reminder text with and without name and path.
- Browser walkthrough (15 Oct 2026): Home suggestion, track order, Profile plan card, changing and saving the plan, Home updating.
- `src/content/__tests__/recommend.test.ts`: all 150 answer combinations give a real path and starting track; the rules above.
- `src/state/__tests__/progress.test.tsx`: onboarding saves answers, path, goal and reminder; the old call still works.
- Walked through end to end in a browser at phone size (14 Oct 2026): every screen, saved values, Home.
