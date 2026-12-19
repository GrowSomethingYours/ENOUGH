# ENOUGH. | What would you pay for certainty?

Code Olympics Winter 2026 · Precision · An offline decision experiment

Open **ENOUGH.html** in a browser, without a server. Choose English or Chinese at the top.
Two fictional missions lead to a first-move challenge and an editable decision calculator. No accounts, network requests, real money or field data. All inputs stay in the page until you explicitly download a local text record.

## Try to change the answer

Open **03 / Your call**. Pick a first move before seeing the solution, or skip directly to the calculator. The grade assumes optimal follow-up and stays attached to the original case. Change the inputs, switch languages or revisit the page without changing that grade. **Retry the original challenge** clears your entries and hides the solution again.

Both reports are 80% accurate. At 80% shared, two positive reports raise the chance of success to 82.05%. That clears the threshold for acting. Yet buying A first loses £2 in expectation. Try 79% shared. The same investigation now earns £0.40 in expectation. Change the fees or the prior. The switch can move or disappear. The app checks all 101 allowed integer settings. No precomputed switch point is used.

Enter a binary decision, success probability, net gain on success and loss on failure before investigation costs. Walking away pays £0 before fees. The two reports have equal symmetric accuracy (sensitivity = specificity). With probability q the two reports share the same reading. Otherwise they are independent conditional on the true outcome. Either report can be read first. A shared reading is not marked as such when acquired. q describes how readings are generated. In this symmetric model it equals the conditional correlation given a fixed outcome when signal variance is positive. The overall correlation also reflects the common underlying outcome.

Below 50% symmetric accuracy, reverse each label. At 20%, reading a negative as favourable gives 80% accuracy. With the other example settings and q = 0, buy A, buy B only after a negative, and act only after two negatives. The optimal net is £190. At 0% accuracy the first report alone reveals the outcome and the optimum is £480. At 50% the reports convey no information. The model excludes risk preferences and estimates no inputs from documents.

The calculator shows one optimal continuation, marks first-move ties, and can save an offline decision record. Amounts use whole GBP from 0 through 10,000,000 and probabilities use integer percentages. The calculator shows expected pounds with up to eight fractional digits, including sub-penny differences. It rounds the agreement probability to two decimal places and branch probabilities to one. Comparisons use the underlying integer scores.

## A one-minute review of the missions

1. In Ice, send immediately. Switch worlds after committing. The same observations allow two outcomes. The decision grade stays fixed even when the realised return changes sign.
2. Replay and buy the echo. Follow the echo. Open God mode for the calculations. Move the full survey price to £13,200. The best plan buys certainty only on a negative echo. Select **Try this price** and buy the echo again. The hidden route and readings stay fixed. The new price makes the bore affordable after the echo.
3. In Rift, each single bore has zero standalone gross value. Buy A. If it is blocked stay, otherwise buy B and send only if open. Compare with buying both results up front.

Switching missions or selecting Reset & redraw restores default prices and samples again. Challenge the model lets you preview and play with custom financial terms on the same world tables. Preview leaves the current game alone. Playing those terms starts a new draw. The alternate world is a compatible illustration selected by order, with no random draw. The price slider previews a fresh solution and leaves the completed grade unchanged. **Try this price** starts a labelled practice round using the original draw, even if you are viewing its opposite. A practice round scores the new choices under the new price, ignoring knowledge from previous rounds. It does not measure blind performance.

## Reproduce

Use Node.js 20+ from this directory. No dependencies or installation. Tests run with one command.

    node test.js

Rebuild with `node build.js`. The build embeds engine.js, lab.js, report-ui.js and interface.js verbatim in index.in. The packaged HTML is checked for parity. Keep LF line endings.

The Node suite includes deterministic markup tests with a small DOM adapter. An additional browser check uses Python Playwright and Chromium. If installed, run `python3 browser_test.py` from this directory. Set CHROME to an existing Chromium executable if needed. It fixes the draws and checks 20 survey paths in each of four language/width combinations (English at 1280 and 320 px, Chinese at 390 and 320 px), the matching worlds, the price control, custom settings, replay, keyboard predictions, skipping, tiny amounts, reversed accuracy and text download. No Python or browser automation dependency is needed for the app or the Node suite.

## Decision rule

The objective is maximum expected net GBP under a hard survey budget. Only probe success earns the prize. Failure incurs the stated loss. Holding pays zero before survey costs. Fees already paid reduce cash but cannot be recovered and thus do not change the ranking of terminal actions.

Each possible world fixes both the route state and all readings. An observation partitions the current worlds by its signal. This representation permits correlated readings. New signals never arrive unless bought. Surveys may be purchased once. All actions and prices are known. There is no time discount, risk aversion, or update to the physical world.

For a subset with mass M and successful weight S, the score for sending is S × win − (M−S) × loss. Holding scores zero. A test costs M × fee in score units, then adds the best scores from its disjoint children. Divide by M only to display expected pounds. Each child has one fewer test available. The maximum follows by backward induction. Ties prefer stopping, then holding over sending at equality, then the earlier survey. The grade accepts any tied optimum. It evaluates only reached decisions, assuming optimal continuation when comparing actions. Conditional shortfalls on a realised path should not be summed as ex ante regret.

The signal-only gross value forbids later purchases and excludes its fee. The value of perfect information is the difference between choosing correctly in every world and acting now. It bounds the gross expected benefit of any information strategy. The first action need not be the individually most informative test.

Each node's choices array has exactly one entry per survey in the original order. A null slot indicates a previously purchased or unaffordable survey. Check for null before accessing score. A score of 98 across two equally weighted worlds represents £49.

## Exact checks

- For the report example at q = 0, taking action after two positives earns 0.32 × £1,000 − 0.02 × £4,000 = £240 in expectation before fees. A single positive gives exactly break-even success probability. With shared probability q the gross gain drops to £240 × (1 − q). Start with A, then buy B only if A is positive. Fees average £20 + 0.5 × £60 = £50. The full optimum is max(0, 190 − 240q) in GBP. The suite checks this independently at each integer percentage. Another 250 random report models are compared with policy enumeration.

- At q = 0.8, the joint probability of success and two positives is 0.5 × (0.8 × 0.8 + 0.2 × 0.8²) = 0.384. For failure and two positives it is 0.5 × (0.8 × 0.2 + 0.2 × 0.2²) = 0.084. Hence P(success | ++) = 0.384 / 0.468 = 32/39. The plan earns 0.384 × £1,000 − 0.084 × £4,000 = £48 before £50 of expected fees. Walking away at the start earns £0. Once the reports have been purchased their fees are sunk.
- Ice has weighted (open/echo open, open/echo blocked, blocked/echo open, blocked/echo blocked) outcomes of 56,14,6,24. The best immediate value is £10,000. Free certainty earns £28,000. A £4,000 echo yields £14,800 net. At a full survey price p, compare 28,000 − p, 14,800 and, when affordable, 20,400 − 0.38p. The last option verifies only negative echoes. At £13,200 this earns £15,384.
- Rift has four equally likely pairs of gate states. Both must be open. The break-even chance is 60%. Buying either bore alone never raises the odds above 50%. The best staged policy yields 25,000 − 4,000 − 0.5 × 8,000 = £17,000. At £8,000 a complete survey ties this policy.
- test.js independently enumerates complete policies and plays them against 1,600 seeded models (1,000 two-test binary, 300 three-test binary and 300 two-test ternary). It also checks 362 slider prices against direct formulas, budget boundaries, exact ties, order invariance, perfect-information bounds, invalid inputs and a six-test 64-world case. The oracle only covers the small families above. The 64-world cases have separate analytical checks with free and paid tests.
- solve(model) accepts 1–64 positive integer-weight worlds (total weight ≤100,000,000), Boolean safe, and one nonempty string (≤32 UTF-16 units) per test in signals. Up to six nonnegative integer costs. Each cost, budget, win and loss is at most £10,000,000. Invalid structures raise errors. The report model uses weight 100⁴. At the allowed maximum mass a route pays at worst £20,000,000 including all fees. Absolute weighted sums are bounded by 2 × 10¹⁵, below the JavaScript safe integer limit. Display probabilities are rounded. The state space can grow exponentially with test count. This is a finite teaching model and does not infer real-world priors or validate geology.

## AI use

The participant defined the central question about when to stop collecting evidence and proposed combining decision quality, counterfactual worlds and limited budgets. OpenAI Codex designed the fictional scenarios and wrote the solver, interface, illustrations, build, tests and documentation. Codex ran automated checks. The participant requested independent critiques from other AI tools. They flagged gate symbols, sparse choices and limited transfer beyond two scenarios. Codex implemented and tested the revisions, including the two-report calculator. A further AI review suggested asking for a prediction before showing the solution, explaining reverse signals and preserving sub-penny differences. Codex implemented these changes and corrected the review’s numerical explanation by checking the joint probabilities. The mathematical methods (value of information, conditioning and backward induction) are established. This project makes no claim of a new algorithm or measured AI performance. No external project code is included.
