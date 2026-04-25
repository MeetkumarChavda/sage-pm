import { readFileSync, writeFileSync, mkdirSync, existsSync, appendFileSync } from 'fs';
import { join } from 'path';

// Debug log helper
function debugLog(destDir, msg) {
  try {
    mkdirSync(destDir, { recursive: true });
    appendFileSync(join(destDir, '_debug.log'), `[${new Date().toISOString()}] ${msg}\n`);
  } catch { /* ignore */ }
}

// Convert first user message to a filename-safe slug (max 50 chars)
function toSlug(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')  // remove special chars
    .trim()
    .replace(/\s+/g, '-')          // spaces to hyphens
    .replace(/-+/g, '-')           // collapse multiple hyphens
    .slice(0, 50)                  // max length
    .replace(/-$/, '');            // no trailing hyphen
}

// Build one-line tool summary: "Tools used: Read, Bash, Write ×2"
function buildToolSummary(tools) {
  if (!tools || tools.length === 0) return '';
  const counts = {};
  for (const t of tools) {
    counts[t] = (counts[t] || 0) + 1;
  }
  const parts = Object.entries(counts).map(([name, count]) =>
    count > 1 ? `${name} ×${count}` : name
  );
  return `Tools used: ${parts.join(', ')}`;
}

try {
  const stdinData = readFileSync(0, 'utf-8');
  const hookInput = JSON.parse(stdinData);
  const { transcript_path, session_id, trigger, cwd } = hookInput;
  const destDir = join(cwd, '.conversation');

  debugLog(destDir, `Hook fired. trigger=${trigger}, session=${session_id}`);

  if (!transcript_path || !existsSync(transcript_path)) {
    debugLog(destDir, 'No transcript found — exiting.');
    process.exit(0);
  }

  // Parse JSONL transcript
  const raw = readFileSync(transcript_path, 'utf-8');
  const entries = [];
  for (const line of raw.split('\n')) {
    if (!line.trim()) continue;
    try { entries.push(JSON.parse(line)); } catch { /* skip */ }
  }

  // ---------------------------------------------------------------
  // Build conversation turns
  //   - User text messages
  //   - Assistant text + tool summary (one-line count)
  //   - Skip: progress, file-history-snapshot, thinking, signature
  // ---------------------------------------------------------------

  const assistantMsgs = new Map();
  const turns = [];

  for (let i = 0; i < entries.length; i++) {
    const e = entries[i];

    if (e.type === 'user' && e.message) {
      const c = e.message.content;
      if (typeof c === 'string' && c.trim()) {
        turns.push({ idx: i, type: 'user', text: c });
      } else if (Array.isArray(c)) {
        const text = c.filter(b => b.type === 'text').map(b => b.text).join('\n').trim();
        if (text) {
          turns.push({ idx: i, type: 'user', text });
        }
      }
    } else if (e.type === 'assistant' && e.message) {
      const msgId = e.message.id;
      if (!msgId) continue;
      if (!assistantMsgs.has(msgId)) {
        assistantMsgs.set(msgId, { texts: [], tools: [], firstIdx: i });
      }
      const blocks = e.message.content;
      if (Array.isArray(blocks)) {
        for (const b of blocks) {
          if (b.type === 'text' && b.text && b.text.trim()) {
            assistantMsgs.get(msgId).texts.push(b.text.trim());
          } else if (b.type === 'tool_use' && b.name) {
            assistantMsgs.get(msgId).tools.push(b.name);
          }
        }
      }
    }
  }

  for (const [, data] of assistantMsgs) {
    const text = data.texts.join('\n\n').trim();
    const toolSummary = buildToolSummary(data.tools);
    if (text || toolSummary) {
      turns.push({ idx: data.firstIdx, type: 'assistant', text, toolSummary });
    }
  }
  turns.sort((a, b) => a.idx - b.idx);

  // ---------------------------------------------------------------
  // Render as markdown
  // ---------------------------------------------------------------
  const out = [];

  out.push(`# Conversation Export`);
  out.push('');
  out.push(`> **Session:** ${session_id || 'N/A'}`);
  out.push(`> **Exported:** ${new Date().toISOString()}`);
  out.push(`> **Trigger:** ${trigger}`);
  out.push('');
  out.push('---');
  out.push('');

  for (const turn of turns) {
    out.push(turn.type === 'user' ? '# User' : '# Assistant');
    out.push('');
    if (turn.toolSummary) {
      out.push(`> *${turn.toolSummary}*`);
      out.push('');
    }
    if (turn.text) {
      out.push(turn.text);
      out.push('');
    }
    out.push('---');
    out.push('');
  }

  // Write output — single file per conversation, overwritten on each compact
  const firstUserTurn = turns.find(t => t.type === 'user' && t.text);
  const slug = toSlug(firstUserTurn ? firstUserTurn.text : 'conversation');
  mkdirSync(destDir, { recursive: true });
  const outFile = join(destDir, `${slug}.md`);

  writeFileSync(outFile, out.join('\n'), 'utf-8');
  debugLog(destDir, `Export written: ${outFile} (${turns.length} turns)`);

} catch (err) {
  try {
    const errDir = join(process.cwd(), '.conversation');
    mkdirSync(errDir, { recursive: true });
    appendFileSync(
      join(errDir, '_debug.log'),
      `[${new Date().toISOString()}] ERROR: ${err.stack || err.message}\n`
    );
  } catch { /* last resort */ }
  process.exit(1);
}
