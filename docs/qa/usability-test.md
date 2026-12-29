# Usability test kit — DQ-06 (can run early on the prototype)

The prototype in [`../design/prototype-v4.html`](../design/prototype-v4.html) is tappable now, so this test does not have to wait for the build. Run it in week 2 with 5 people, and again in week 4 on the real app with 5–8 people if time allows. Two rounds is better than one round with more people.

## What we are testing

1. Can a first-time user register and log a workout without help?
2. Does the Home screen communicate "how much did I train this week" in under 10 seconds?
3. Are the units and the volume concept (`sets × reps × weight`) understood, or do people misread them?
4. Where do people expect Edit and Delete to live?

We are **not** testing visual taste ("do you like the green") — say that out loud in the session so the feedback stays on the flow.

## Participants

- 5 people for the prototype round; gym-goers who have tracked workouts before, any gender.
- Not CS students who have seen the wireframes. One teammate's friend who has never heard of the project is ideal.
- Recruiting message: *"We're building a small workout logging app for a course project. Could you spend 15 minutes trying it and telling us what's confusing? No preparation, no right answers."*

## Session script (15 minutes)

| Min | Step | Say |
| --- | --- | --- |
| 0–2 | Consent | "I'll record notes, not your name. You can stop any time. There are no wrong answers — you're testing the app, not yourself." |
| 2–4 | Warm-up | "Tell me the last workout you did and how you usually remember it." |
| 4–10 | Tasks (below) | Read the task, then stay quiet. Only answer with "what would you do next?" |
| 10–13 | SUS questionnaire | "Ten quick statements, 1 = strongly disagree, 5 = strongly agree." |
| 13–15 | Debrief | "What was the most confusing moment? What would you remove?" |

## Tasks

| ID | Task | Success looks like | Watch for |
| --- | --- | --- | --- |
| T1 | "Create an account, then log today's bench press: 4 sets of 12 at 60 kg." | reaches Home with the workout in the list | hesitation at "Sets" vs "Reps", date confusion, save button state |
| T2 | "Find the workout you did two days ago and tell me what you lifted." | opens Detail from Home | tries tabs first, expects search |
| T3 | "Change that workout's weight to 62.5 kg." | finds Edit, changes value | looks for edit inside the list row, expects swipe |
| T4 | "Delete the workout you just created." | confirm sheet, then gone | fear of no undo, cancels once |
| T5 | "How many kilograms did you lift this week in total?" | reads the third tile | reads tile as total weight, not volume |

Do not demonstrate anything. If someone is stuck for 60 seconds, note the timestamp and move on.

## Metrics

| Metric | How |
| --- | --- |
| Task success | per task: unaided / hinted / failed |
| Time on task | stopwatch, T1 and T3 only |
| Errors | mis-taps, wrong tab, backtracking |
| SUS | 10 items, score below |
| Quotes | verbatim, one per participant minimum |

## SUS questionnaire (System Usability Scale)

1 = strongly disagree … 5 = strongly agree. Odd items are positive, even items negative.

1. I think that I would like to use this app frequently.
2. I found the app unnecessarily complex.
3. I thought the app was easy to use.
4. I think I would need the support of a technical person to be able to use this app.
5. I found the various functions in this app were well integrated.
6. I thought there was too much inconsistency in this app.
7. I would imagine that most people would learn to use this app very quickly.
8. I found the app very cumbersome to use.
9. I felt very confident using the app.
10. I needed to learn a lot of things before I could get going with this app.

**Scoring:** for odd items subtract 1; for even items subtract the answer from 5. Sum, then multiply by 2.5 → 0–100. Target: mean ≥ 70 by week 4, and no single participant below 50 without a named cause.

## Observation sheet

| Participant | T1 | T2 | T3 | T4 | T5 | SUS | Biggest friction | Quote |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| P1 | | | | | | | | |
| P2 | | | | | | | | |
| P3 | | | | | | | | |
| P4 | | | | | | | | |
| P5 | | | | | | | | |

## Analysis (goes into the report's Evaluation section)

1. Success rate per task; anything under 4/5 becomes a fix list item, not a "note".
2. Median SUS + range; report the range, not just the mean.
3. Group friction into three buckets: copy (label wrong), flow (wrong place to tap), missing (feature absent). Fix copy and flow before submission; missing features go to P1.
4. Quote one verbatim per bucket in the report — reviewers remember quotes, not tables.
5. File fixes as issues with `label: design` and link the participant ID, never the name.

## Consent line for the report

> Five participants took part in a moderated think-aloud test of a clickable prototype. Sessions lasted 15 minutes, were not audio-recorded, and notes were anonymised to participant IDs. Participation was voluntary and unpaid.

## What to do with a failed task

A failed task is a finding, not a lost demo. If T3 fails for 4/5 people, that is the strongest evidence in the report that the Edit affordance is wrong — fix it and say so in the Evaluation section: "the first prototype hid Edit inside the list row; after moving it to the detail header, 5/5 participants found it."

## Week 4 round: exit questionnaire (DQ-06 AC)

After the three tasks, ask the participant to rate these five statements on a 5-point scale
(1 = strongly disagree, 5 = strongly agree):

| # | Statement |
| --- | --- |
| Q1 | Ease: the app was easy to use. |
| Q2 | Clarity: the labels and numbers were clear. |
| Q3 | Speed: logging a workout was quick. |
| Q4 | Looks: the design is attractive. |
| Q5 | Would use again: I would use this app again. |

Then ask two open questions and record the answers verbatim:

1. What was the most confusing moment, and what would you change?
2. What would stop you from using this app every week?

### Raw data table (fill one row per participant)

| Participant | T1 | T2 | T3 | Q1 | Q2 | Q3 | Q4 | Q5 | Confusing moment | Would-use blocker |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| P1 | | | | | | | | | | |
| P2 | | | | | | | | | | |
| P3 | | | | | | | | | | |
| P4 | | | | | | | | | | |
| P5 | | | | | | | | | | |

### Summary template (goes into the report)

- Task success: T1 __/5, T2 __/5, T3 __/5.
- Mean rating: ease __, clarity __, speed __, looks __, would-use-again __.
- Top three concrete fixes: 1) ____ 2) ____ 3) ____ — each either made in code (issue link) or parked in P1 with a reason.
