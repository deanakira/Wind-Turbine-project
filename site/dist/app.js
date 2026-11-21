const parts = [
  ['3D-printed airfoils','Print interchangeable blade sets for controlled comparisons.','∿'],
  ['Motor / generator','Convert rotor motion into measurable electrical output.','ϟ'],
  ['3D-printed base','Support the rotor and hold the generator in position.','▱']
];
const stages = ['Planned','In progress','Ready'];
const key = 'windlab-project-v1';
let state = {parts: parts.map(() => 'Planned'), tests: []};
function warn(message) {
  const alert = document.querySelector('#alert');
  alert.textContent = message;
  alert.hidden = false;
}
try {
  const saved = localStorage.getItem(key);
  if (saved) state = JSON.parse(saved);
} catch { warn('Browser storage is unavailable. Changes may last only for this session.'); }
function save() {
  try { localStorage.setItem(key, JSON.stringify(state)); }
  catch { warn('Your changes are visible here, but the browser could not save them.'); }
}
function progress() {
  document.querySelector('#progress').textContent = state.parts.filter(stage => stage === 'Ready').length + ' of 3 ready';
}
parts.forEach(([title, description, icon], index) => {
  const card = document.createElement('article');
  card.className = 'card';
  card.innerHTML = '<span class="icon" aria-hidden="true"></span><h3></h3><p></p><select></select>';
  card.querySelector('.icon').textContent = icon;
  card.querySelector('h3').textContent = title;
  card.querySelector('p').textContent = description;
  const select = card.querySelector('select');
  select.setAttribute('aria-label', title + ' status');
  stages.forEach(stage => select.add(new Option(stage, stage)));
  select.value = state.parts[index];
  select.onchange = () => { state.parts[index] = select.value; save(); progress(); };
  document.querySelector('#parts').append(card);
});
progress();
function drawTests() {
  const box = document.querySelector('#records');
  if (!state.tests.length) {
    box.innerHTML = '<div class="empty"><strong>No tests logged yet</strong><p>Log your first run to start comparing electrical output.</p></div>';
    return;
  }
  box.innerHTML = '<table><thead><tr><th>Date</th><th>Airfoil</th><th>Wind (m/s)</th><th>Load</th><th>Voltage (V)</th><th>Current (A)</th><th>DC power (W)</th></tr></thead><tbody></tbody></table>';
  const body = box.querySelector('tbody');
  for (const test of state.tests) {
    const row = body.insertRow();
    const watts = Number((test.volts * test.amps).toPrecision(5));
    for (const value of [test.date,test.design,test.wind,test.load,test.volts,test.amps,watts]) row.insertCell().textContent = value;
  }
}
drawTests();
const dialog = document.querySelector('dialog');
const form = document.querySelector('#entry');
document.querySelectorAll('.log').forEach(button => button.onclick = () => {
  const now = new Date();
  form.elements.date.value = new Date(now - now.getTimezoneOffset()*60000).toISOString().slice(0,10);
  dialog.showModal();
});
document.querySelector('#close').onclick = () => dialog.close();
form.onsubmit = event => {
  event.preventDefault();
  state.tests.unshift(Object.fromEntries(new FormData(form)));
  save(); drawTests(); dialog.close(); form.reset();
  document.querySelector('#tests').scrollIntoView();
};
// Orthographic concept illustration, fitted to the panel at each screen size.
const canvas = document.querySelector('canvas');
function drawRotor() {
  const w = canvas.clientWidth, h = canvas.clientHeight, ratio = window.devicePixelRatio || 1;
  canvas.width = w * ratio; canvas.height = h * ratio;
  const ctx = canvas.getContext('2d');
  const scale = Math.min(w/440,h/290);
  ctx.setTransform(scale*ratio,0,0,scale*ratio,w*ratio/2,h*ratio/2);
  function shape(path, fill, line='#b7e7d5') {
    const p = new Path2D(path);
    if (fill) { ctx.fillStyle = fill; ctx.fill(p); }
    ctx.strokeStyle = line; ctx.lineWidth = 1.3; ctx.stroke(p);
  }
  ctx.setLineDash([3,5]);
  ctx.beginPath();ctx.ellipse(-4,-31,98,88,-.27,0,2*Math.PI);ctx.strokeStyle='#709397';ctx.stroke();
  shape('M-145 -31H140 M-4 -134V110',null,'#709397');
  ctx.setLineDash([]);
  shape('M-57 102L15 85 64 102 -10 123Z','#477773');
  shape('M-57 102V108L-10 130 64 109V102L-10 123Z','#28565a');
  shape('M-5 99L1 -31 13 -33 15 100 6 104Z','#82ada0');
  shape('M6 104L6 -29 13 -33 15 100Z','#467873');
  shape('M-6 -44L20 -50Q34 -49 34 -34L12 -22 -5 -25Z','#507f79');
  ctx.save();ctx.translate(-5,-33);ctx.transform(1,-.16,.04,.86,0,0);
  for(let i=0;i<3;i++){
    ctx.rotate(2*Math.PI/3);
    shape('M-5 -7Q-16 -34 -7 -63L8 -106Q11 -109 10 -101L5 -58Q2 -28 6 -8Z','#acd4bc');
    shape('M-3 -8Q-8 -49 9 -103',null,'#648e81');
  }
  ctx.beginPath();ctx.arc(0,0,10,0,2*Math.PI);ctx.fillStyle='#45746b';ctx.fill();ctx.strokeStyle='#cef2cd';ctx.stroke();
  ctx.restore();
  ctx.font='12px Consolas, monospace';ctx.fillStyle='#b7d7cc';
  shape('M49 -3L77 -17H117',null,'#87afa8');ctx.fillText('Rotor',120,-14);
  shape('M-21 104H-77L-86 96H-112',null,'#87afa8');ctx.fillText('Base',-148,99);
}
new ResizeObserver(drawRotor).observe(canvas);
