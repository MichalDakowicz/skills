---
name: what
description: Explain what a project term, feature, action, state, or quality means using the project's glossary and relevant code. Use when the user asks what something is or how a named product concept works.
---

# What

Explain the requested concept in the project's shared language, grounded in the actual implementation.

1. Find the glossary through project agent instructions or root `GLOSSARY.md`, and read the relevant entries, including relationships and aliases. If no glossary exists, say so briefly and continue with the available project context.
2. Trace the relevant code and, when useful, tests and product docs. Follow the behavior far enough to answer the question; distinguish implemented behavior from intended or documented behavior. Cite useful file paths and lines when available.
3. Answer in plain language using preferred glossary terms. Explain the concept first, then its relevant behavior, relationships and a concrete example when helpful. Match the user's requested depth.
4. If code and glossary disagree, identify the discrepancy and evidence; do not silently change either. If the meaning is still uncertain, say what is known and ask only if the distinction matters. Suggest a glossary clarification when useful, and update it only if the user establishes or accepts the wording or asks for the update.

Do not change application code just to answer the question.
