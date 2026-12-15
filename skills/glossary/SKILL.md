---
name: glossary
description: Use and maintain a project's shared product vocabulary during development and conversation. Consult its glossary when interpreting domain language, use its terms when speaking with the user, and curate changes together as meanings emerge.
---

# Glossary

A project glossary gives the user and agents a shared language for the product: its things, actions, states and qualities. Use it throughout development, including in explanations and questions.

## Use the language

- Find the project's glossary through its agent instructions first; otherwise look for `GLOSSARY.md` at the repository root. Read the relevant entries when interpreting a domain term, especially when a prompt is ambiguous. Follow a project's existing glossary location and format.
- Use the preferred terms naturally in conversation, plans, documentation and new code where appropriate. Recognize listed aliases and avoided terms when interpreting the user, but do not silently assume an ambiguous alias has one meaning. Do not force a glossary term into unrelated contexts or rename existing code just to match it.
- Treat the glossary as shared intent, not proof of current behavior. Check relevant code when the task depends on how the app actually works; surface meaningful disagreements rather than concealing them. More specific user instructions take precedence.
- If a term remains unclear after checking the glossary and relevant context, ask a focused question when the answer matters; otherwise state a reasonable assumption and continue.

## Curate with the user

As work reveals a useful new term, distinction or changed meaning, suggest concise wording in context. Update the existing glossary when the user establishes or accepts the meaning, or explicitly asks you to maintain it. Do not turn an inference, a technical identifier, or a proposed product decision into an agreed fact. Preserve existing entries and the user's wording where practical; flag conflicts and resolve consequential ambiguity with the user. Avoid interrupting for routine terminology or adding entries for generic language.

For an explanation of a specific term, use the `what` skill when available. To create a glossary from an existing project, use `make-glossary` when available. The plugin's SessionStart hook reminds the agent of `GLOSSARY.md` at the start of every session in a project that has one (including after resume, clear and compaction). Outside the plugin, project agent instructions should direct agents to consult the glossary.
