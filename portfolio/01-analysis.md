# 01 Analysis

Back to [overview](00-overview.md). Next: [02 Advice](02-advice.md).

## Evidence available

| Artefact | Where | Status |
|---|---|---|
| Problem and app description | [`design/PROMPT.md`](../design/PROMPT.md) sections 1 and 5 | Available |
| Activities and API analysis (25 Nov 2026) | Claude doc "Festival App: Activities and Tournaments Module" ([link, private](https://claude.ai/artifact/1NBczcrqvzTLy8c31fiFVD)) | Available, not in repo |
| Ideation: round 1 and 2 design directions | Design canvas "Festival Recycle App: Concept Mockups" ([link, private](https://claude.ai/artifact/8YACuW8FmCe5Kp4mktGbyV)), boards `Main`, `Groups`, `Staff`, `Calm`, `Night`, `Quests`, `Wallet`, `Race` | Available, not in repo |
| Concept comparison: round 3 (five concepts, same three screens) | Same canvas, boards `Quests-*`, `Wallet-*`, `Race-*`, `Clear-*`, `Meetup-*` | Available, not in repo |
| Research plan and results with DOT methods | | MISSING |
| Interviews, survey or field observation with festival visitors | | MISSING |
| Stakeholder map (interest and influence) | | MISSING |
| Analysis of real-world (non-digital) recycling solutions | | MISSING |
| Competitor or existing app analysis | | MISSING |
| Concept pitch or one-pager per concept | Only the short canvas notes per concept | MISSING (full version) |
| Screenshots of rounds 1 to 3 in the repo | `portfolio/assets/` | MISSING |

---

## E1 Problem description, audience and stakeholders

### What
I described the problem the app solves and who it is for. The description lives in the build prompt ([`design/PROMPT.md`](../design/PROMPT.md), section 1).

### Why
A festival produces a lot of waste and visitors have little reason to bring it to a recycle point. The idea is to make handing in waste easy and rewarding: one tap of the bracelet you already wear, and you get a lottery ticket or Munten.
TODO: the evidence for this problem (numbers on festival waste, observations, interviews). Without it, the problem is an assumption.

### How
The description sets one guiding principle that every later choice was checked against: *"calm, clear, almost no friction. People use it for seconds at a time, outdoors, in sunlight. High contrast, big touch targets, few steps."* (PROMPT.md, section 1).

### Result

**Audience and stakeholders, as they appear in the app** (not yet validated with research):

| Stakeholder | What the app gives them | Where in the app |
|---|---|---|
| Festival visitor | Find a station, hand in waste, tickets and Munten, team goal, meet friends, travel, lineup | Map, Station, Hand-in, Crew, Wallet, Travel, Lineup |
| Visitor's friends (crew) | Check in at a meet point for 2 hours, no live location | Check in, Crew |
| Team (equal-size visitor groups) | Shared goal of 200 bags, leaderboard | Crew |
| Station staff | Scan bracelet, pick item type, works offline | Staff scan, Staff station |
| Organizer | Totals per team, waste type and station, CSV export | Organizer |
| Data providers | NS, 9292, Open-Meteo, a tournament service | Travel, Activities |

TODO: interest and influence score per stakeholder, and a stakeholder map drawing.
TODO: confirm who the "client" is for this case (a real festival, Fontys, or fictional).

### Conclusion
The roles are clear because each one got its own part of the app. What I lack is proof that visitors actually want this. I would start the next case with interviews before I draw a single screen.

---

## E2 Research with DOT methods

### What
TODO: describe the research I did for this case.

### Why
TODO

### How
TODO: name the DOT strategies used (Library, Field, Lab, Showroom, Workshop) and the methods inside them.

What the project does support:
- **Library:** API research for travel, weather and tournaments in the activities doc (NS Reisinformatie, 9292, Open-Meteo, Challonge or start.gg, Lichess, Firebase Cloud Messaging), including terms such as "9292 needs approval" and "Open-Meteo is free for non-commercial use with CC BY 4.0 attribution".
- **Showroom:** five design directions compared side by side in round 2 and five concepts in round 3 on the design canvas.
- **Workshop:** design rounds 3 and 4 were changed based on feedback (canvas notes on `Clear` and `Meetup`: "Built from your feedback"). TODO: who gave this feedback.

### Result
TODO: short summary of findings.

### Conclusion
TODO

---

## E3 Real-world and existing solutions

### What
TODO: an analysis of how festivals handle waste today without an app, and which apps or systems already exist.

### Why
My teacher asked for analysis of different solutions, including real-world ones and not only digital ones. This item answers that.

### How
TODO: compare at least three real-world solutions and two digital ones on the same criteria (effort for the visitor, cost for the organizer, reward, data).

### Result
TODO

### Conclusion
TODO: which ideas I reused in the app. One link already exists in the design: the visitor hands in a full bag and takes a fresh one at the station (PROMPT.md, section 1), and staff count hand-ins per item type.

---

## E4 Ideation: five design directions

### What
I explored the app in two ideation rounds on a design canvas before choosing a concept.

### Why
I wanted to compare very different ways the app could feel before committing, instead of polishing the first idea.

### How
- **Round 1** (canvas title "Festival Recycle App: visitor map, team challenge and staff station mode"): three screens, `1. Map: find a recycle point`, `2. Team challenge`, `3. Station mode (staff)`.
- **Round 2** ("five design directions for the key screen"): one key screen in five styles.

| Direction | Idea (from the canvas board title) |
|---|---|
| A. Calm | Map-first |
| B. Night | High contrast night mode |
| C. Quests | Gamified quest board |
| D. Wallet | Bracelet wallet, tap-first |
| E. Race | Competitive team race |

### Result
Quests, Wallet and Race went on to round 3. Calm and Night were dropped as separate directions, but their goals (calm, high contrast) came back in round 3 as the new `Clear` concept.
TODO: the reason Calm and Night were dropped.

### Conclusion
Making five directions quickly showed that "playful" and "calm" pull in different directions. The final design had to combine them. TODO: what I would change in how I ideate.

---

## E5 Mobile concepts and narrowing down

### What
In round 3 I compared five concepts on the same three screens (Home, Map, Crew), so they could be judged fairly.

### Why
Same screens across concepts means the difference is the concept, not the content.

### How
Descriptions are the canvas notes for each concept:

| Concept | Description (canvas note, shortened) |
|---|---|
| 1. Quests | Playful and gamified. Home is a list of daily quests. Chunky, high contrast borders. Best for engagement, busiest of the five. |
| 2. Wallet | The bracelet is the home screen: team, tickets and "tap at any station". Soft and rounded. Calmest of the original three. |
| 3. Race | Home is the live race between teams with a countdown and one button to the nearest station. Most energy, least calm. |
| 4. Clear (new, from feedback) | Calm, high contrast, almost no friction. One sentence and one button on Home. Check-in is one tap on Crew. |
| 5. Meetup (new, from feedback) | Friends and check-in first. "Where is everyone and where am I". Check in at a meet point instead of live location. |

TODO: a research component per concept (for example a short test or survey question that each concept answers).
TODO: a one-page pitch per concept for the 2 or 3 strongest.

### Result
The chosen direction combines three concepts:
- the **look** of Quests (playful neo-brutal: 3px ink borders, hard 4px shadows),
- the **principles** of Clear (calm, high contrast, few steps),
- the **meet-point check-in** of Meetup (no live location).

Quests were moved off the start screen and into Crew (canvas note on round 5: "Quests live inside Crew, not on the start screen"). The start screen is the Map.

### Conclusion
Combining concepts worked better than picking one winner, because each concept was strong on one thing. The risk is that the choice was based on my own judgment and feedback, not on tests with visitors. TODO: test the top concepts with at least five visitors next time.

---

## Feedback log

| Feedback received | From whom | What I did with it |
|---|---|---|
| Wanted calm, high contrast, almost no friction, and check-in at meet points instead of live location (as written in the round 3 canvas notes) | TODO: who | Added the `Clear` and `Meetup` concepts in round 3, and both shaped the final design |
| Evidence is too superficial and hard to read; needs more user tests, analysis of different solutions (also real-world), and a clear link to learning outcomes | Teacher | Rewrote the portfolio in this What, Why, How, Result, Conclusion format with an evidence list per outcome; real-world analysis and user tests still TODO |
| TODO | TODO | TODO |
