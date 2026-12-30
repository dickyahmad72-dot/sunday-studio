"""Export a Sunday Studio production pack. Python 3.8+, standard library."""
import json
import re
import sys
from decimal import Decimal
from pathlib import Path
from textwrap import wrap


def require(ok, message):
    if not ok:
        raise ValueError(message)


def field(obj, key):
    value = obj.get(key) if isinstance(obj, dict) else None
    require(isinstance(value, str) and value.strip(), f'Isi kolom {key}.')
    return value.strip()


def ms(value):
    require(type(value) in (int, Decimal), f'Waktu harus angka, ditemukan {value!r}')
    n = Decimal(value) * 1000
    require(n.is_finite() and 0 <= n < 360000000 and n == int(n),
            'Gunakan waktu positif atau nol dengan maksimal tiga desimal.')
    return int(n)


def clock(n):
    seconds, millis = divmod(n, 1000)
    minutes, seconds = divmod(seconds, 60)
    hours, minutes = divmod(minutes, 60)
    return f'{hours:02d}:{minutes:02d}:{seconds:02d},{millis:03d}'


def render(data):
    title = field(data, 'title')
    lang = field(data, 'language').upper()
    require(re.fullmatch('[A-Z]{2,3}', lang), 'Kode bahasa harus 2 atau 3 huruf.')
    duration = ms(data['seconds'])
    scenes = data['scenes']
    require(isinstance(scenes, list) and scenes, 'Isi scenes dengan daftar adegan.')
    test = data['test']
    require(type(test) is int and 1 <= test <= len(scenes), 'Nomor adegan uji di luar rentang.')
    board = [f'# {title}', f'{len(scenes)} adegan • {duration/1000:g} detik • VO {lang}',
             f"Uji dulu adegan {test:02d}. {field(data, 'fallback')}"]
    prompts, voice, subs, warnings = [], [], [], []
    cursor = 0
    for i, scene in enumerate(scenes, 1):
        length = ms(scene['seconds'])
        require(length > 0, f'Durasi adegan {i} harus di atas nol.')
        label = f"{i:02d}  {field(scene, 'name')}  /  {length/1000:g} detik"
        prompt = ' '.join([field(data, 'style'), field(scene, 'shot'), field(data, 'constraints')])
        prompts.append(label + '\n\n' + prompt)
        require(isinstance(scene['cues'], list), f'Adegan {i} harus memiliki daftar cues.')
        spoken, end = [], 0
        for cue in scene['cues']:
            require(isinstance(cue, list) and len(cue) == 3, f'Format cue salah di adegan {i}.')
            a, b = ms(cue[0]), ms(cue[1])
            require(end <= a < b <= length, f'Periksa urutan, batas dan tumpang tindih cue adegan {i}.')
            text = ' '.join(field({'cue': cue[2]}, 'cue').split())
            lines = wrap(text, 37, break_long_words=False, break_on_hyphens=False)
            require(len(lines) <= 2 and max(map(len, lines)) <= 37, f'Pecah subtitle pada adegan {i}.')
            if len(text) * 1000 > 19 * (b-a):
                warnings.append(f'Periksa kecepatan baca adegan {i}, cue {len(subs)+1}.')
            subs.append(f'{len(subs)+1}\n{clock(cursor+a)} --> {clock(cursor+b)}\n' + '\n'.join(lines))
            spoken.append(text)
            end = b
        line = ' '.join(spoken)
        if line:
            voice.append(line)
        board.extend([f'## {label}', f'{clock(cursor)} – {clock(cursor+length)}',
                      field(scene, 'note'), 'VO • ' + (line or 'Tanpa narasi')])
        cursor += length
    require(cursor == duration, f'Total adegan {cursor/1000:g} detik, target {duration/1000:g}.')
    if warnings:
        board.extend(['## Cek sebelum rekaman'] + warnings)
    return {'01-Storyboard.md': '\n\n'.join(board),
            '02-Google-Flow.txt': '\n\n\n'.join(prompts),
            '03-Voiceover.txt': '\n'.join(voice),
            f'04-Subtitle-{lang}.srt': '\n\n'.join(subs),
            '05-Caption.txt': field(data, 'caption'),
            '06-Referensi.txt': field(data, 'reference')}, warnings


def main(source):
    data = json.loads(source.read_text(encoding='utf-8-sig'), parse_float=Decimal)
    files, warnings = render(data)
    for number in range(1, 10000):
        dest = source.parent / ('paket' if number == 1 else f'paket-{number:02d}')
        try:
            dest.mkdir()
            break
        except FileExistsError:
            continue
    else:
        raise ValueError('Pilih folder episode baru.')
    for name, value in files.items():
        (dest/name).write_text(value + ('\n' if value else ''), encoding='utf-8')
    print(dest.resolve())
    for warning in warnings:
        print(warning)


if __name__ == '__main__':
    if len(sys.argv) != 2:
        sys.exit('Gunakan python3 export.py lokasi/episode.json')
    try:
        main(Path(sys.argv[1]))
    except (KeyError, ValueError, TypeError, OSError, ArithmeticError) as exc:
        sys.exit(f'Ekspor gagal. {exc}')
