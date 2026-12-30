// Exercise the browser packer and Python exporter on the same in-memory fixture.
const assert = require('node:assert/strict');
const {spawnSync} = require('node:child_process');
const path = require('node:path');
const root = path.join(__dirname, '..');
const {normalize, pack} = require('../ui/core.js');
const demo = normalize({
  title: 'Uji waktu', language: 'ID', caption: 'Pengujian lokal.', test: 1,
  scenes: [
    {name:'A', seconds:2.125, shot:'Wide shot.', note:'Diam.', cues:[]},
    {name:'B', seconds:4, shot:'Pan left.', note:'Geser.', cues:[
      [0.125, 3.875, 'Setelah hujan akhirnya reda, kami membuka jendela.']
    ]}
  ]
});
const srt = '04-Subtitle-ID.srt';
const expected = 'Setelah hujan akhirnya reda, kami\nmembuka jendela.\n';
function check(start, end) {
  const result = pack(demo);
  assert.deepEqual(result.errors, []);
  assert.equal(result.files[srt], '1\n'+start+' --> '+end+'\n'+expected);
  const py = spawnSync(process.env.PYTHON || 'python3', ['-B', '-c', `
import json, sys
from decimal import Decimal
sys.path.insert(0, '.agents/skills/sunday-reels/scripts')
from export import render
files, _ = render(json.load(sys.stdin, parse_float=Decimal))
print(json.dumps(files))
`], {cwd:root, input:JSON.stringify(demo), encoding:'utf8'});
  if (py.error) throw py.error;
  assert.equal(py.status, 0, py.stderr);
  assert.equal(JSON.parse(py.stdout)[srt]+'\n', result.files[srt]);
}
check('00:00:02,250','00:00:06,000');
demo.scenes.reverse();
check('00:00:00,125','00:00:03,875');
demo.scenes[0].seconds = 3;
assert.ok(pack(demo).errors.some(s => s.includes('cue 1')));
console.log('OK • Indonesian SRT, silent intro, millisecond offsets, reordered and shortened scenes, Python parity.');
