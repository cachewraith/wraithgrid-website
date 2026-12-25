#!/usr/bin/env bash
# Stand-in for every agent CLI in scripts/screenshots.cjs (claude, codex, agy, …), so
# the app never finds a real one. Chat panes get claude's stream-json handshake and a scripted
# reply; terminal panes get a scripted session for the pane's folder.
cli=$(basename "$0")
[ "$1" = "--version" ] && { echo "2.4.1 ($cli)"; exit 0; }
# `claude plugin list`: what the Mods screen asks each account for. The catalog is the eight
# most installed entries of the official marketplace, as claude listed them on 2026-10-13.
if [ "$1" = "plugin" ]; then
  mod() { printf '{"id":"%s@claude-plugins-official","version":"%s","scope":"user","enabled":%s}' "$1" "$2" "$3"; }
  case "$3" in
  --available)
    cat <<'JSON'
{"installed": [], "available": [{"pluginId": "frontend-design@claude-plugins-official", "name": "frontend-design", "description": "Create distinctive, production-grade frontend interfaces with high design quality. Generates creative, polished code that avoids generic AI aesthetics.", "marketplaceName": "claude-plugins-official", "version": null, "installCount": 1290640, "source": {}}, {"pluginId": "superpowers@claude-plugins-official", "name": "superpowers", "description": "Superpowers teaches Claude brainstorming, subagent driven development with built in code review, systematic debugging, and red/green TDD. Additionally, it teaches Claude how to author and test new skills.", "marketplaceName": "claude-plugins-official", "version": null, "installCount": 1153057, "source": {"url": "https://github.com/obra/superpowers.git"}}, {"pluginId": "code-review@claude-plugins-official", "name": "code-review", "description": "Automated code review for pull requests using multiple specialized agents with confidence-based scoring to filter false positives", "marketplaceName": "claude-plugins-official", "version": null, "installCount": 492072, "source": {}}, {"pluginId": "context7@claude-plugins-official", "name": "context7", "description": "Upstash Context7 MCP server for up-to-date documentation lookup. Connects to Context7’s hosted remote MCP server (https://mcp.context7.com/mcp) — no local Node.js or npx required — to pull version-specific documentation and code examples directly from source repositories into your LLM context. Works anonymously out of the box; set CONTEXT7_API_KEY for higher rate limits.", "marketplaceName": "claude-plugins-official", "version": null, "installCount": 458090, "source": {}}, {"pluginId": "skill-creator@claude-plugins-official", "name": "skill-creator", "description": "Create new skills, improve existing skills, and measure skill performance. Use when users want to create a skill from scratch, update or optimize an existing skill, run evals to test a skill, or benchmark skill performance with variance analysis.", "marketplaceName": "claude-plugins-official", "version": null, "installCount": 440508, "source": {}}, {"pluginId": "code-simplifier@claude-plugins-official", "name": "code-simplifier", "description": "Agent that simplifies and refines code for clarity, consistency, and maintainability while preserving functionality. Focuses on recently modified code.", "marketplaceName": "claude-plugins-official", "version": null, "installCount": 382698, "source": {}}, {"pluginId": "playwright@claude-plugins-official", "name": "playwright", "description": "Browser automation and end-to-end testing MCP server by Microsoft. Enables Claude to interact with web pages, take screenshots, fill forms, click elements, and perform automated browser testing workflows.", "marketplaceName": "claude-plugins-official", "version": null, "installCount": 367020, "source": {}}, {"pluginId": "github@claude-plugins-official", "name": "github", "description": "Official GitHub MCP server for repository management. Create issues, manage pull requests, review code, search repositories, and interact with GitHub’s full API directly from Claude Code.", "marketplaceName": "claude-plugins-official", "version": null, "installCount": 354371, "source": {}}]}
JSON
    ;;
  *)
    case "$(basename "$CLAUDE_CONFIG_DIR")" in
    work) echo "[$(mod superpowers 5.0.7 true),$(mod code-review 1.0.0 true),$(mod playwright 1.0.0 false)]" ;;
    client-acme) echo "[$(mod github 1.0.0 true)]" ;;
    *) echo "[]" ;;
    esac ;;
  esac
  exit 0
fi
# Chat panes run claude headless (`-p --input-format stream-json`): answer its startup
# handshake with models, commands and the plan in the shapes claude 2.1.306 uses, and reply to
# messages. The conversations themselves are staged as saved chat views by screenshots.cjs.
if [[ " $* " == *" --input-format "* ]]; then
  sid="demo-$(basename "$PWD")"; mode=default; prev=
  for a in "$@"; do
    [ "$prev" = "--resume" ] && sid="$a"
    [ "$prev" = "--permission-mode" ] && mode="$a"
    prev="$a"
  done
  plan="Claude Pro"; [ "$(basename "$CLAUDE_CONFIG_DIR")" = work ] && plan="Claude Max"
  say() { printf '%s\n' "$1"; }
  field() { sed -E "s/.*\"$1\":\"([^\"]*)\".*/\\1/" <<<"$2"; }
  efforts='["low","medium","high","xhigh","max"]'
  models="[{\"value\":\"default\",\"displayName\":\"Default (recommended)\",\"description\":\"Opus 5.5 · Best for everyday, complex tasks\",\"supportsAutoMode\":true,\"supportsEffort\":true,\"supportedEffortLevels\":$efforts},{\"value\":\"sonnet\",\"displayName\":\"Sonnet 5.5\",\"description\":\"Most efficient for simpler tasks\",\"supportsEffort\":true,\"supportedEffortLevels\":$efforts},{\"value\":\"haiku\",\"displayName\":\"Haiku 5.5\",\"description\":\"Fastest for quick answers\",\"supportsEffort\":true,\"supportedEffortLevels\":$efforts}]"
  cmd() { printf '{"name":"%s","description":"%s","argumentHint":"%s","aliases":[],"builtin":%s}' "$1" "$2" "$3" "$4"; }
  commands="[$(cmd superpowers:brainstorming '(superpowers) Explore an idea before you build it' '<idea>' false),$(cmd superpowers:writing-plans '(superpowers) Write a step-by-step plan for a feature' '<feature>' false),$(cmd superpowers:test-driven-development '(superpowers) Red, green, refactor with tests first' '' false),$(cmd code-review:code-review '(code-review) Review the current changes with several agents' '' false),$(cmd frontend-design:frontend-design '(frontend-design) Design and build a distinctive interface' '<screen>' false),$(cmd skill-creator:skill-creator '(skill-creator) Create or improve a skill' '' false),$(cmd compact 'Clear conversation history but keep a summary in context' '<instructions>' true),$(cmd init 'Write a CLAUDE.md for this project' '' true),$(cmd security-review 'Review the pending changes for security issues' '' true),$(cmd doctor 'Check the claude installation' '' true)]"
  n=0
  # One assistant message streamed in parts ($@: JSON string bodies, already escaped).
  text() {
    n=$((n + 1))
    say "{\"type\":\"stream_event\",\"event\":{\"type\":\"message_start\",\"message\":{\"id\":\"m$n\"}},\"parent_tool_use_id\":null}"
    for part in "$@"; do
      say "{\"type\":\"stream_event\",\"event\":{\"type\":\"content_block_delta\",\"index\":0,\"delta\":{\"type\":\"text_delta\",\"text\":\"$part\"}},\"parent_tool_use_id\":null}"
      sleep 0.03
    done
    say "{\"type\":\"assistant\",\"message\":{\"id\":\"m$n\",\"content\":[{\"type\":\"text\",\"text\":\"(full copy)\"}]},\"parent_tool_use_id\":null}"
  }
  # A tool call ($1 id, $2 name, $3 input JSON), its result when given ($4), then a pause ($5).
  tool() {
    say "{\"type\":\"assistant\",\"message\":{\"id\":\"t$1\",\"content\":[{\"type\":\"tool_use\",\"id\":\"$1\",\"name\":\"$2\",\"input\":$3}]},\"parent_tool_use_id\":null}"
    [ -n "$4" ] && say "{\"type\":\"user\",\"message\":{\"role\":\"user\",\"content\":[{\"type\":\"tool_result\",\"tool_use_id\":\"$1\",\"content\":\"$4\"}]},\"parent_tool_use_id\":null}"
    sleep "${5:-0.4}"
  }
  # The hero shot's one busy chat: a few steps land, then the last command keeps running.
  flaky() {
    text "I'll run the whole suite a few times to catch the flaky one."
    tool f1 Bash '{"command":"flutter test --reporter compact","description":"Run the full suite"}' '00:41 +212 -1: test/sync/merge_test.dart: merges edits made offline [E]'
    tool f2 Read '{"file_path":"test/sync/merge_test.dart"}' 'Read 88 lines'
    tool f3 Grep '{"pattern":"DateTime.now","path":"lib/sync"}' 'lib/sync/merge.dart:41'
    text 'Found it: the merge stamps edits with `DateTime.now()` twice, so the test fails when the clock ticks in between. ' 'I will pass one clock through instead.'
    tool f4 Edit '{"file_path":"lib/sync/merge.dart","old_string":"final at = DateTime.now();","new_string":"final at = clock.now();"}' 'Updated lib/sync/merge.dart'
    tool f5 Bash '{"command":"for i in $(seq 20); do flutter test test/sync || break; done","description":"Run the sync tests 20 times"}'
    while read -r _; do :; done  # until the app stops the chat
  }
  while IFS= read -r line; do
    case "$line" in
    *'"subtype":"initialize"'*)
      say "{\"type\":\"control_response\",\"response\":{\"subtype\":\"success\",\"request_id\":\"$(field request_id "$line")\",\"response\":{\"commands\":$commands,\"models\":$models,\"account\":{\"subscriptionType\":\"$plan\"}}}}"
      say "{\"type\":\"system\",\"subtype\":\"init\",\"session_id\":\"$sid\",\"model\":\"claude-opus-5-5\",\"permissionMode\":\"$mode\",\"terminal_slash_commands\":[\"doctor\"]}" ;;
    *'"subtype":"set_permission_mode"'*)
      mode=$(field mode "$line")
      say "{\"type\":\"control_response\",\"response\":{\"subtype\":\"success\",\"request_id\":\"$(field request_id "$line")\",\"response\":{\"mode\":\"$mode\"}}}"
      say "{\"type\":\"system\",\"subtype\":\"status\",\"status\":null,\"permissionMode\":\"$mode\",\"session_id\":\"$sid\"}" ;;
    *'"subtype":'*)
      say "{\"type\":\"control_response\",\"response\":{\"subtype\":\"success\",\"request_id\":\"$(field request_id "$line")\"}}" ;;
    *'"type":"user"'*flaky*) flaky ;;
    *'"type":"user"'*)
      say '{"type":"stream_event","event":{"type":"message_start","message":{"id":"m1"}},"parent_tool_use_id":null}'
      say '{"type":"stream_event","event":{"type":"content_block_delta","index":0,"delta":{"type":"text_delta","text":"On it."}},"parent_tool_use_id":null}'
      say "{\"type\":\"result\",\"subtype\":\"success\",\"is_error\":false,\"duration_ms\":2100,\"total_cost_usd\":0.031,\"session_id\":\"$sid\"}" ;;
    esac
  done
  exit 0
fi
E=$'\e'; R="$E[0m"; B="$E[1m"; D="$E[2m"; G="$E[32m"; RD="$E[31m"; Y="$E[33m"; O="$E[38;5;209m"; C="$E[36m"; BL="$E[38;5;75m"; M="$E[38;5;141m"
dot="${G}●${R}"
tool() { printf '%s %s%s%s(%s)\n' "$dot" "$B" "$1" "$R" "$2"; }
res()  { printf '  %s⎿%s  %s\n\n' "$D" "$R" "$1"; }
user() { printf '%s>%s %s\n\n' "$D" "$R" "$1"; }
case "$(basename "$PWD")" in
api-server)
  user "Add rate limiting to the /login endpoint"
  tool Read "src/routes/auth.ts"; res "Read 142 lines"
  tool Update "src/routes/auth.ts"; res "Updated with ${G}18 additions${R} and ${RD}2 removals${R}"
  printf '     %s+ const loginLimiter = rateLimit({ windowMs: 60_000, max: 5 })%s\n' "$G" "$R"
  printf '     %s+ router.post(%s/login%s, loginLimiter, login)%s\n' "$G" "'" "'" "$R"
  printf '     %s- router.post(%s/login%s, login)%s\n\n' "$RD" "'" "'" "$R"
  tool Bash "pnpm test auth"; res "${G}✓${R} 23 passed"
  frames=('✻' '✶' '✳' '✢' '·' '✢' '✳' '✶'); i=0; s=17
  while true; do
    printf '\r\e[2K%s%s Writing tests…%s %s(%ss · esc to interrupt)%s' "$O" "${frames[i%8]}" "$R" "$D" "$s" "$R"
    i=$((i+1)); [ $((i%3)) = 0 ] && s=$((s+1)); sleep 0.3
  done ;;
infra)
  user "Bump the staging cluster to the new node pool"
  tool Read "terraform/staging/main.tf"; res "Read 211 lines"
  tool Update "terraform/staging/main.tf"; res "Updated with ${G}4 additions${R} and ${RD}4 removals${R}"
  printf '%s●%s %sBash command%s\n\n' "$Y" "$R" "$B" "$R"
  printf '   terraform plan -out=staging.plan\n   %sPlan the staging changes%s\n\n' "$D" "$R"
  printf ' Do you want to proceed?\n %s❯ 1. Yes%s\n   2. Yes, and don\x27t ask again for terraform plan\n   3. No, and tell Claude what to do differently %s(esc)%s\n' "$C" "$R" "$D" "$R"
  while read -r _; do :; done ;;
mobile)
  user "Write tests for the offline sync queue"
  tool Read "lib/sync/queue.dart"; res "Read 96 lines"
  tool Write "test/sync/queue_test.dart"; res "Wrote 74 lines"
  tool Bash "flutter test test/sync"; res "${G}✓${R} 11 passed"
  printf '%s●%s Added 11 tests covering retry, ordering and conflict handling.\n\n' "$O" "$R"
  printf '%s────────────────────────────────────────────%s\n%s>%s \n' "$D" "$R" "$D" "$R"
  while read -r _; do :; done ;;
*)
  user "Summarize the open issues"
  while read -r _; do :; done ;;
esac
