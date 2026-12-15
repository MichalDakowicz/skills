---
name: make-glossary
description: Create or extend a project glossary from an existing codebase and product documentation, working with the user to establish a shared vocabulary for agents and people. Use when asked to make, bootstrap, or build a glossary from a project.
---

# Make glossary

Create a useful shared product vocabulary grounded in the project, then make it discoverable to agents in future work.

## Survey and draft

- Read project instructions and find any existing glossary before choosing a location. Reuse its location and format; otherwise create `GLOSSARY.md` at the repository root. Never overwrite an existing glossary wholesale.
- Inspect the product's user-facing copy, documentation, domain models, workflows, and relevant code and tests. Select terms that help people distinguish product concepts, including useful nouns, verbs, states and adjectives. Do not catalogue every identifier or generic technical term.
- Write a short product context followed by entries grouped by domain where useful. Each entry has a preferred term and a concise definition in plain language; describe key relationships, rules or boundaries where supported. Add aliases or `Avoid:` terms only where evidence or the user supports them. Do not invent business rules or treat a code name as the preferred user term without evidence.
- Separate established meanings from plausible but unconfirmed interpretations. Mark uncertain entries as provisional with a brief reason, or present the open distinctions to the user; do not present guesses as agreed product language. Identify consequential contradictions between sources and ask focused questions while continuing independent work.

## Make it persistent

Add a short, clearly scoped instruction to the project's existing root `AGENTS.md` and `CLAUDE.md` as applicable, preserving all other content and respecting existing pointers between them. If neither exists, create a root `AGENTS.md`; if one points to the other, update the authoritative file instead of duplicating guidance. Point to the actual glossary path and tell agents to consult relevant entries when interpreting product language, use preferred terms in user communication, check code for actual behavior, and curate meanings with the user. Do not replace project instructions or assume every agent reads these files. If the project has another documented agent instruction mechanism, adapt to it when appropriate.

## Hand off

Summarize the glossary location, sources examined, provisional terms or conflicts, and any questions that need the user's judgment. Invite corrections as development continues. Keep the glossary editable and concise; it is a shared working vocabulary, not a claim that the code is complete.
