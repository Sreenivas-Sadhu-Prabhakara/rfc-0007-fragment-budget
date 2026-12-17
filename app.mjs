import {splitBudget, utf8Budget} from './core.mjs';
const $ = id => document.getElementById(id);
const format = value => value.toLocaleString('en-US');
function modeChanged() {
  $('bytes').disabled = $('mode').value === 'text';
  $('sample').disabled = $('mode').value !== 'text';
}
function calculate() {
  try {
    if ($('mode').value === 'bytes' && !$('bytes').value.trim()) throw new Error('Enter a byte count, including 0 for empty input.');
    const r = $('mode').value === 'text' ? utf8Budget($('sample').value) : splitBudget(Number($('bytes').value));
    $('error').textContent = '';
    for (const key of ['count', 'overhead', 'allocated', 'unused']) $(key).textContent = format(r[key]);
    $('status').textContent = `${format(r.bytes)} payload bytes become ${format(r.messageBytes)} message bytes. ${r.bytes ? (r.efficiency * 100).toFixed(2) + '% payload efficiency.' : 'Zero input produces zero messages by tool policy.'}`;
    $('rows').replaceChildren(...r.fragments.map(part => {
      const tr = document.createElement('tr');
      for (const value of [part.number, `${format(part.start)}–${format(part.end)}`, part.payload, part.messageBytes, part.unused]) {
        const td = document.createElement('td'); td.textContent = typeof value === 'number' ? format(value) : value; tr.append(td);
      }
      return tr;
    }));
  } catch (error) {
    $('error').textContent = error.message;
    for (const key of ['count', 'overhead', 'allocated', 'unused']) $(key).textContent = '—';
    $('status').textContent = 'Correct the input to calculate a new budget.';
    $('rows').replaceChildren();
  }
}
$('budget-form').addEventListener('submit', event => { event.preventDefault(); calculate(); });
$('mode').addEventListener('change', () => { modeChanged(); calculate(); });
for (const [id, value] of [['exact', 1006], ['over', 1007]]) {
  $(id).addEventListener('click', () => { $('mode').value = 'bytes'; $('bytes').value = value; modeChanged(); calculate(); });
}
$('unicode').addEventListener('click', () => { $('mode').value = 'text'; $('sample').value = '🙂'; modeChanged(); calculate(); });
modeChanged(); calculate();
