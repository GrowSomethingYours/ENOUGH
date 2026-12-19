# ENOUGH. | What would you pay for certainty?

Code Olympics Winter 2026 · Precision · An offline decision experiment

Open **ENOUGH.html** in a browser, without a server. Choose English or Chinese at the top.
Both missions are fictional. No accounts, network requests, real money or field data.

## A one-minute review

1. In Ice, send immediately. Switch worlds after committing. The same observations allow two outcomes. The decision grade stays fixed even when the realised return changes sign.
2. Replay and buy the echo. Follow the echo. Open God mode for the calculations. Move the full survey price to £13,200. The best plan buys certainty only on a negative echo. Select **Try this price** and buy the echo again. The hidden route and readings stay fixed. The new price makes the bore affordable after the echo.
3. In Rift, each single bore has zero standalone gross value. Buy A. If it is blocked stay, otherwise buy B and send only if open. Compare with buying both results up front.

Switching missions or selecting New draw restores default prices and samples again. The alternate world is a compatible illustration selected by order, with no random draw. The price slider previews a fresh solution and leaves the completed grade unchanged. **Try this price** starts a labelled practice round using the original draw, even if you are viewing its opposite. A practice round scores the new choices under the new price, ignoring knowledge from previous rounds. It does not measure blind performance.

## Reproduce

Use Node.js 20+ from this directory. No dependencies or installation. Tests run with one command.

    node test.js

Rebuild with `node build.js`. The build embeds engine.js and interface.js verbatim in index.in. The packaged HTML is checked for parity. Keep LF line endings.

The Node suite includes deterministic markup tests with a small DOM adapter. An additional browser check uses Python Playwright and Chromium. If installed, run `python3 browser_test.py` from this directory. Set CHROME to an existing Chromium executable if needed. It fixes the draws and checks 20 survey paths at each of three viewport sizes (English and Chinese), the matching worlds, the price control and the replay. No Python or browser automation dependency is needed for the app or the Node suite.

## Decision rule

The objective is maximum expected net GBP under a hard survey budget. Only probe success earns the prize. Failure incurs the stated loss. Holding pays zero before survey costs. Fees already paid reduce cash but cannot be recovered and thus do not change the ranking of terminal actions.

Each possible world fixes both the route state and all readings. An observation partitions the current worlds by its signal. This representation permits correlated readings. New signals never arrive unless bought. Surveys may be purchased once. All actions and prices are known. There is no time discount, risk aversion, or update to the physical world.

For a subset with mass M and successful weight S, the score for sending is S × win − (M−S) × loss. Holding scores zero. A test costs M × fee in score units, then adds the best scores from its disjoint children. Divide by M only to display expected pounds. Each child has one fewer test available. The maximum follows by backward induction. Ties prefer stopping, then holding over sending at equality, then the earlier survey. The grade accepts any tied optimum. It evaluates only reached decisions, assuming optimal continuation when comparing actions. Conditional shortfalls on a realised path should not be summed as ex ante regret.

The signal-only gross value forbids later purchases and excludes its fee. The value of perfect information is the difference between choosing correctly in every world and acting now. It bounds the gross expected benefit of any information strategy. The first action need not be the individually most informative test.

## Exact checks

- Ice has weighted (open/echo open, open/echo blocked, blocked/echo open, blocked/echo blocked) outcomes of 56,14,6,24. The best immediate value is £10,000. Free certainty earns £28,000. A £4,000 echo yields £14,800 net. At a full survey price p, compare 28,000 − p, 14,800 and, when affordable, 20,400 − 0.38p. The last option verifies only negative echoes. At £13,200 this earns £15,384.
- Rift has four equally likely pairs of gate states. Both must be open. The break-even chance is 60%. Buying either bore alone never raises the odds above 50%. The best staged policy yields 25,000 − 4,000 − 0.5 × 8,000 = £17,000. At £8,000 a complete survey ties this policy.
- test.js independently enumerates complete policies and plays them against 1,600 seeded models (1,000 two-test binary, 300 three-test binary and 300 two-test ternary). It also checks 362 slider prices against direct formulas, budget boundaries, exact ties, order invariance, perfect-information bounds, invalid inputs and a six-test 64-world case. The oracle only covers the small families above. The 64-world cases have separate analytical checks with free and paid tests.
- solve(model) accepts 1–64 positive integer-weight worlds (weights ≤10,000), Boolean safe, and one nonempty string (≤32 UTF-16 units) per test in signals. Up to six nonnegative integer costs. Each cost, budget, win and loss is at most £10,000,000. Invalid structures raise errors. The maximum mass is 640,000. No weighted score approaches the JavaScript safe integer limit. Display probabilities are rounded. The state space can grow exponentially with test count. This is a finite teaching model and does not infer real-world priors or validate geology.

## AI use

The participant defined the central question about when to stop collecting evidence and proposed combining decision quality, counterfactual worlds and limited budgets. OpenAI Codex designed the fictional scenarios and wrote the solver, interface, illustrations, build, tests and documentation. Codex ran automated checks. An independent AI review provided by the participant identified the reversed gate symbols and suggested broader tests. Codex verified the issue, implemented the fixes, added practice replay and expanded tests. No external project code is included.
