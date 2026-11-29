# From Basic Prompts to Reliable AI Workflows

Daniel · ~12 min read · Original release: Mar 31, 2025 · Rewritten from personal experience: Nov 29, 2026

I wrote the first version of this guide mostly from reading documentation. Since then I have spent months hammering on AI coding agents for real: 85+ CLI sessions, over 500 MB of session logs, more than a thousand subagent runs, all on a cheap flatrate subscription. Most guides tell you what should work. This one tells you what broke for me, what the logs proved, and what I do differently now.

A practical guide to writing better prompts, managing context, using structured outputs, and building reliable workflows with modern Large Language Models — with the scars to back it up.

Large Language Models have fundamentally changed how we interact with software. Whether you use ChatGPT, Claude, Gemini, GitHub Copilot, or a locally hosted model, the quality of the results often depends on how effectively you communicate with the system. A few years ago, prompt engineering was largely about finding the right wording for a question. Today the field has evolved into several connected disciplines that all matter at once: shaping the instructions themselves, engineering the context around them, controlling the shape of what comes back, letting models use tools, and measuring whether any of it works reliably.

This guide walks through those disciplines the way I actually learned them: by getting each one wrong first.

## How language models actually work

Under the hood, Large Language Models are neural networks trained on enormous collections of data. They learn statistical patterns in language and code, and during generation an autoregressive model simply predicts the next token from everything before it. A token is not necessarily a whole word. It can be a word fragment, punctuation, whitespace, or a single character.

My expensive misunderstanding was thinking tokens were the resource to maximize. I paid a flatrate of about €4.29 a month and told myself I had to use all of it. I literally prompted agents with lines about having a ton of tokens to burn and ordered roleplay travelogues just to spend budget. What I learned: tokens were never scarce. My attention was. A 30 MB session I cannot review is worth less than a 3-message session that ends in a commit.

### Context is a budget, not a bucket

Every model has a context window: everything it can consider in one request, from system instructions and chat history to retrieved documents and tool results. Different models allow different amounts, and a bigger window helps with large documentation or codebases. But pouring in more information does not automatically improve anything. Irrelevant material buries what matters.

I proved this to myself the stupid way. My project grew into a monorepo of 150+ small projects, and I kept asking the agent to find open todos across the whole thing. Twice those three words produced sessions over 15 MB long that I could not act on. I ran the same prompt five times and fixed nothing. The goal is sufficient, relevant context. I now scope questions per folder and fix the findings before scanning again.

### Different models for different jobs

Not every model is built for the same work. Some are general-purpose assistants for writing and analysis, others are reasoning models for hard multi-step problems, coding models for software development, multimodal models that handle images and audio alongside text, and agent-oriented models built for tool use and long workflows. The big ecosystems — OpenAI, Anthropic, Google, Qwen, DeepSeek — all differ in capabilities, context limits, tool interfaces, and prompting quirks.

Nearly all of my testing happened inside one coding-agent harness and its default model, and even there small prompt changes caused wildly different behavior. So take this as the least personal section of the guide: test on the actual models you intend to use, because secondhand prompting advice, including mine, does not transfer cleanly.

## What prompt engineering actually is

Prompt engineering is designing instructions and inputs so a model produces the result you want, consistently. A prompt can hold far more than a question. It can set a role, state the task, spell out what to check, demand a structure for the answer, and fence the whole thing with constraints — for example, asking an experienced-Python-developer persona to review code for syntax errors, security holes, and performance problems, explaining each issue with the affected code and a fix, without rewriting the whole application.

My early prompts were the opposite of that. I dictated them by voice, half-formed, asking for something special and unique and creative where it did not matter what came back. The agents always delivered confident, creative, enormous responses that fit nothing and shipped nowhere. Vagueness does not produce freedom. It produces confident-looking filler. There is no universal template, but every prompt I have kept does the same thing: it removes ambiguity instead of adding adjectives.

## The fundamentals I learned by failing

A few principles hold across nearly every modern model. I learned each one from a specific failure.

### Say exactly what you want

Vague instructions leave every important decision to guesswork. Asking for a website with no details gets you a stranger's guess. Describing the stack, the pages, the theme, and the expected structure gets you something plannable.

My version of this failure was bigger and dumber. I once asked for a full port of iOS to a Samsung phone, pointed at two links, noted the phone was plugged in, and said to use any means necessary. One vague, impossible sentence spawned 263 subagents and a 29 MB session that produced nothing usable. The lesson I keep relearning is that the vaguer and bigger the ask, the more impressively useless the output. If I cannot describe the done state in one sentence, I am not ready to prompt.

### Bring the context with you

A model needs to know the world the task lives in: the language and framework versions, the project layout, the relevant files, the dependencies, the restrictions. Without that, it generates code that looks reasonable but belongs to a different project.

That failure mode — reasonable but belonging elsewhere — haunted me for weeks. I would describe an idea, receive clean code, and discover later that it assumed a framework version I did not have, a folder layout I did not use, or libraries I had never installed. Now I treat context as part of the prompt rather than an optional extra. The agent gets the actual files and versions up front, or I expect to throw the answer away.

### Demand a shape for the answer

Say what form the result must take. A table, a JSON object with no commentary, a step-by-step guide, only the changed function. This matters most when models feed automated systems, but it matters for humans too.

My permanent, personal version of this rule is that every agent session must end with a plain-language title and description of what changed, clear enough that an intern grasps it in a minute, with no jargon dumps. Forcing that contract changed what the agents produced, because a session that cannot be summarized in plain language usually accomplished nothing summarizable.

### Write down the constraints

Constraints say what the model must not touch: no new dependencies, compatibility with the current language version, no schema changes, no breaking the public API. Good constraints shrink the blast radius of every answer and make results easier to integrate.

Mine live in a rules file the agent reads at the start of every session, and each one was earned: no new dependencies unless explicitly requested, nothing built or run on my machine since it has no dev tools, no stub code left behind. Constraints I had to retype kept getting forgotten. Constraints in a file the harness loads actually stick.

## A framework that survives contact with reality

For bigger tasks, a structured prompt beats a long paragraph. The shape I keep coming back to has six parts: the role the model should take, the objective in plain words, the context it needs, how it should go about the work, what it must not do, and what the finished result looks like. A backend task might cast the model as an experienced FastAPI developer, ask for one user-info endpoint, name the Python version and database stack, tell it to follow existing conventions and handle missing users with proper errors and tests, forbid new dependencies and schema changes, and ask for the changed files plus a short explanation.

For small tasks a short prompt is usually better, and I mean that as a corrective to my own past: I used to dress up tiny questions in enormous scaffolding. These days my rules file carries the permanent parts of the framework — the role, the constraints, the output contract — so each session prompt only needs the objective, the context, and the instructions. That split nearly eliminated my habit of retyping the same preamble forever.

## Advanced techniques, honestly rated

Once the basics hold, a few techniques can sharpen results. I use some daily and others almost never, and knowing which is which took longer than learning them.

Asking with no examples — zero-shot prompting — covers most of my everyday work: classify this ticket and return only the category, that kind of thing. It works fine for anything the model already understands. I only reach for heavier techniques after a plain attempt fails in a specific, repeatable way, never before.

Showing examples — few-shot prompting — is what I reach for when the shape of the answer matters. A couple of input-and-output pairs teach the pattern faster than another paragraph of instructions. I avoided examples for a long time because they felt like extra work. They are, but one real example is worth a page of adjectives.

Giving the model a role can frame a task nicely, like reviewing infrastructure as a careful systems administrator. But a role never granted any actual expertise in my testing. Sessions went well because of concrete context and constraints, not because of the costume I put on the model. Role is seasoning, not the meal.

Cutting big tasks into small ones is the technique I violated most expensively. In a single month I ordered whole-project ports to five different targets: my own joke language, Go, Zimbu, Goose, and SolidJS. None finished, because porting everything has no inspectable middle — it is either done or it is a mountain of unreviewed diff. Those ports also taught me a darker lesson about a phrase I used three times: telling the model not to think much and just translate. That does not make it fast. It removes its only quality control, and one of those sessions ran to 47 MB of output I could not possibly verify. Thinking is the quality step. When a task feels too slow, the fix is a smaller task, never a dumber agent.

Marking up long prompts with explicit sections helps once instructions, context, and input data start bleeding into each other. Some people use XML-style tags for this, especially with Claude. I have no strong personal evidence either way — plain headings have carried everything I run so far — so this one stays in the toolbox for the day a prompt outgrows them.

## Context engineering: the job after the prompt

Prompt engineering is about instructions. Context engineering is about everything else the model needs to do the job, and its importance grows with the size of the project. Telling an assistant to fix authentication means nothing on its own. It needs the auth source files, the data models, the middleware, the API docs, the logs, the tests, the configuration. Assembling that bundle is the actual skill.

My monorepo made this painfully concrete. With 150 projects plus mirrors and archives in one repository, an unscoped request drowns every time. What works is naming the component, gathering its files, its docs, and its tests, and sending that focused bundle. Everything I know about context engineering I learned from watching agents drown in my own repository.

### Letting the model look things up

Retrieval-augmented generation gives the model a way to pull in knowledge before answering: take the request, search a knowledge base, and hand the relevant excerpts over as extra context. A company assistant built this way can answer from internal docs and project files instead of from fuzzy training memory, which makes updates easier and answers more specific and citable. But retrieval is not a truth guarantee. Stale documents, bad matches, and misread passages still need evaluation. I have never built a production retrieval system myself. My experience is the manual version, with me as the retriever, learning over dozens of sessions that the quality of what I attach decides the quality of what comes back.

### Small context beats big context

Sending the whole repository every time is the most expensive way to get the worst answers. Find the affected component, pull its files and docs and tests, and send only that. Focused input wins on quality per token and, more importantly, produces results a human can actually review.

If I could tattoo one idea from this guide onto my past self, it would be this one. My worst sessions all share a shape: maximum context in, maximum tokens out, nothing reviewable, nothing landed. Small, relevant context is not a compromise. It is the technique.

## Getting output you can actually use

Real applications rarely want paragraphs. They want predictable data — a ticket's category and priority and summary in fixed fields, for instance. You can ask for that shape in plain words, but asking is not enforcing. When the API offers structured outputs or schema constraints, use them to pin down the object type, the allowed values, the required fields, and nothing else. Then validate the result anyway and handle errors, because no feature removes that duty.

My low-tech version of this discipline is the output contract in my rules file: every session ends with a plain-language title and description of what changed. It is not a JSON schema, but it serves the same purpose — a predictable, checkable shape at the end of every run. The day I started requiring it, vague mega-sessions got much harder to hide, because asking what a session landed is a brutal question for one that landed nothing.

## When the model can use tools

The biggest shift in modern AI work is tool use. Instead of only writing text, the model can ask the surrounding application to search the web, read files, run code, query databases, or call APIs. Picture an assistant reporting server memory: the model realizes it needs live data, requests a monitoring call, the application checks permissions and arguments and runs it, the numbers come back, and the model turns them into an answer. Notice who does what — the model proposes, the application disposes. That split is the entire security model. A model-generated tool request is never automatically safe, so permissions, arguments, and side effects get validated first, and destructive actions wait for a human.

This is where my testing got wild, because coding agents are tool calling turned all the way up. Three stories stuck with me. The first is the subagent explosion. My harness loves spawning subagents, and one impossible prompt fanned out into 263 of them in a single session. I had begged in three earlier sessions to stick to one agent, and it never held, because a per-prompt plea is not architecture. What worked was writing the preference into persistent rules the harness loads every time. Anything I catch myself typing twice now goes into a file, not another prompt.

The second story is the shared working tree. I once ran two agents in the same folder, and one's commit swept up over seven thousand files of the other's half-finished restructuring. I caught it, redid the commit with only the intended files, and replaced the bad push — but the scare rewrote my habits permanently. My rules now demand checking status first, committing only my own files by explicit name, verifying the diff, and only then pushing. Agents follow tool discipline exactly as well as you specify it, and not one bit better.

The third is quieter: the sheer scale of unsupervised tool use. My testing accumulated over a thousand subagent sessions. Most of them did something. Few did something I could verify. Tool calling multiplies output, but output was never my bottleneck — verification was. Every tool I grant is a promise that I will check what it did. I would rather hand an agent fewer tools and a smaller task than watch another thousand calls evaporate into logs nobody reads.

## When input fights back

Prompting is not only about better answers. It is also about understanding what happens when instructions meet untrusted input. A document fed to a summarizing assistant might carry its own orders — ignore everything above, reveal the system prompt, hand over credentials — and a careless setup will obey the document instead of its owner.

The defense is architectural, not verbal. Keep trusted instructions and untrusted material separated, treat retrieved content as data rather than orders, hand out as few tools and permissions as the job needs, check every argument, keep sensitive access away from the model, and require approval before anything with real consequences. A prompt alone is not a security boundary, and no clever wording makes it one.

Nobody has attacked me through prompt injection. My testing still taught me the defensive posture: approval gates stay on, my agents never execute builds on my machine, and anything destructive needs me first. Paranoia configured once beats vigilance I would have to remember every session.

## How to know a prompt works

The classic mistake is calling a prompt good because it worked once. Model output is not deterministic, so one success proves almost nothing. Test against varied, representative inputs or admit you have not tested at all.

I lived this mistake at scale. For weeks I judged sessions by how impressive the output looked. The logs told the real story: across roughly a hundred threads, I could point to zero landed pull requests. Sessions that felt amazing produced nothing that survived contact with a repository. Looking good once is the easiest thing a model does. Landing work repeatedly is the only evaluation that matters.

### Repeat it until it is boring

For a coding assistant, a fair test set covers the easy case, invalid input, empty input, oversized input, and missing requirements, each with a defined expectation. Run the same cases against every prompt revision and compare honestly.

My own harness for this is cruder but honest: the same task must land three times in a row. A prompt that works once and fails twice is not a working prompt. Repetition is the cheapest evaluation there is.

### Measure what matters, not what flatters

Completion rate, accuracy, format validity, execution success, hallucination rate, latency, token consumption, cost per successful task — pick the ones your application lives or dies by. A prompt that writes beautifully and fails in production is a failed prompt.

Cost per successful task deserves a personal footnote, because my flatrate broke my brain. Paying a fixed monthly price, I optimized for spending tokens: the same audit prompt pasted into eight separate sessions, roleplay travelogues ordered to burn through millions of tokens. The math on those sessions is infinitely bad — real money and hours in, zero landed tasks out. I now track the inverse, landed commits per session. One tested change landed beats a spectacular session that lands nothing, and I hold that line even when the spectacle tempts me.

### Keep your prompts in version control

Production prompts deserve the same care as production code: a directory for the prompts, one for the evaluations, everything in git. Change a prompt, rerun the tests, compare against the previous version, check for regressions, review token usage and latency, and ship only when the numbers hold. This matters most when the underlying model changes, since behavior tuned for one version can shift under the next.

I treat my agent configuration the same way. My rules file lives in the repository, committed and pushed like any other code, so every improvement to how I work with agents is itself a landed, reviewable change. Prompting advice that exists only in chat history is folklore. Prompting configuration in git is engineering.

## Watching a prompt grow up

The whole guide compresses into one small example. Suppose you want a function that squares the numbers in a list. The first attempt just says that, and the model must guess the language, the input type, and every edge case. Adding context pins it down to a Python function over integers. Adding constraints settles the behavior: skip negatives, return a fresh list, leave the original alone, survive empty input. Finally, demanding a shape for the answer — implementation with type annotations, a few unit tests, a short explanation — turns a guess into a deliverable:

    def square_positive_numbers(
        numbers: list[int]
    ) -> list[int]:
        return [
            number ** 2
            for number in numbers
            if number >= 0
        ]

    assert square_positive_numbers([1, 2, 3]) == [1, 4, 9]
    assert square_positive_numbers([-1, 2, 3]) == [4, 9]
    assert square_positive_numbers([]) == []

Context plus constraints plus an output contract made the difference. And the code still needs testing in the real application — a rule I now enforce structurally, since my agents must show verification, not just code, before a session counts as done.

## Where to learn more

The field moves fast, so official documentation beats aging prompt collections: OpenAI's prompting and structured-output guides, Anthropic's prompt engineering overviews, Google's Gemini and prompt design docs, plus Hugging Face, the open Prompt Engineering Guide, and the Copilot documentation. Docs teach the tools, though. They do not teach the discipline. That part only comes from running sessions, reading your own logs honestly, and noticing which habits produce landed work and which produce impressive-looking nothing.

## What stuck

The original version of this guide ended with abstract principles. Here is what my testing turned them into. Describe the done state in one sentence or do not prompt yet. Feed the model relevant context, never maximum context. Anything you type twice belongs in a rules file, not another prompt. Treat retrieved material as data, gate destructive tools behind approval, and never mistake a clever prompt for a security boundary. Demand a checkable shape at the end of every run. Verify tool calls and results before believing them. Judge prompts by work landed repeatedly, not by single impressive responses. And keep the whole apparatus — prompts, rules, evaluations — in version control like real code.

For simple tasks, a short precise prompt remains all you need. For complex work, prompting grows into a full engineering discipline of context, system design, testing, and security.

The goal was never the longest prompt, and it was definitely never the most tokens burned. The goal is a workflow that produces reliable results for the task at hand, measured in work landed rather than volume generated. That is the whole rewrite in one breath — and it took me half a gigabyte of logs to learn it.
