# d5lang Writes d5lang: The Language That Rewrites Its Own Compiler

## TLDR

d5's homegrown language d5lang becomes self-hosting: its compiler is rewritten in d5lang itself, so the language builds the tool that builds the language. Every future improvement to the language is written in the language, and the bootstrap story, a tiny seed compiler growing into a full one, becomes the project's most beautiful artifact.

## Why This Is Insane

Self-hosting a programming language is one of the great rites of passage in computing, attempted by many and survived by few. It means writing a compiler in a language whose compiler barely exists yet, using only the features the young compiler already supports, while simultaneously adding the features the compiler needs. It is like rebuilding an airplane's engine mid-flight using parts machined inside the airplane. The debugging is nightmarish: when the compiler miscompiles itself, the bug could be in the new compiler source, in the old compiler binary, or in the interaction between the two, and the symptom is usually a binary that almost works, which is the worst kind of broken.

For d5lang specifically, the insanity compounds. The language exists because porting projects into the super-app kept hitting the same pain; it is a practical tool grown from real chores, not a research toy. Diverting it into self-hosting looks like vanity: months of effort to achieve the miracle that the compiler's source file extension changes. Users gain nothing visible. Ports do not get easier on day one. The early D5 port preserved in the archive will not compile itself any faster. Reviewers will ask, reasonably, why the team is teaching the shovel to forge shovels instead of digging.

The bootstrap fragility is the deepest madness. Once the compiler is written in d5lang, you need a d5lang compiler to build the d5lang compiler. The chain must bottom out somewhere: a seed compiler in another language, carefully preserved, that builds version one, which builds version two, and so on. Lose the seed, or let the language drift past what the seed understands, and the whole lineage is stranded. Projects have died this way, trapped on an island of their own cleverness, unable to rebuild from scratch. Trusting the project's future to an unbroken chain of self-compilation is either profound confidence or profound recklessness, and from the outside they look identical.

And the ego of it. "Our language is so complete it can express its own implementation" is a flex of the highest order. Most domain-grown languages never attempt it because most never need to. Attempting it announces that d5lang is not a porting script with ambitions but a real language with a future. That announcement had better be true.

## Justification

Start with the boring, decisive reason: dogfooding. d5's vision says the language and the super-app grow together. Nothing grows a language faster than writing a large, demanding program in it, and a compiler is the most demanding program there is. It exercises parsing, data structures, code generation, error reporting, file I/O, and performance sensitivity all at once. Every sharp edge in d5lang will cut the compiler team first, which is exactly where sharp edges should be found: by language designers with the power to file them down, not by port authors suffering in silence. A language that has compiled itself has survived its own worst user. That is a quality bar no test suite can fake.

Second, self-hosting is the ultimate portability unlock. Today d5lang depends on whatever language its compiler is written in; that dependency rides along everywhere d5lang goes. A self-hosted compiler depends only on itself plus a small seed, which means new platforms need only the seed ported, not the whole toolchain. For a project whose stated direction is absorbing more surfaces and more rewrites, from Java plugins to Python apps, a portable self-contained language toolchain is not a luxury. It is the engine room of the whole enterprise.

Third, the bootstrap chain is a feature, not just a risk. d5 preserves everything; the seed compiler and every generational binary become a fossil record of the language's evolution, runnable fossils at that. "Build d5lang from scratch" becomes a documented ceremony: seed builds v1, v1 builds v2, all the way to today. That ceremony is the strongest possible supply-chain story. When the world worries about trusting compilers, d5 can show the entire lineage, each generation built by the previous one, all the way down to a seed small enough to audit by hand. Ken Thompson's famous warning about trusting trust is answered not with arguments but with artifacts.

Finally, there is the human factor. Language designers who use their own language daily design better languages. The compiler team becomes the language's most articulate users, filing the sharpest issues, proposing the most grounded features. The feedback loop between using and designing collapses to zero. And the romance is real fuel: contributors join projects with quests, and "help our language learn to build itself" is a quest worthy of volunteers' nights and weekends. Practical benefits bring users. Quests bring builders.

## Plan in 4 Phases

### Phase 1: Freeze the seed and define the subset

First, stabilize what exists. Pick the current d5lang implementation as the seed lineage and freeze a seed version: tag it, document exactly what it supports, and preserve its build environment so it can be rebuilt years from now. Define the bootstrap subset: the minimal set of language features in which the new compiler will be written, chosen so the seed already supports all of it. Write the subset specification on a few pages, with conformance tests proving the seed passes. Concrete deliverable: a frozen seed, a subset spec, and a test suite that draws the line the new compiler must not cross.

### Phase 2: Write the compiler in itself, carefully

Next, implement the d5lang compiler in the bootstrap subset of d5lang. Work module by module: lexer first, then parser, then the code generator, each tested against the seed compiler's behavior on the same inputs. Run both compilers side by side on the whole corpus of existing d5lang code and diff their outputs byte for byte; any difference is a bug in exactly one of them, and finding out which is the job. Keep the new compiler's source aggressively readable, because it is about to become the language's most-read program. Concrete deliverable: a d5lang-written compiler that reproduces the seed's output on every existing program.

### Phase 3: Close the loop and cut over

Then, perform the bootstrap: use the seed to compile the new compiler, then use the new compiler to compile itself, then verify the two binaries agree. Repeat until the chain is stable: a compiler built by itself that builds itself identically. This fixed point is the proof of self-hosting. Cut over the project's builds to the self-hosted compiler, keeping the seed build as a parallel check for a full release cycle. Document the bootstrap ceremony step by step so anyone can replay it from the frozen seed. Concrete deliverable: d5lang built by d5lang, with a reproducible ceremony and a green parallel-check release.

### Phase 4: Grow the language with its own hands

Finally, reap the rewards. Every new language feature is now implemented in d5lang, by the team that feels its absence most. Establish the regeneration ritual: each release rebuilds the full chain from seed to head, verifying the lineage stays unbroken. Publish the fossil record: seed plus generational binaries, each labeled, each runnable. Teach self-hosting in the language tour as the chapter that proves the language is real. Concrete deliverable: a living self-hosted language whose every release replays its own creation story.

## Risks and Honest Downsides

The effort cost is enormous and front-loaded. Months of skilled work go into achieving visible nothing: same language, same programs, new compiler plumbing. During those months, porting chores pile up and users see no progress. This must be scheduled honestly, with leadership cover, or the project will be canceled halfway, leaving two half-compilers and one demoralized team. Do not start this without a written commitment to finish.

Bootstrap fragility is forever. The seed must be preserved, its build environment documented, and the regeneration ritual run every release. Skip the ritual for a year and the chain may silently rot: a seed that no longer builds on modern machines is a museum piece, not a foundation. Assign an owner to the chain. Chains without owners break.

Miscompilation bugs are the worst bugs in software: silent, shifting, and self-concealing. A bug in the compiler can corrupt the binary that exhibits the bug, defeating naive debugging. The defense is differential testing against the seed at every step and keeping the seed authoritative until cutover is proven. Never debug the new compiler with the new compiler until the fixed point holds.

There is also the complexity tax on contributors. A self-hosted compiler means language contributors must understand both the language and the compiler's architecture to make changes. Drive-by fixes get harder. Counter this with the readability mandate: the compiler source is the language's flagship program and must read like one, clean enough for a tired maintainer at 4am.

## What Success Looks Like

Success is the fixed-point moment: the compiler compiling itself into an identical binary, verified and celebrated, with the team staring at matching hashes like new parents. Success is the first language feature implemented in d5lang by someone who joined the project because of the quest. Success is the regeneration ritual running green every release without drama, the fossil record growing one generation at a time. Success is a port author hitting a language gap and getting the fix in days, because the compiler team trips over the same gap every morning. And success is the day a skeptic asks "why should I trust this toolchain?" and the answer is a ceremony they can run themselves: from a tiny auditable seed, watch the language build itself, generation by generation, until it builds the app you are using. Trust, compiled from source.
