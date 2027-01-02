# 02 · Practice

## What it does
Extra practice outside the main lessons, mostly on the **Practice** tab.

| Feature | What the learner gets | Status |
|---|---|---|
| **Daily challenge** | 3 exercises from their track, the same for everyone that day | ✅ |
| **Review my mistakes** | Every wrong answer comes back until it’s answered right | ✅ |
| **Placement score** | A 15-minute test with 20 questions and a score out of 100, points by topic, a study plan for the weeks left, and a picture to share. See below | 🧪 `claude/placement-score` |
| **Sunday challenge** | Every Sunday, 10 questions in 8 minutes, the same for everyone, with a ranking at 9 PM and a road stone to keep. See below | 🧪 `claude/sunday-challenge` |
| **Challenge a friend** | Two friends answer the same 5 questions in 4 minutes and see who won, through a WhatsApp link. See below | 🧪 `claude/challenge-a-friend` |
| **Topic mock tests** | 9 timed tests (DSA, C, C++, Python, Java, SQL+DBMS, OS+networks, aptitude, reasoning; 10 questions in 12 to 15 minutes each) from the same 325-question bank, with a score report and weak topics | ✅ |
| **Guided projects** | Portfolio page, to-do app, quiz game, number guessing game | ✅ |
| **Practice sets** | 44 extra practice lessons across tracks, 6 of them for aptitude and reasoning (`src/content/tracks/aptitude.ts`) | ✅ |
| **Section checkpoints** | Scored test per roadmap section from its modules' practice questions; 70% first-time right = mastered; per-module results | 🧪 `content-v2` |
| **Interview practice** | 26 questions with model answers, reasoning, follow-ups; reveal and self-rate; optional timer; weak topics | 🧪 `content-v2` |
| **Spaced review** | Finished modules return after 1, 3, 7, 14, 30 days; remembered moves up, forgotten restarts; Home card when due | 🧪 `content-v2` (`src/content/review.ts`) |
| **Revise** | Modules needing revision (from wrong answers and failed checkpoints), mistakes review, saved stops, quick-recall cards | 🧪 `content-v2` |
| **Module practice** | A **Practice** button on finished modules: 4 new exercises plus 1 review exercise from an earlier module | 🧪 Python only (40 exercises), on `paths-feature`/`main` code but not yet in a store build |

## The placement score
It replaced the “Full placement mock” (28 Dec 2026). Old Full mock results stay in the list, but don't count as placement scores.

| Part | Questions | Points |
|---|---|---|
| The learner's language (Python, C, C++ or Java) | 5 | 25 |
| DSA | 5 | 25 |
| SQL and DBMS | 3 | 15 |
| CS basics (OS, networks, OOP) | 3 | 15 |
| Aptitude and reasoning | 4 | 20 |

- 5 points for each right answer, nothing lost for a wrong one. The flag on the hill is at 80.
- **Placement month:** asked once before the first test (“I don't know yet” is fine) and changed from the start screen. It gives the weeks left and splits the study plan; the last 2 weeks are for mock tests.
- **Language:** from the learning plan. Without one, it is chosen on the start screen.
- **Retakes** show questions the learner hasn't seen first. SQL questions about tables that aren't shown are left out, and DSA questions with Python code go only to Python learners.
- **Home card:** for learners whose goal is placements, who follow the placements path, or who already have a score.
- **Sharing:** the picture shows the score or the growth since the first test, and the first name only if the switch is on. It never shows weak topics. The picture and the app link are two buttons, because sending both together needs another native library.
- English and interviews are not in the score, and the report says so. A score from before 2 Jan 2027 has no aptitude part, and its report shows its own four parts.
- Aptitude and reasoning questions are in `src/content/aptitudeBank.ts`. `aptitude.test.ts` works out the answers again, so a new aptitude question needs its calculation there.
- The last 30 results are kept, and the first placement score is never dropped.

## The Sunday challenge
| When (India time) | What happens |
|---|---|
| Sunday, 7 AM to 9 PM | Take it once: 10 questions, 8 minutes. The clock keeps running if the learner leaves, and the answers given count when it ends |
| Sunday, 9 PM | The ranking and the right answers open. The ranking stays on Home until the end of Tuesday |

- **Same paper for everyone:** 5 DSA, 1 SQL, 1 DBMS, 1 OOP, 1 OS and 1 networks question. None needs one programming language. Only the order of the options differs.
- **Phones work the paper out without internet** from the lists in `src/content/weeklyPaper.ts`. **Never edit, reorder or extend those lists, or change the meaning of a question in them:** two app versions would then show different papers. For new questions, add a second set of lists that starts on a later Sunday. A question comes back after 14 weeks, in a new combination.
- **Stones:** one for each Sunday. Orange top = took part, green top = 8 or more right. 1st, 2nd or 3rd is written on it when 5 or more students took part. Missing a Sunday costs nothing.
- **Ranking:** most right answers first; for the same score, the faster student. Learners in the lower half see their score first, not their place. See [07](07-league-and-safety.md).
- **Guests** can take it and keep the stone. The ranking needs sign-in before 9 PM. Without internet, the result is sent as soon as there is a connection, if that is before 9 PM.
- **Home card:** for the same learners as the placement score. Others find it in the mock tests list.
- **Reminders** are off until the learner turns them on: Sundays at 10 AM, and once at 9 PM for the ranking.
- **Practise last Sunday's questions** is a normal practice test and changes no stone or ranking.
- It pays like a mock test: 3 XP and 1 coin for each right answer.

## Challenge a friend
1. The learner picks a topic (placement mix, Python, Java, C, C++, DSA or aptitude) and answers 5 questions in 4 minutes.
2. They send the link. The friend opens it, answers the same 5 questions and sees who won.
3. The friend sends their result back with one tap. Opening that link shows the learner who won.

- **No server, account or database.** The link carries the question ids, the first names, which answers were right, and the time (`src/lib/duelLink.ts`). So the learner sees the friend's result **only when the friend sends it back**.
- **Winner:** more right answers; for the same score, the faster one; both the same is a draw.
- **One try for each challenge.** The clock keeps running if the learner leaves. Opening the link again shows the result.
- **One link works for many friends,** for example a class group. Each result is added to a small table.
- **The challenger's score is not shown** before the friend has finished.
- **A friend who is new to the app** can play right after installing it, before the opening questions. They only type a first name. Google Play doesn't pass the link on, so they tap it again after installing.
- **Questions** come from the mock test bank. **Never remove a question or change what it asks:** old links would ask something else. If the app doesn't know a question, it asks the learner to update. Questions of today's and the next Sunday challenge are left out. Java (16) and C (21) have the fewest questions, so they repeat first.
- It pays like a mock test: 3 XP and 1 coin for each right answer. The newest 30 challenges are kept.
- A link can be faked by someone who knows how. Nothing is won, so that is accepted.
- Names go through the word filter on both phones.

**The link page** is `docs/challenge.html` on GitHub Pages. WhatsApp only makes `https` links tappable, so this page has the button that opens the app. It is live only once it is on `main`, and it would stop working if GitHub Pages is switched off (for example by making the repository private on the free plan). Until then, pasting the message in the app works.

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
| Mock tests | `src/content/mockBank.ts`, `src/content/aptitudeBank.ts`, `src/app/mock/index.tsx`, `src/app/mock/[kind].tsx` |
| Sample tables beside SQL questions | `src/features/mock/SampleTables.tsx`, `tablesIn` in `src/content/sqlFixture.ts` |
| Placement score | `src/content/placement.ts` (rules, score, study plan), `src/features/placement/`, `src/app/placement/` (report, review, share), `src/components/PlacementCard.tsx` (Home) |
| Sunday challenge | `src/content/weekly.ts` (rules, clock), `src/content/weeklyPaper.ts` (questions), `src/state/WeeklyKeeper.tsx` (hands in, sends the result), `src/features/weekly/`, `src/app/weekly/`, `src/components/SundayCard.tsx` (Home), `src/lib/weeklyRanking.ts` |
| Challenge a friend | `src/content/duel.ts` (rules), `src/content/duelPaper.ts` (questions), `src/lib/duelLink.ts` (the link), `src/state/DuelKeeper.tsx` (ends it on time), `src/app/challenge/`, `src/features/challenge/`, `src/components/ChallengeCard.tsx` (Home and Practice), `docs/challenge.html` |
| Projects | `src/content/projects.ts` |
| Practice tab | `src/app/(tabs)/practice.tsx` |
| Checkpoints | `src/content/checkpoints.ts` |
| Interview practice | `src/content/interview.ts`, `src/app/interview.tsx` |
| Revise | `src/content/revision.ts`, `src/app/revise.tsx` |
| Daily line | `src/content/quotes.ts` (quotes only with a named source; otherwise labelled "CodeYatra tip") |

## Tests
`src/content/__tests__/drills.test.ts`, `mock.test.ts`, `aptitude.test.ts`, `placement.test.ts`, `src/features/placement/__tests__/PlacementTest.test.tsx` (taking the test), `weekly.test.ts` and `src/features/weekly/__tests__/Weekly.test.tsx` (the Sunday challenge), `duel.test.ts`, `duelLink.test.ts` and `src/features/challenge/__tests__/Challenge.test.tsx` (friend challenges), and the exercise tests that run every answer.

## Next
Module practice for C, DSA, CBSE and Java (~40 exercises each), then the other tracks.
