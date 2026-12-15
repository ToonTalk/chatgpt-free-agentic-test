# Agent apps built by free ChatGPT

Web apps for creating AI agents that pass their answers to one another, written by the free
version of ChatGPT on December 14, 2026. The test was whether someone without a subscription
can now build what took paid Claude and Gemini subscriptions in January 2026.

**Try them:** https://toontalk.github.io/chatgpt-free-agentic-test/

**Read the report:** [Vibe coding with free ChatGPT](https://toontalk.github.io/chatgpt-free-agentic-test/report.html)

You need your own Gemini API key. A free key works with the models marked "free tier".

## Files

| File | What it is |
| --- | --- |
| `free-account/v1.html`, `v3.html`, `v4.html` | Agent Lab, from a signed-in free account. Version 2 was not saved. |
| `agent-explorer.html` | Agent Explorer, from ChatGPT with no account, sent in six parts and joined. |
| `*-original.html` | The same apps as ChatGPT wrote them. Their Gemini models are closed to new users. |
| `raw/` | Text copied out of ChatGPT. `r1.md` is a first answer whose code went missing. |
| `mock.js` | A stand-in for the Gemini API, used for testing. It never contacts Google. |
| `check.mjs` | Static checks: `node check.mjs free-account/v4.html` |
| `assemble.ps1`, `save-clip.ps1` | Helpers that saved ChatGPT's output from the clipboard. |

The versions without `-original` differ only in their Gemini model names, the removal of the
deprecated `temperature` setting, a higher output limit in Agent Explorer, and a tab icon.

Claude, Anthropic's AI assistant, ran the test and wrote this README at Ken Kahn's instruction.
Most checks used made-up AI replies in place of Gemini.

## License

[MIT](LICENSE)
