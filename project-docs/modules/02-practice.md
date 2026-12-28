# 02 · Practice

## What it does
Extra practice outside the main lessons, mostly on the **Practice** tab.

| Feature | What the learner gets | Status |
|---|---|---|
| **Daily challenge** | 3 exercises from their track, the same for everyone that day | ✅ |
| **Review my mistakes** | Every wrong answer comes back until it’s answered right | ✅ |
| **Placement score** | A 12-minute test with 20 questions and a score out of 100, points by topic, a study plan for the weeks left, and a picture to share. See below | 🧪 `claude/placement-score` |
| **Topic mock tests** | 6 timed tests (DSA, C, Python, Java, SQL+DBMS, OS+networks; 10 questions in 15 minutes each) from the same 170-question bank, with a score report and weak topics | ✅ |
| **Guided projects** | Portfolio page, to-do app, quiz game, number guessing game | ✅ |
| **Practice sets** | 36 extra practice lessons across tracks | ✅ |
| **Section checkpoints** | Scored test per roadmap section from its modules' practice questions; 70% first-time right = mastered; per-module results | 🧪 `content-v2` |
| **Interview practice** | 26 questions with model answers, reasoning, follow-ups; reveal and self-rate; optional timer; weak topics | 🧪 `content-v2` |
| **Spaced review** | Finished modules return after 1, 3, 7, 14, 30 days; remembered moves up, forgotten restarts; Home card when due | 🧪 `content-v2` (`src/content/review.ts`) |
| **Revise** | Modules needing revision (from wrong answers and failed checkpoints), mistakes review, saved stops, quick-recall cards | 🧪 `content-v2` |
| **Module practice** | A **Practice** button on finished modules: 4 new exercises plus 1 review exercise from an earlier module | 🧪 Python only (40 exercises), on `paths-feature`/`main` code but not yet in a store build |

## The placement score
It replaced the “Full placement mock” (28 Dec 2026). Old Full mock results stay in the list, but don't count as placement scores.

| Part | Questions | Points |
|---|---|---|
| The learner's language (Python, Java or C) | 6 | 30 |
| DSA | 6 | 30 |
| SQL and DBMS | 4 | 20 |
| CS basics (OS, networks, OOP) | 4 | 20 |

- 5 points for each right answer, nothing lost for a wrong one. The flag on the hill is at 80.
- **Placement month:** asked once before the first test (“I don't know yet” is fine) and changed from the start screen. It gives the weeks left and splits the study plan; the last 2 weeks are for mock tests.
- **Language:** from the learning plan. Without one, it is chosen on the start screen.
- **Retakes** show questions the learner hasn't seen first. SQL questions about tables that aren't shown are left out, and DSA questions with Python code go only to Python learners.
- **Home card:** for learners whose goal is placements, who follow the placements path, or who already have a score.
- **Sharing:** the picture shows the score or the growth since the first test, and the first name only if the switch is on. It never shows weak topics. The picture and the app link are two buttons, because sending both together needs another native library.
- Aptitude and reasoning are not in the score, and the report says so.
- The last 30 results are kept, and the first placement score is never dropped.

## Rules
- Daily challenges and the mistakes review are never “replays”; they pay normal practice XP.
- A module practice set pays practice XP once; repeating it pays replay XP (5).
- Practice never counts as a lesson or toward certificates.
- Mistakes made in practice are saved against the original exercise, so they show up in the review.
- Checkpoints pay practice XP once (then replay XP); only answers right the first time count toward the score.
- Interview self-ratings earn no XP: they are honest notes for the learner, not something to farm.

## Where it lives in the code
| Part | Files |
|---|---|
| Daily challenge and review | `src/content/daily.ts` |
| Module practice | `src/content/drills/index.ts`, `src/content/drills/python.ts` |
| Mock tests | `src/content/mockBank.ts`, `src/app/mock/index.tsx`, `src/app/mock/[kind].tsx` |
| Placement score | `src/content/placement.ts` (rules, score, study plan), `src/features/placement/`, `src/app/placement/` (report, review, share), `src/components/PlacementCard.tsx` (Home) |
| Projects | `src/content/projects.ts` |
| Practice tab | `src/app/(tabs)/practice.tsx` |
| Checkpoints | `src/content/checkpoints.ts` |
| Interview practice | `src/content/interview.ts`, `src/app/interview.tsx` |
| Revise | `src/content/revision.ts`, `src/app/revise.tsx` |
| Daily line | `src/content/quotes.ts` (quotes only with a named source; otherwise labelled "CodeYatra tip") |

## Tests
`src/content/__tests__/drills.test.ts`, `mock.test.ts`, `placement.test.ts`, `src/features/placement/__tests__/PlacementTest.test.tsx` (taking the test), and the exercise tests that run every answer.

## Next
Module practice for C, DSA, CBSE and Java (~40 exercises each), then the other tracks.
