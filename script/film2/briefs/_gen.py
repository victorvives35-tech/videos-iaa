"""Builds the section briefs S*.md from _src/*.txt, inserting each beat's narration from script.json.
Source format:  first line = title line;  '@beat 2.1' starts a beat;  everything else is copied."""
import glob, json, os, re
D = os.path.dirname(os.path.abspath(__file__))
SC = json.load(open(os.path.join(D, '..', 'script.json')))
TEXT = {b['id']: b['text'] for s in SC['sections'] for b in s['beats']}
for f in sorted(glob.glob(os.path.join(D, '_src', '*.txt'))):
    out = []
    for ln in open(f).read().split('\n'):
        m = re.match(r'@beat (\S+)\s*(.*)', ln)
        if m:
            out.append(f"\n## {m.group(1)}  {m.group(2) + ' — ' if m.group(2) else ''}“{TEXT[m.group(1)]}”")
        else:
            out.append(ln)
    name = os.path.basename(f)[:-4]
    open(os.path.join(D, name + '.md'), 'w').write('\n'.join(out).rstrip() + '\n')
    print(name, sum(1 for l in out if l.startswith('- **')), 'shots')
