#!/usr/bin/env python3
"""PreToolUse hook: ask the user before anything that calls ElevenLabs (it spends paid credits).

Two sessions are exempt by the user's request: DATO RARO and PELISCOPIO.
To exempt another one, add its id (the part after "session_" / "cse_").
"""
import json, os, re, shlex, sys

EXEMPT = {
    '01KcKcEQ1Q4euvExU7Hh1nbh',  # DATO RARO
    '01KcKcENiDvhBBUHCfh37QAh',  # PELISCOPIO
}
API = re.compile(r'elevenlabs', re.I)
RUNNER = re.compile(r'(^|[\s;&|(/])(curl|wget|python3?|node|npx|tsx|bun|deno|uv|bash|sh)\b')
SCRIPT = re.compile(r'\.(py|js|mjs|cjs|ts|sh)$')


def text(path):
    try:
        if os.path.getsize(path) > 2_000_000:
            return ''
        with open(path, encoding='utf8', errors='ignore') as f:
            return f.read()
    except OSError:
        return ''


def script_calls_api(path):
    """True if the script, or a sibling it imports or launches, mentions ElevenLabs."""
    body = text(path)
    if API.search(body):
        return True
    folder = os.path.dirname(path) or '.'
    try:
        names = [n for n in os.listdir(folder) if SCRIPT.search(n)]
    except OSError:
        return False
    for n in names:
        stem = re.escape(n.rsplit('.', 1)[0])
        used = re.search(rf'\b(import|from)\s+{stem}\b|{re.escape(n)}', body)
        if used and API.search(text(os.path.join(folder, n))):
            return True
    return False


def uses_api(command, cwd):
    if not RUNNER.search(command) and not re.search(r'(^|[\s;&|])\.{0,2}/', command):
        return False
    if API.search(command):
        return True
    dirs = [cwd] + [os.path.join(cwd, d.strip('\'"')) for d in re.findall(r'\bcd\s+([^\s;&|]+)', command)]
    try:
        words = shlex.split(command, comments=False)
    except ValueError:
        words = command.split()
    for w in words:
        w = w.strip(';&|()')
        if SCRIPT.search(w) and any(script_calls_api(os.path.join(d, w)) for d in dirs if os.path.isfile(os.path.join(d, w))):
            return True
    return False


def main():
    session = os.environ.get('CLAUDE_CODE_REMOTE_SESSION_ID', '').split('_')[-1]
    if session in EXEMPT:
        return
    data = json.load(sys.stdin)
    tool, args = data.get('tool_name', ''), data.get('tool_input') or {}
    if tool == 'Bash':
        hit = uses_api(args.get('command', ''), data.get('cwd') or os.getcwd())
    else:
        hit = bool(re.search('eleven', tool, re.I))
    if hit:
        print(json.dumps({'hookSpecificOutput': {
            'hookEventName': 'PreToolUse',
            'permissionDecision': 'ask',
            'permissionDecisionReason': 'Esto usa ElevenLabs y gasta créditos de pago. ¿Lo permites?',
        }}, ensure_ascii=False))


if __name__ == '__main__':
    main()
