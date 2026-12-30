"""Index locally edited episodes for the offline dashboard without changing user drafts."""
import json
from pathlib import Path
import sys
import tempfile


def refresh(root):
    root = Path(root).resolve()
    folder = root / 'episodes'
    ui = root / 'ui'
    if not (folder.is_dir() and ui.is_dir() and (root/'index.html').is_file()):
        raise ValueError('Jalankan dari folder utama Sunday-Studio-2.0.')
    rows = []
    for path in sorted(folder.glob('*/episode.json')):
        if path.is_symlink() or path.parent.is_symlink() or path.stat().st_size > 2_000_000:
            print('Lewati',path.parent.name)
            continue
        try:
            episode = json.loads(path.read_text(encoding='utf-8-sig'))
            if not isinstance(episode,dict) or not episode.get('title') or not episode.get('scenes'):
                raise ValueError('Data belum lengkap')
            rows.append({'source':path.parent.name, 'episode':episode})
        except (ValueError,UnicodeError) as exc:
            print(path.parent.name, exc, file=sys.stderr)
    # A JSON string literal keeps file contents data-only. Never emit raw episode code.
    result = 'const SUNDAY_INBOX = JSON.parse(' + json.dumps(json.dumps(rows, ensure_ascii=False, allow_nan=False)) + ');\n'
    with tempfile.NamedTemporaryFile('w', encoding='utf-8', delete=False, dir=ui) as f:
        f.write(result)
    Path(f.name).replace(ui/'from-agent.js')
    print(f'{len(rows)} berkas terindeks. Muat ulang dasbor dan pilih Dari Antigravity.')


if __name__ == '__main__':
    refresh(sys.argv[1] if len(sys.argv) > 1 else '.')
