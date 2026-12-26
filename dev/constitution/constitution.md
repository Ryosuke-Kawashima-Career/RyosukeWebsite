# Engineering principles

1. **Never store or render pasted HTML.** Extract the one value needed, validate it, and rebuild the output from the validated parts. This applies to LinkedIn embeds and to future blog and recommendation content.
2. **Validate on the server.** Rules about what is accepted live in one place, with tests. Browser checks are only a convenience.
3. **Keep secrets out of Git.** Passwords, hashes and keys come from environment variables. `.env.example` holds placeholders only.
4. **Separate content, logic, components and routes.** Changing a bio or adding a post must not require touching a component.
5. **Ship small slices.** One branch per task, then a PR, green CI and a merge. `main` is what is live.
6. **Every behavior change needs a way to verify it.** Type checks and lint do not catch wrong output. Never weaken a check to pass CI.
7. **Accessible and mobile first.** Semantic HTML, titled iframes, and a layout that works at phone width.
8. **Record material trade-offs in an ADR.** This is also a learning project, so write down the reason.
