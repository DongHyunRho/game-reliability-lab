# How I work

I start with the moment a player is supposed to enjoy, not the number I hope to move. A quicker path is only better if it makes a choice clearer, more satisfying, or more meaningful. A world earns trust when actions have consequences and its systems respond consistently.

## Start from the part that failed

When a build feels wrong, I ask what would make someone put it down. I turn that into a small, observable question: did the player understand what happened, did the control respond, or did the game state actually fail? If the core interaction isn't enjoyable, I prefer to rebuild it in a separate candidate rather than polish around it.

## Reproduce first, then improve

I compare revisions under the same conditions whenever I can. The useful result is not simply a green test: it is knowing what would have failed before, what now behaves differently, and what stayed unchanged. A simulation can prove a state transition. It cannot prove whether a real person understood the feedback or whether the sound felt right.

## Study why great work feels great

I study strong games for the decisions and feedback that make a moment work, not for assets or layouts to copy. I then test whether the underlying idea fits what I want players to feel. I use AI to explore alternatives and try to disprove my assumptions; a plausible answer is not evidence until it changes a test, a decision, or something a player can experience.

**Public example:** [A delayed handoff is not a failed handoff](CASE_STUDY.md). The example and its input traces are synthetic. They show my process without publishing any private project.
