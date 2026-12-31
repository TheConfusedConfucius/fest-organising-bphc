# AI Disclosure

## Tool Used

Claude (Anthropic), via a chat conversation, was used as a development collaborator throughout this build.

## Chat Link
https://claude.ai/share/9cdf83e4-f60e-423c-9b9e-ef6d02debbe4


## Workflow

Claude was used primarily to explain concepts, propose and discuss architecture decisions, review code for bugs, and walk through terminal commands step by step. The division of work was deliberate, given the hackathon's rule that core logic must be the entrant's own work:

- **Architecture and design decisions** (role/class hierarchy, database schema, whether a given feature needed a new class versus a flag on an existing one, the theming system design, the booking/wallet concurrency approach) were made by me, with Claude explaining tradeoffs and flagging risks (e.g. the diamond-inheritance problem for POR, the fragility of Postgres table inheritance, the single-table-plus-JSONB hybrid for roles) when asked for input.
- **Code** was written by Claude as suggested snippets/diffs in response to specific requests, then typed, applied, and run by me in their own editor and terminal. All testing, debugging of runtime errors, and verification (via curl, the browser, and direct Postgres queries) was done by me.
- **Documentation** (this file, the README, the architecture and security notes) was drafted by Claude based on decisions and implementation details established over the course of the conversation, then reviewed by me.

## Scope of AI Involvement

Claude did not have direct access to the codebase, the running servers, or the database. Every file edit, command, and test result shown in this document's linked chat was manually applied and run by me. Claude worked only from what was pasted back into the conversation (error messages, file contents, command output).
