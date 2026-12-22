# d5lang everywhere (B4, smallest step)

`app/src/d5lang.js` runs d5lang directly in the browser, no build step,
no dependencies. It implements the core of `app/d5lang/spec/d5lang_spec.md`:

- Program: `SHINE, LITTLE BOY, SHINE`, `BOY, DU HAST KI-VERBOT`,
  `DANIEL-DU-HAST-KI-VERBOT` hard stop
- Variables: `ONEDRIVE-ZWEI-EURO`, `ZEHN-TOTE-FOREN-EIN-NERD-FORUM`,
  `SHADOWUNITY-SEIT-2018-KEIN-RESET`, assignment, `WIR-MÜSSEN-SKALIEREN`,
  `WIR-MÜSSEN-DOWNSIZEN`
- Logic: `MACH-ES-FÜR-DIE-METRIKEN`, `BLAU-IST-KAPUTT-GRÜN-IST-SCHLIMMER`,
  `BLEIB-BIS-ZUM-SPRINT-ENDE` with a 1000-iteration guard
- IO: `TALK TO THE HAND`, `SCHICK-ES-AN-SLACK`
- Unknown lines are ignored, like the C compiler turns them into comments:
  d5lang always runs.

Usage:

```js
import { runD5Lang } from "./d5lang.js";
const { output, vars } = runD5Lang(source);
```

Next steps: wire a playground tool in the shell, then port small tools
to `.d5` sources that run through this interpreter.
