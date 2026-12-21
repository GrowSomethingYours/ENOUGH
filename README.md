# ENOUGH.

**[Play ENOUGH.](https://enough-precision-26.praiseworthyebony128.chatgpt.site) · [Watch the demo (MP4, 2:03)](docs/ENOUGH.mp4) · Three acts · About five minutes**

*How much do you need to know before you decide?*

ENOUGH is an interactive thought experiment about the price of evidence. You decide when to investigate and when to stop. The opening asks whether you know enough. The epilogue asks whether you have the courage to act. At an ice station, two reports recommend the same trial. You have £50 left. Do you act, walk away, or spend it all to find out if the reports share a source?

**Code Olympics Winter 2026 · Precision**  |  English / 中文  |  [Run the tests](#reproduce)

**Selected cases and random play** · The opening cases are fixed before your choices. The probabilities and strategy comparisons use the full model. Select **New random round** in Ice or Rift to draw from its weighted population. The fresh Source trial is random too. Back keeps the draw.

**Play offline** · Download [ENOUGH.html](ENOUGH.html) and open the saved file in a browser. Start in Ice for all three acts, or choose **03 / Source** for the question above. No install or account required.


## Try it in a minute

1. In **03 / Source**, choose before looking up the solution. Unseal report B and open the explanation. Switch between **Independent** and **Shared**. What changed while both reports stayed positive?
2. Choose the option to skip the replay and explore the decision tree for a quick comparison, or rewind and buy evidence one step at a time for the full puzzle.
3. Compare £130 with £129 in the tree. Which purchase becomes impossible on the original path? Can you still make it in a different order? Open **See the maths** to edit assumptions or save your receipt.

## Try to break it

In the Lab, open the maths panel. Enter `50.000000001` as the budget. Some browsers accept this as a whole-pound step. ENOUGH rejects it, clears the strategy and disables export. Enter `130` to recover. The input check uses the typed digits before rounding, so even `1.00000000000000001` is rejected. Use plain whole numbers without exponents. A decimal suffix of zeros is allowed.

A second check follows the recommended actions in **every world** of 1,600 seeded models, 101 two-report settings, 101 audit cases and 131 budget caps. It pays each fee, rejects repeat purchases and overspending, and compares the resulting weighted payoff with the solver’s claim. This catches a wrong recommendation even when the headline number is right.

## Check the result

Run `node test.js` from the repository root with Node.js 20+. No package installation required. The tests compare the solver with independently enumerated policies, cover each whole-pound budget from £0 to £130 in the example, and check the shipped HTML against the build.

All scenarios are fictional. The game runs locally with no network calls. Downloading a decision record saves a text file on your device. The optional [browser checks](#reproduce) cover keyboard controls, narrow screens and exports. [AI use](#ai-use) is documented below.

## Why check the source?

Two reports can repeat one measurement. What would you pay to find out whether a second report contains a second observation?

In geological mapping, several indicators can derive from a common geophysical dataset. [Bruce et al. (2020), Minerals 10, 738, p. 29](https://researchonline.jcu.edu.au/66735/1/66735_Bruce_et_al_2020.pdf#page=29) discuss how dependence between evidence layers constrained their choice of methods. This motivates the question. All ice-station parameters, payoffs and observation rules here are fictional. No observations were taken from the paper. The audit reveals the source relationship perfectly, a deliberately strong simplification.

## How the story unfolds

All three opening choices lead to the survey menu. The first choice in Ice records a hunch. It costs nothing and does not count towards the grade. Read each forecast as the chance of an open route **after** that particular reading. After an echo, the game shows how often the same reading is misleading, rounded to a count per 100. It uses only compatible worlds. You can decide without buying anything. After choosing, see your cash result, assess your plan and explore a compatible world. A locked-in outcome has no opposite world. The last puzzle is to find a price at which buying a perfect survey first is at least tied for best.

In Ice, the comparison table inside **See the maths** holds the displayed world fixed. Its rows show one survey or none. Unbought readings appear only after a decision and do not affect the grade. Replaying the displayed route uses its original readings. The price puzzle restores the full survey budget for calculations. The original round stays on record. Inside the drawer each bar compares a first move with optimal follow-up. Lowering the bore price can also improve the echo plan because it can include a later bore. The highest default whole-pound price for drilling first is £12,258. At £12,259 the echo wins.

Ice and Rift show a trail after the first reading. The latest reading and updated chance of passage appear immediately. Open the trail for a recap. Committing to send or stay unlocks other possible readings at each visited step. These are alternatives at that moment, before later evidence. This differs from switching the final outcome while holding every purchased signal fixed.

Source opens with a new role, a fresh budget and separate stakes. Open the two reports to predict a decision. Switching source scenarios is free and hypothetical. Play the opening question, then rewind for a fresh round. You can also explicitly skip to the solution. In a fresh trial, the first prompt offers A. Select the other survey options to start with B or the audit. Stop buying at any time to act or walk away. When no more checks are affordable the final choice opens automatically. The calculations drawer contains the trail and assumptions. The interactive tree shows one optimal plan from scratch. Select an outcome to expand its continuation. The net figure in **See the maths** is the expected value over all outcomes, while the terminal card reports the probability and remaining funds on the selected path. The choice of branch cannot affect a previous round or grade.

**Back** restores earlier choices, funds and the original hidden draw. Up to 80 snapshots are kept in this tab. There is no penalty. Replaying after a reveal is practice. It cannot be treated as a blind performance measurement. The first instinct, the prediction about your play, the gate count and the missing pound are unscored. The strategy comparison is available in the review. In the opening Source question the prediction itself is the commitment.

<details>
<summary><strong>Source walkthrough and budget explanation · spoilers</strong></summary>

### Source walkthrough

1. Open **03 / Source** and select **Open the two reports**. You have two favourable reports and £50 left. Commit to acting, leaving or auditing. Unseal B and choose the explanation to compare both source scenarios. The reports stay positive as you switch between **Independent** and **Shared**.
2. Start a new random trial for an unconditional draw. Buy A. After a positive, check the source before buying B. A copy cannot improve your information. If independent, read B and act only on two positives. All other paths stop. The page evaluates reached actions with optimal follow-up. The realised cash result is separate.
3. Select **Accept the challenge**, predict which purchase breaks the £129 limit, then add £1 to restore the route. Choose the three-act review after trying the budget control. Skipping the puzzle leads straight to the closing reflection. The optional lab is available after the ending. A single pound removes the branch in which all three checks are affordable. Optimal expected net falls from £50 to £10. Vary costs, change the prior, play your own case or save a local decision record. The bilingual plain-text receipt lists the current policy, assumptions, source thresholds and fees. Separate sections preserve the original choice and most recent round if played, even after editing calculator inputs. The calculator scans all 101 whole percentages for sharing at which buying first strictly beats deciding immediately.

The **desk** is a conditional question about two reports already bought. The **calculator** starts with zero purchases and also shows the hypothetical decision after two positives, including whether the budget permits it. The break-even price measures willingness to pay before a cash limit. The fee itself must fit in the remaining budget.

### Why a path can disappear

strategy.js builds a single analysis for the tree, calculator and downloaded receipt. It also solves a reference case with enough budget for all three tests, subject to the £10,000,000 input ceiling. It follows a maximum-spend path in that optimal plan and replays its exact sequence under the current cap. A grey label appears only when the solver returns a null choice for the next unpurchased test. It does not mean that the test is unavailable in every order.

At £129, buying A and auditing leaves £59. B costs £60. The new policy skips the audit and can still buy B after a favourable A. The first move stays the same and the best expected net drops by £40. The reference line stays fixed when inspecting other branches. Changing the cap, prices or assumptions recomputes the model.

</details>

## Assumptions

Enter a binary decision, success probability, net gain on success and loss on failure before investigation costs. Walking away pays £0 before fees. The two reports have equal symmetric accuracy (sensitivity = specificity). With probability q the two reports share the same reading. Otherwise they are independent conditional on the true outcome. A, B and the audit may be purchased in any order. A source audit reveals only whether the readings are shared. It can check identifiers before either report is read. The project outcome and the source type are initially independent. A shared reading is not marked as such when acquired. q describes how readings are generated. In this symmetric model it equals the conditional correlation given a fixed outcome when signal variance is positive. The overall correlation also reflects the common underlying outcome.

Below 50% symmetric accuracy, reverse each label. At 20%, reading a negative as favourable gives 80% accuracy. With loss £4,000, budget £80, audit £100 and q = 0, buy A, buy B only after a negative, and act only after two negatives. The optimal net is £190. At 0% accuracy the first report alone reveals the outcome and the optimum is £480. At 50% the reports convey no information. The model excludes risk preferences and estimates no inputs from documents.

The calculator shows one optimal continuation, marks first-move ties, and can save an offline decision record. Amounts use whole GBP from 0 through 10,000,000 and probabilities use integer percentages. The calculator shows expected pounds with up to eight fractional digits, including sub-penny differences. It rounds the agreement probability to two decimal places and branch probabilities to one. Comparisons use the underlying integer scores.

<details>
<summary><strong>Ice and Rift walkthrough · spoilers</strong></summary>


1. In Ice, choose **Show me the survey options first**, then send without a survey. Make a prediction, then select **What happened?** and **Review my decision**. Switch worlds after committing. The same observations allow two outcomes. The decision grade stays fixed even when the realised return changes sign.
2. Replay and buy the echo. Follow the echo. Open the calculations in the price challenge. Move the full survey price to £13,200. The best plan buys certainty only on a negative echo. Select **Try this price on the original route** and buy the echo again. The hidden route and readings stay fixed. The new price makes the bore affordable after the echo.
3. In Rift, each single bore has zero standalone gross value. Choose to check A first. If it is blocked stay, otherwise buy B and send only if open. Compare with buying both results up front. The passage puzzle asks about a fixed A-first rule over 100 trips, regardless of the order you chose in your own round.

Navigation returns to the selected cases. New random round restores default prices and samples again. Custom round lets you play with different financial terms. Strategy previews become available only after a decision. Preview leaves the current game alone. Playing those terms starts a new draw. The alternate world is a compatible illustration selected by order, with no random draw. The price slider previews a fresh solution and leaves the completed grade unchanged. **Try this price on the original route** starts a labelled practice round using the original draw, even if you are viewing its opposite. A practice round scores the new choices under the new price, ignoring knowledge from previous rounds. It does not measure blind performance.

</details>

<details><summary>How the selected cases work (spoilers)</summary>

In moments.js the opening routes are selected before input. They illustrate possible outcomes and cannot estimate frequencies. Ice uses the blocked route with an open echo (6 of 100 by weight). The forecast is unscored and omitted when a bore has already settled the question. A comparison with another plan leaves your actual result intact.

Rift uses a blocked A and an open B. Checking A alone saves £6,000 against the £10,000 joint survey in this case; the joint price is a bundle discount against £12,000 bought separately, but still costs more than stopping after A. Source illustrates a shared observation through the fictional record ICE-047. Revealing the example is free. The animation respects reduced motion. The independent alternative remains available for comparison.

</details>

## Reproduce

Use Node.js 20+ from this directory. No dependencies or installation. Tests run with one command.

    node test.js

Rebuild with `node build.js`. The build embeds engine.js, lab.js, source-ui.js, report-ui.js, strategy.js, tree.js, interface.js, moments.js and story.js verbatim in index.in. The packaged HTML is checked for parity. Keep LF line endings.

The Node suite checks all six orders of three purchases, the path-dependent step counter, unscored retries and separate gate and price screens. It exercises guided choices, backtracking and the three puzzles. It checks every budget from £0 through £130 for the example and includes deterministic markup tests with a small DOM adapter. An additional browser check uses Python Playwright and Chromium. If installed, run `python3 browser_test.py` from this directory. Set CHROME to an existing Chromium executable if needed. It fixes the draws and checks 20 survey paths in each of four language/width combinations (English at 1280 and 320 px, Chinese at 390 and 320 px), the matching worlds, the price control, custom settings, replay, keyboard predictions, skipping, tiny amounts, reversed accuracy, branch exploration, hidden alternatives before commitment, the budget slider and text download. Two further runs complete all three acts at 320 px in English and Chinese using Tab, Enter and arrow keys. They check focus, the accessibility tree, the original draw after Back and the £129 prediction. No Python or browser automation dependency is needed for the app or the Node suite.

## Decision rule

The objective is maximum expected net GBP under a hard survey budget. Only probe success earns the prize. Failure incurs the stated loss. Holding pays zero before survey costs. Fees already paid reduce cash but cannot be recovered and thus do not change the ranking of terminal actions.

Each possible world fixes both the route state and all readings. An observation partitions the current worlds by its signal. This representation permits correlated readings. New signals never arrive unless bought. Surveys may be purchased once. All actions and prices are known. There is no time discount, risk aversion, or update to the physical world.

For a subset with mass M and successful weight S, the score for sending is S × win − (M−S) × loss. Holding scores zero. A test costs M × fee in score units, then adds the best scores from its disjoint children. Divide by M only to display expected pounds. Each child has one fewer test available. The maximum follows by backward induction. Ties prefer stopping, then holding over sending at equality, then the earlier survey. The grade accepts any tied optimum. It evaluates only reached decisions, assuming optimal continuation when comparing actions. Conditional shortfalls on a realised path should not be summed as ex ante regret.

The signal-only gross value forbids later purchases and excludes its fee. The value of perfect information is the difference between choosing correctly in every world and acting now. It bounds the gross expected benefit of any information strategy. The first action need not be the individually most informative test.

Each node's choices array has exactly one entry per survey in the original order. A null slot indicates a previously purchased or unaffordable survey. Check for null before accessing score. A score of 98 across two equally weighted worlds represents £49.

## Exact checks

### Two favourable reports already purchased

At the desk, success and copying each have a 50% prior. Accuracy is 80% on each true outcome. The payoff is £1,000 for success and −£5,000 for failure. The break-even probability is 5/6.

| Joint event | Success | Failure | Total |
| --- | ---: | ---: | ---: |
| Shared and ++ | 20% | 5% | 25% |
| Independent and ++ | 16% | 1% | 17% |
| All ++ | 36% | 6% | 42% |

After ++, the chance of sharing is 25/42. Acting now yields (360 − 300)/0.42 ≈ £142.86. The shared case gives 80% success and −£200 for acting. The independent case gives 16/17 success and about £647.06 for acting. Acting only when independent earns (160 − 50)/0.42 ≈ £261.90 before the audit fee. The audit is worth 50/0.42 ≈ £119.05 before the budget cap. After a £50 fee the plan earns about £211.90. All calculations here exclude the previous £80, which is sunk. An impossible pair has no posterior.

### Starting with no reports

The full plan earns £110 gross. A always costs £20. A is positive half the time, triggering a £50 audit. B costs £60 only when A was positive and the sources are independent, a quarter of draws. Expected net is 110 − 20 − 25 − 15 = £50. The maximum spend on one path is £130. Buying B after positive A and auditing only after ++ earns 110 − 20 − 30 − 0.42 × 50 = £39. Auditing first earns 110 − 50 − 10 − 15 = £35. Opening with B and following the best remaining plan earns 110 − 60 − 25 − 5 = £20. The £39 plan starts with A. With no audit the best plan earns 60 − 20 − 30 = £10. The last value also holds at a hard cap of £129. The desk value of an audit and the gain from making audits available before any purchase answer different questions.

lab.js retains separate possible worlds for shared and independent readings. Each row weight equals P(outcome) × P(source) × P(A | outcome) × P(B | A, outcome, source) scaled by 100⁴. For shared readings the last probability is 1 for agreement and 0 otherwise. source-ui.js handles the fixed desk and the separate sampled round. report-ui.js drives the editable calculator and export. Every recommendation comes from the same solver or the equivalent comparison of the three conditional desk scores.

### Additional checks

- The suite independently enumerates policies for 101 seeded three-test audit cases and checks their joint positive masses. An unaffordable audit recovers the two-test model. At q = 0 or 1 an audit has no value.
- For a two-report check, set loss £4,000, budget £80 and audit fee £100. The best net is max(0, 190 − 240q) for q from 0 to 1. At 79% sharing, buying A earns £0.40. At 80%, the plan loses £2 while walking away earns £0. The suite checks all 101 integer percentages and 250 random two-report policies.
- Ice has weighted (open/echo open, open/echo blocked, blocked/echo open, blocked/echo blocked) outcomes of 56,14,6,24. The best immediate value is £10,000. Free certainty earns £28,000. A £4,000 echo yields £14,800 net. At a full survey price p, compare 28,000 − p, 14,800 and, when affordable, 20,400 − 0.38p. The last option verifies only negative echoes. At £13,200 this earns £15,384.
- Rift has four equally likely pairs of gate states. Both must be open. The break-even chance is 60%. Buying either bore alone never raises the odds above 50%. The best staged policy yields 25,000 − 4,000 − 0.5 × 8,000 = £17,000. At £8,000 a complete survey ties this policy.
- test.js independently enumerates complete policies and plays them against 1,600 seeded models (1,000 two-test binary, 300 three-test binary and 300 two-test ternary). It also checks 362 slider prices against direct formulas, budget boundaries, exact ties, order invariance, perfect-information bounds, invalid inputs and a six-test 64-world case. The oracle only covers the small families above. The 64-world cases have separate analytical checks with free and paid tests.
- solve(model) accepts 1–64 positive integer-weight worlds (total weight ≤100,000,000), Boolean safe, and one nonempty string (≤32 UTF-16 units) per test in signals. Up to six nonnegative integer costs. Each cost, budget, win and loss is at most £10,000,000. Invalid structures raise errors. The report model uses weight 100⁴. At the allowed maximum mass a route pays at worst £20,000,000 including all fees. Absolute weighted sums are bounded by 2 × 10¹⁵, below the JavaScript safe integer limit. Display probabilities are rounded. The state space can grow exponentially with test count. This is a finite teaching model and does not infer real-world priors or validate geology.

## AI use

The participant shaped the question, the three-act structure and the playtest revisions. OpenAI Codex designed the fictional scenarios and wrote the solver, interface, tests and documentation. Muse contributed independent reviews and revised the experience, copy and tests.

<details>
<summary>Full contributions, design decisions and demo production</summary>

The participant defined the central question about when to stop collecting evidence and proposed combining decision quality, counterfactual worlds and limited budgets. OpenAI Codex designed the fictional scenarios and wrote the solver, interface, illustrations, build, tests and documentation. Codex ran automated checks. The participant requested independent critiques from other AI tools. They flagged gate symbols, sparse choices and limited transfer beyond two scenarios. Codex implemented and tested the revisions, including the two-report calculator.

A further AI review suggested asking for a prediction before showing the solution, explaining reverse signals and preserving sub-penny differences. Codex implemented these changes and corrected the review’s numerical explanation by checking the joint probabilities. The participant explored paying to verify the origin of evidence. An AI reviewer proposed the £130 ordering challenge. Codex checked the calculations, extended the model and implemented the audit, replay, readable receipt and tests.

The participant proposed keeping the three-act structure while letting players explore evidence as it arrives. Codex implemented the trail, interactive policy view and tests. Codex also prepared the README, a static entry page and a captioned demo from selected browser rounds. Captions were added during editing. After playing V6, the participant identified confusing navigation, missing context for the probabilities and a confusing outcome screen. The participant requested a puzzle with one question at a time and supplied a guided-flow brief developed with an AI reviewer. Codex implemented the guide, reversible steps and puzzles, adapted the tests and rebuilt the captioned demo using fixed draws for reproducibility. The participant flagged uncertainty about when a round was random. Codex labelled the draw and added conditional frequencies for each echo. During the next playtest the participant requested immediate readings, itemised payouts, a same-world choice comparison and a clearer baseline for prices. Codex implemented those changes and checked both languages. Following a further participant playtest summarised with Muse, Codex simplified the price screens, separated the gate explanation, added a trial introduction and guided individual purchases. The participant asked for plain-language reasons alongside the prices and the actual path, followed by a closing reflection before the optional lab. Codex implemented the changes, adapted the tests and refreshed the demo. Following another playtest, the participant and Muse proposed a pause in each act. Codex implemented the selected cases, source animation, choice-specific comparisons and tests. Muse also revised the opening, the Rift package price, bilingual copy, the epilogue and tests. Codex repaired keyboard focus and small-screen layout in the epilogue, isolated the results of skipped acts, and updated the browser checks. The mathematical methods (value of information, conditioning and backward induction) are established. This project makes no claim of a new algorithm or measured AI performance. No external project code is included.

Codex added shared input validation and regression tests after reproducing a fractional-budget failure during final review.

The final demo uses selected browser frames, edited captions and pointer cues, generated ambient audio and a fictional prologue. The test display reproduces the output of a local Node run.

</details>

## Author’s note

知其不可而为之。

Mathematics can tell you whether a risk pays off on average. Only you can decide whether it is worth taking.
