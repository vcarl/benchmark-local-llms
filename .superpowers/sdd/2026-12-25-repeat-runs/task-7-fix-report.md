# Task 7 fix report

1. costMachine(runs, headline): ranks by headline suites, then all suites, then runs, then newest. v4-rows passes the non-side suite ids. Test "counts headline suites before side suites" RED (received "server") then GREEN. SCORING.md and spec Amendment bullet updated.
2. ModelList efficiency tooltip text replaced.
3. hardwareLabel adds the first differing field (GPU cores, CPU cores, OS) only among colliding labels; render.ts counts machines by id. Tests: webapp/src/lib/rows.test.ts, render.test.ts. RED: 3 failures before, GREEN after.
4. index.html description no longer says "one workstation". render.ts "one workstation" fallback is computed from the data (single machine) and is left.
5. attemptsOf appends " · contributor" when the cell's runs have several. Test RED then GREEN.

Checks: npm test 1952 passed; typecheck, lint clean; webapp build ok (snapshots linked then removed).
Concerns: current draft rows not regenerated (no store access); they change only if a machine's side-suite coverage previously decided the machine.
