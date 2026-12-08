// @comment -- "SessionStart hook entry (--global: the user-level copy, silent where the repo has its own bravos hook or no .guardlink/; --briefing prints only the briefing text, for a skill that runs it by hand): reads the hook payload from stdin (bounded wait, bad input ignored; source, and Antigravity's workspacePaths), awaits collect() (read-only guardlink, git and gh facts under a shared 20 s deadline) and, where autopilot is registered, the session-start snapshot of the working tree (.bravos/watch/turn-base), and prints one JSON envelope: the briefing as additionalContext for the model, plus on a fresh start a banner as systemMessage for the human (brand-coloured; a three-line summary for Codex). With --harness agy it prints Antigravity's injectSteps instead. Always exits 0 so a session never fails to start."
import { closeSync, existsSync, openSync, realpathSync } from 'node:fs';
import { WriteStream } from 'node:tty';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { autopilotRegistered, buildBanner, buildBriefing, buildSummary, collect, readVersion, sessionHookRegistered } from './lib/briefing.mjs';
import { resolveTheme } from './lib/palette.mjs';
import { startGraphBuild } from './lib/graph-autobuild.mjs';
import { takeSnapshot } from './lib/snapshot.mjs';

const STDIN_WAIT_MS = 1000;

/** The hook payload as an object ({} for no, empty or bad input). */
async function readPayload() {
  if (process.stdin.isTTY) return {};
  const read = (async () => {
    const chunks = [];
    for await (const c of process.stdin) chunks.push(c);
    return Buffer.concat(chunks).toString('utf8');
  })().catch(() => '');
  const raw = await Promise.race([read, new Promise((r) => setTimeout(() => r(''), STDIN_WAIT_MS).unref())]);
  try {
    const p = JSON.parse(raw);
    return p && typeof p === 'object' ? p : {};
  } catch {
    return {};
  }
}

function harnessArg(argv, env) {
  const i = argv.indexOf('--harness');
  const v = i === -1 ? null : argv[i + 1];
  if (v === 'claude' || v === 'codex' || v === 'omp' || v === 'agy') return v;
  return env.CLAUDE_PROJECT_DIR ? 'claude' : 'other';
}

// @comment -- "Whether the script running is the project's own .bravos/hooks/session-start.mjs (compared by real path, so a symlinked checkout still matches); false for the plugin's copy, the user-level copy and this repository's source."
function ownCopy(root) {
  try {
    return realpathSync(fileURLToPath(import.meta.url)) === realpathSync(join(root, '.bravos', 'hooks', 'session-start.mjs'));
  } catch {
    return false;
  }
}

// @comment -- "Determines the human terminal's columns even when hook stdout carries piped JSON: use a known stream width or COLUMNS, then the process's own controlling terminal. Opens only a fixed OS device, never writes; if no terminal is attached the hook uses its 80-column layout."
function terminalColumns(env) {
  const columns = process.stdout.columns || process.stderr.columns || Number(env.COLUMNS);
  if (Number.isSafeInteger(columns) && columns > 0) return columns;
  let fd;
  try {
    fd = openSync(process.platform === 'win32' ? 'CONOUT$' : '/dev/tty', 'r+');
    const tty = new WriteStream(fd);
    fd = undefined; // The stream now owns the descriptor.
    try {
      return tty.getWindowSize()[0];
    } finally {
      tty.destroy();
    }
  } catch {
    return 80;
  } finally {
    if (fd !== undefined) closeSync(fd);
  }
}

async function main() {
  const env = process.env;
  const harness = harnessArg(process.argv, env);
  if (process.argv.includes('--briefing')) {
    // Plain text for an agent whose harness ran no hook: no JSON to parse, no banner to read past.
    let t;
    try {
      t = buildBriefing(await collect(env.CLAUDE_PROJECT_DIR || process.cwd(), env));
    } catch (e) {
      t = `bravos briefing failed: ${e instanceof Error ? e.message : String(e)}`;
    }
    process.stdout.write(t + '\n');
    process.exit(0);
  }
  const out = {};
  let text;
  try {
    const payload = await readPayload();
    const source = typeof payload.source === 'string' ? payload.source : null;
    // Antigravity sends the workspace in the payload; Claude Code sets CLAUDE_PROJECT_DIR; others run in the repo.
    const ws = Array.isArray(payload.workspacePaths) && typeof payload.workspacePaths[0] === 'string' ? payload.workspacePaths[0] : null;
    const root = env.CLAUDE_PROJECT_DIR || ws || (typeof payload.cwd === 'string' ? payload.cwd : null) || process.cwd();
    // User-level hook (bravos setup --global): a repo's own bravos hook wins, and a repo with no
    // threat model gets nothing, so the user hook never doubles the briefing or adds noise.
    if (process.argv.includes('--global') && (existsSync(join(root, '.bravos', 'hooks', 'session-start.mjs')) || !existsSync(join(root, '.guardlink')))) {
      process.exit(0);
    }
    // A copy of this hook that is not the project's own (the Claude Code or Codex plugin's) stays quiet where the
    // project registers its own: that one speaks, so the banner and the briefing never arrive twice.
    if (!ownCopy(root) && existsSync(join(root, '.bravos', 'hooks', 'session-start.mjs')) && sessionHookRegistered(root, harness)) process.exit(0);
    // Where autopilot is on, record what the working tree held at the start, beside the briefing, so its
    // end-of-turn check judges only this session's changes (no autopilot, nothing written).
    const snap = autopilotRegistered(root) ? takeSnapshot(root, payload.session_id, { env }) : null;
    const [inputs] = await Promise.all([collect(root, env), snap]);
    // @comment -- "No code graph for this commit: start one quiet background build (hooks/lib/graph-autobuild.mjs) and let the briefing say it is under way. Only this repository's own copy of the hook does it, so a user-level or plugin hook never indexes a repository that did not install Bravos."
    if (!process.argv.includes('--global') && ownCopy(root)) {
      inputs.graphBuild = startGraphBuild({ root, env, codegraph: inputs.codegraph, licensed: inputs.licence?.licensed === true, sha: inputs.sha, installed: true });
    }
    text = buildBriefing(inputs);
    if (env.BRAVOS_BANNER !== 'off' && (source === null || source === 'startup') && harness !== 'agy') {
      const version = readVersion(dirname(fileURLToPath(import.meta.url)));
      const color = !env.NO_COLOR && env.BRAVOS_BANNER_COLOR !== 'off';
      // Which palette: BRAVOS_THEME, COLORFGBG, the choice saved by bravos setup, else neutral (hooks/lib/palette.mjs).
      const { theme } = resolveTheme(env);
      // Codex lists a hook's message as a warning, so it gets a three-line summary, not the art.
      // The leading newline puts the logo on its own lines: Claude Code prefixes the first line with "SessionStart:startup says:".
      out.systemMessage = harness === 'codex' ? buildSummary(inputs, { harness, version }) : '\n' + buildBanner(inputs, { harness, version, color, theme, columns: terminalColumns(env) });
    }
  } catch (e) {
    text = `bravos briefing failed: ${e instanceof Error ? e.message : String(e)}`;
  }
  if (harness === 'agy') {
    // Antigravity's SessionStart output: steps injected before the first model call.
    process.stdout.write(JSON.stringify({ injectSteps: [{ systemMessage: text, metadata: { source: 'bravos' } }] }) + '\n');
    process.exit(0);
  }
  out.hookSpecificOutput = { hookEventName: 'SessionStart', additionalContext: text };
  process.stdout.write(JSON.stringify(out) + '\n');
  process.exit(0);
}

main();
