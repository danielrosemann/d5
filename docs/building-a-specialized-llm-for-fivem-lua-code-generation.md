# Building a Specialized LLM for FiveM Lua Code Generation

Daniel · ~11 min read · Original release: Mar 31, 2025 · Rewritten: Nov 29, 2026

This article started as a Discord argument I cannot even find anymore. What I remember is the question we fought about: could you take a small language model, fine-tune it on FiveM Lua, and end up with something genuinely good — not a toy, an assistant that actually understands the ecosystem? I had opinions. So did everyone else. Nobody had evidence.

I still have not built the thing. Let me say that up front, because this article would be worthless if it pretended otherwise. What I did instead is research the argument properly: which open models are real candidates, what the training data would need to look like, whether fine-tuning is even the right move versus retrieval, and how the whole system would run locally. Everything below that I verified is stated plainly. Everything I have not tested is labeled as a plan, not a result. If you came here for benchmark scores from my own training runs, I do not have them, and I would rather tell you that than invent them.

## Why FiveM breaks general coding assistants

FiveM development has failure modes that generic coding assistants walk straight into. Modern models understand Lua well enough, but FiveM does not run generic Lua. It runs CfxLua, a modified Lua 5.4, inside a specific runtime with its own native functions, networking model, resource structure, and security rules. A general model will happily generate Lua that parses perfectly while calling natives wrong, wiring network events insecurely, or writing resource configs the server rejects.

The differences that matter are concrete. There is a large native function surface that must be called exactly right. Code runs either on the client or the server, and confusing the two breaks everything. Networked events need validation. Every resource needs a manifest. Entities, players, and game hashes all have their own handling. None of this is guessable from Lua knowledge alone.

Two examples show the gap. FiveM supports compile-time hash literals, so backtick expressions like the model name in a vehicle spawn snippet are CfxLua syntax, not strings — a model that has only seen generic Lua will misread them. And event security is a place where confident nonsense gets dangerous: the assistant must understand the difference between local event handlers and network events, and it must never trust values arriving from clients. The official CfxLua documentation is the ground truth here, and any serious attempt at this project starts by reading it rather than by downloading weights.

## Picking a base model

The base model decision shapes everything downstream, and the landscape has moved fast enough that older starting points like CodeLlama are no longer the obvious choice. I checked that the three candidates below actually exist with roughly the stated specs as of late November 2026, because an article like this one silently rots the moment a model name goes stale.

The heavyweight option is Qwen3.8-27B, a dense 27-billion-parameter model with a very long context window and an Apache 2.0 license, which matters if you want downloadable weights without legal fog. In quantized form it needs on the order of 18 GB, so it fits serious local hardware but not casual hardware. It is the pick if you want the strongest general reasoning underneath your FiveM specialization.

The interesting middle option is Qwen3-Coder-Next, built specifically for coding agents and local development. It is a mixture-of-experts design with 80 billion total parameters but only about 3 billion active per token, a huge native context window, tool-use support, and the same permissive license. The active-parameter count sounds small, and this is where people fool themselves: the full 80 billion weights still have to live in memory, so the quantized Ollama build still wants around 52 GB. Small active size means fast inference, not a small download.

For a first experiment, though, the honest starting point is Qwen3-8B: dense, 8 billion parameters, Apache 2.0, small enough to fine-tune without a GPU cluster. Remember the original Discord question — it was about a small model being genuinely good, not about throwing the biggest weights at the problem. If the small-model thesis fails, it should fail on an 8B run you can afford, not on infrastructure you had to rent. Start where the question lives.

## The dataset matters more than its size

If this project fails, my bet is that it fails here and not on model choice. A mountain of poorly maintained scripts teaches a model to write poorly maintained scripts with great confidence. The goal is a curated collection of reliable, well-documented FiveM work, not a scrape of everything ever uploaded.

Good raw material comes from a few places. The official FiveM native reference and scripting docs are the bedrock — correct by definition, or at least correct by authority. Your own resources come next, because they carry your architecture and conventions, which is exactly what you want the assistant to reproduce. Public GitHub repositories can fill gaps, but only where the license actually permits it; "it's on GitHub" is not a license. Community tutorials and discussions add context, but treat them as rumors until reviewed, because confidently wrong FiveM advice is one of the most abundant resources on the internet.

Gathering files is not enough. Organize them around the jobs a developer actually does: client-side player handling, vehicles, and interactions in one area; server callbacks, events, permissions, and database work in another; shared configuration and utilities separate from both; manifests, event validation, and documentation each with a home of their own. A task-shaped dataset shows you what is missing — no permission examples anywhere means the model will invent permission patterns — while a pile of random files hides every gap.

Before anything trains, the material needs to earn its place. Duplicates and near-duplicates go, because repeated examples teach the model that repetition equals correctness. Licenses get checked file by file. Everything must parse as valid Lua and CfxLua. Incomplete or misleading examples get cut, secrets and credentials get scrubbed, documentation stays attached to the code it explains, and every file keeps a record of where it came from and under what terms. Automated checks can do the mechanical half of this — similarity hashing for duplicates, parsers for syntax — but no heuristic knows good code from bad. A tiny utility can be perfect and a huge resource can be rotten. Review and automation have to work together.

For supervised fine-tuning, the curated material then becomes instruction-and-response pairs with a clear link between the task asked and the code expected. A typical example would ask for a server-side purchase event with validation, and answer with an allowlist check, type checks, and an early return on anything unexpected — deliberately simplified, with a note that real money and inventory validation still belongs on the server. The format matters less than the property it guarantees: every training example demonstrates the behavior you want, including the security reflexes, rather than merely containing Lua-shaped text.

## Retrieval first, fine-tuning second

Here is the question I wish we had argued about on Discord instead: is fine-tuning even the right tool? FiveM knowledge rots. Natives change, frameworks evolve, dependency conventions drift. Baking all of that into model weights means every documentation update becomes a retraining discussion. That maintenance burden is the strongest argument for thinking twice.

Retrieval-augmented generation sidesteps it. Instead of teaching the model the docs, you hand it the relevant pages at request time: the developer asks for a vehicle spawning resource, the system searches the documentation and example collection, and the model writes code with the fresh material sitting in its context window. Docs can update without retraining, answers can cite their sources, and framework-specific knowledge stays separable from general programming skill. The retrieval has to be good, or the model confidently builds on the wrong page — but that failure is debuggable in a way that weight-rot is not.

Fine-tuning earns its place where behavior needs to change rather than knowledge needs adding. Consistent resource layouts, house coding conventions, config formats, error handling habits, explanation style, clean client-server separation — these are patterns, and patterns are what weight updates teach well. The clean split is that retrieval provides knowledge while fine-tuning teaches behavior.

So the economical order, and the one I would defend now, is retrieval first with honest evaluation, and fine-tuning only when the measurements show a gap that knowledge alone cannot close. Anyone who starts with fine-tuning is paying the highest cost before knowing whether the cheaper approach sufficed.

## Fine-tuning without a data center

If the base model already writes decent Lua, retraining the whole thing is overkill. The practical approach is parameter-efficient fine-tuning, and the standard method is QLoRA: quantize the base model to 4 bits, freeze its weights entirely, and train only a small set of low-rank adapter weights on top. Instead of updating billions of parameters, you train a fraction of that, which collapses the memory requirements into reachable territory. The usual toolkit is the Hugging Face stack — Transformers for the model, PEFT for the adapters, TRL for the training loop, BitsAndBytes for quantization — with Unsloth as a popular faster alternative.

Hardware planning deserves blunt honesty rather than false precision. Small experiments with short sequences can start in the 8 to 12 GB VRAM range. The 16 to 24 GB range makes QLoRA on smaller models genuinely workable. Life gets comfortable between 24 and 48 GB, 80 GB opens the door to larger models and longer contexts, and anything beyond that is multi-GPU territory. These are planning brackets, not promises — sequence length, batch size, and quantization choices move the real numbers around. This is another reason the first attempt should be Qwen3-8B rather than the big mixture-of-experts model. And remember the MoE trap: 3 billion active parameters does not mean 3 billion parameters in memory. The whole model loads regardless.

What follows is a training template, not a report. I have not run it, benchmarked it, or tuned it — it assumes a working CUDA setup, compatible library versions, and the dataset format described earlier. I include it because a concrete starting point beats abstract advice, but treat every number in it as a first guess to be tested.

    pip install -U torch transformers datasets trl peft bitsandbytes accelerate

    import torch
    from transformers import (
        AutoModelForCausalLM,
        AutoTokenizer,
        BitsAndBytesConfig
    )
    from peft import LoraConfig, prepare_model_for_kbit_training
    from datasets import load_dataset
    from trl import SFTConfig, SFTTrainer

    model_id = "Qwen/Qwen3-8B"
    compute_dtype = (
        torch.bfloat16
        if torch.cuda.is_bf16_supported()
        else torch.float16
    )
    bnb_config = BitsAndBytesConfig(
        load_in_4bit=True,
        bnb_4bit_quant_type="nf4",
        bnb_4bit_compute_dtype=compute_dtype,
        bnb_4bit_use_double_quant=True
    )
    tokenizer = AutoTokenizer.from_pretrained(model_id)
    model = AutoModelForCausalLM.from_pretrained(
        model_id,
        quantization_config=bnb_config,
        device_map="auto"
    )
    model.config.use_cache = False
    model = prepare_model_for_kbit_training(model)

    lora_config = LoraConfig(
        r=16,
        lora_alpha=32,
        lora_dropout=0.05,
        bias="none",
        task_type="CAUSAL_LM",
        target_modules="all-linear"
    )

    dataset = load_dataset(
        "json",
        data_files={
            "train": "train.jsonl",
            "validation": "validation.jsonl"
        }
    )

    training_args = SFTConfig(
        output_dir="./fivem-lua-model",
        per_device_train_batch_size=1,
        gradient_accumulation_steps=8,
        learning_rate=2e-4,
        num_train_epochs=2,
        max_length=4096,
        packing=True,
        gradient_checkpointing=True,
        logging_steps=10,
        eval_strategy="steps",
        eval_steps=100,
        save_strategy="steps",
        save_steps=100,
        bf16=torch.cuda.is_bf16_supported(),
        fp16=not torch.cuda.is_bf16_supported(),
        report_to="none"
    )
    trainer = SFTTrainer(
        model=model,
        args=training_args,
        train_dataset=dataset["train"],
        eval_dataset=dataset["validation"],
        processing_class=tokenizer,
        peft_config=lora_config
    )
    trainer.train()
    trainer.save_model("./fivem-lua-adapter")
    tokenizer.save_pretrained("./fivem-lua-adapter")

The hyperparameters worth experimenting with first are the LoRA rank and alpha, the dropout, the learning rate, the effective batch size through gradient accumulation, the sequence length, and the epoch count. Reasonable starting values are a rank of 16 with an alpha of 32, small dropout, a learning rate around 2e-4, two epochs, and 4096-token sequences — but these are starting values, not answers. Watch training loss against validation loss; when validation decays while training keeps improving, the model is memorizing rather than learning, and no bigger rank will save it. There is no universal configuration here, only the loop of trying, measuring, and adjusting.

## Proving it actually got better

Falling training loss proves the model memorized the training set. It says nothing about whether the assistant writes better FiveM code. That claim needs task-based evaluation on a held-out test set the model never trained on — covering valid CfxLua syntax, correct native usage, working manifests, client-server networking, event input validation, framework integration, and debugging existing resources.

Each answer then gets judged on several axes at once. Does the code parse. Does it behave correctly on a test server. Are the natives and functions real and correctly used. Is every server-side operation validated against untrustworthy clients. And would a human willingly maintain the generated resource. Security checks go against the official server security documentation, not against vibes. And one rule I will hold even against myself: no published scores without actual reproducible tests behind them. The Discord argument that started all of this was people asserting without evidence. This article does not get to do the same.

## Running it at home with Ollama

Training is only half the project. The result has to run somewhere you control, which is where Ollama comes in. The path from a trained adapter to a local assistant runs through a few mechanical steps: merge the LoRA adapter back into the base model, convert the merged model to GGUF format with llama.cpp, quantize it down to a size your hardware tolerates, and import the result into Ollama. The exact commands depend on your llama.cpp version and the model architecture, but the shape is always convert, then quantize, then import:

    python convert_hf_to_gguf.py ./fivem-lua-merged --outfile ./fivem-lua-f16.gguf --outtype f16
    ./llama-quantize ./fivem-lua-f16.gguf ./fivem-lua-Q4_K_M.gguf Q4_K_M

Then a Modelfile defines how the assistant behaves — low temperature for deterministic code, plus a system prompt that pins down the job: follow official FiveM docs, write maintainable and secure code, always separate client from server execution, never trust client data without server-side validation, and admit uncertainty about unknown natives instead of inventing them. That last instruction matters more than it looks. A coding assistant that hallucinates natives with confidence is worse than one that says it does not know. Create it, run it, and the assistant lives on your own machine:

    ollama create fivem-lua -f Modelfile
    ollama run fivem-lua

## Plugging it into the editor

A model in a terminal is a demo. A model in the editor is a tool. Ollama exposes a local API on your machine that editors and extensions can talk to — send a chat request with the model name and messages, get back the assistant's reply, optionally streamed. Compatible integrations include VS Code setups, Continue, OpenCode, custom editor extensions, and internal dashboards, all hitting the same endpoint.

The genuine advantage of the local setup is that your source code never leaves your infrastructure. No snippets shipped to external providers, no private resources in someone else's logs. The corresponding duty is network hygiene: if you ever expose the endpoint beyond localhost, put it behind authenticated access on a private network. An open inference service on the public internet is a gift to strangers.

## The whole system, put together

If I were building this for real use rather than a weekend experiment, I would split it into parts with clean responsibilities. The developer talks to an IDE or dashboard, which talks to an assistant API. That API fans out to two backends: a retrieval service searching FiveM documentation and curated examples, and the Ollama server running the specialized model. Their combined output flows through a validation layer that checks syntax, flags known security problems, and enforces project conventions before anything reaches human review.

The separation pays off in maintenance. Documentation updates flow through retrieval without retraining. The base model can be swapped when something better appears without rebuilding the application. Validation rules tighten over time as new failure modes show up. Each component can improve on its own schedule, which is exactly what a single fine-tuned blob of weights cannot do.

## What I would actually do first

So here is the honest ending. Building a specialized FiveM assistant does not require training a foundation model, and the open models available now are strong enough that the general coding ability is already there. The real work is FiveM-specific: the curated knowledge, the retrieval over it, and the evaluation proving any of it helps.

My order of operations would be a capable base model first, a curated knowledge base second, retrieval on top of that third, and measurement before anything else. Fine-tuning enters only when there is measured evidence that conventions, consistency, or specialized patterns need what retrieval cannot give. RAG plus QLoRA plus Ollama is a flexible foundation, but the foundation is not the point.

The point — and the actual answer to that forgotten Discord argument — is that parameter counts and dataset sizes are inputs, not results. The only thing that settles the debate is a system that consistently produces FiveM resources that are correct, secure, and maintainable. Until someone measures that, including me, the argument stays open. Consider this article my side of it, written down properly this time.

## References and further reading

The FiveM documentation at Cfx.re is the ground truth for natives and scripting. Model weights and cards live on Hugging Face for Qwen3.8-27B, Qwen3-Coder-Next, and Qwen3-8B. The training stack is documented under Hugging Face PEFT and TRL, inference and conversion under the Ollama documentation and llama.cpp. Model details reflect what I could verify on November 29, 2026 — confirm capabilities, compatibility, and hardware needs yourself before spending money on any of it.
