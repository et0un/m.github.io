(() => {
  'use strict';
  const lab = document.querySelector('[data-particle-lab]');
  if (!lab) return;
  const fields = [...lab.querySelectorAll('input[data-param]')];
  const canvases = [...lab.querySelectorAll('canvas')];
  const contexts = canvases.map(canvas => canvas.getContext('2d'));
  if (contexts.some(context => !context)) return;
  const width = 900, height = 540;
  const presets = {
    snow: {rate:60, life:3, speed:95, gravity:25, wind:0, spread:20, source:'line', direction:1},
    sparks: {rate:60, life:2, speed:235, gravity:155, wind:0, spread:55, source:'point', direction:-1},
    point: {rate:60, life:3, speed:95, gravity:25, wind:0, spread:20, source:'point', direction:1}
  };
  let preset = 'snow', running = false, inView = true, time = 8, previous = null, frame = 0;
  let current = {...presets[preset]};
  const play = lab.querySelector('[data-lab-play]');
  const counters = [...lab.querySelectorAll('[data-lab-count]')];
  const lastCounterUpdate = [0, 0];
  // Each emitted element has stable random values in both panels.
  const random = (index, salt) => {
    let value = Math.imul((index + 1) ^ salt, 0x45d9f3b);
    value = Math.imul(value ^ (value >>> 16), 0x45d9f3b);
    return ((value ^ (value >>> 16)) >>> 0) / 4294967296;
  };
  const format = (key, value) => (key === 'life' ? Number(value).toFixed(1) : String(Math.round(value))).replace('.', ',');
  function syncFields() {
    for (const field of fields) {
      const key = field.dataset.param;
      field.value = current[key];
      lab.querySelector(`[data-value="${key}"]`).textContent = format(key, current[key]);
    }
  }
  function draw(context, values, panel) {
    context.clearRect(0, 0, width, height);
    context.fillStyle = '#090e17';
    context.fillRect(0, 0, width, height);
    const sourceY = values.direction < 0 ? height * .78 : height * .13;
    const sourceSpan = values.source === 'line' ? width * .74 : 0;
    context.strokeStyle = '#57748f';
    context.setLineDash([6, 8]);
    context.lineWidth = 2;
    context.beginPath();
    if (sourceSpan) {
      context.moveTo((width - sourceSpan) / 2, sourceY);
      context.lineTo((width + sourceSpan) / 2, sourceY);
    } else {
      context.arc(width / 2, sourceY, 10, 0, Math.PI * 2);
    }
    context.stroke();
    context.setLineDash([]);
    context.font = '22px Arial, sans-serif';
    context.fillStyle = '#95abc1';
    context.fillText('Источник', 25, sourceY - 18);
    const first = Math.max(0, Math.floor((time - values.life) * values.rate) + 1);
    const last = Math.floor(time * values.rate);
    let living = 0, visible = 0;
    for (let index = first; index <= last; index++) {
      const born = index / values.rate;
      const age = time - born;
      if (age < 0 || age >= values.life) continue;
      living++;
      const angle = (random(index, 157) * 2 - 1) * values.spread * Math.PI / 180;
      const speed = values.speed * (.85 + random(index, 617) * .3);
      const x0 = width / 2 + (random(index, 971) - .5) * sourceSpan;
      const vx = Math.sin(angle) * speed + values.wind;
      const vy = values.direction * Math.cos(angle) * speed;
      const x = x0 + vx * age;
      const y = sourceY + vy * age + .5 * values.gravity * age * age;
      if (x < -15 || x > width + 15 || y < -15 || y > height + 15) continue;
      visible++;
      const normalizedAge = age / values.life;
      const opacity = Math.min(1, age / .06, (1 - normalizedAge) / .25);
      const radius = 3 + random(index, 109) * 3.5;
      context.fillStyle = values.direction < 0 ? `rgba(255,157,92,${opacity})` : `rgba(204,237,255,${opacity})`;
      context.beginPath();context.arc(x, y, radius, 0, Math.PI * 2);context.fill();
    }
    const text = `Живых: ${living} · В кадре: ${visible} · Рождение × жизнь ≈ ${Math.round(values.rate * values.life)}`;
    const now = performance.now();
    if ((!running || now - lastCounterUpdate[panel] > 250) && counters[panel].textContent !== text) {
      counters[panel].textContent = text;
      lastCounterUpdate[panel] = now;
    }
  }
  function render() {
    draw(contexts[0], presets[preset], 0);
    draw(contexts[1], current, 1);
  }
  function tick(timestamp) {
    frame = 0;
    if (!running || !inView || document.hidden) { previous = null; return; }
    if (previous !== null) time += Math.min((timestamp - previous) / 1000, .08);
    previous = timestamp;
    render();
    frame = requestAnimationFrame(tick);
  }
  function schedule() {
    if (!frame && running && inView && !document.hidden) frame = requestAnimationFrame(tick);
  }
  function setRunning(value) {
    running = value; previous = null;
    play.textContent = running ? 'Пауза' : 'Запустить';
    play.setAttribute('aria-pressed', String(running));
    if (!running && frame) { cancelAnimationFrame(frame); frame = 0; }
    schedule();
  }
  for (const field of fields) field.addEventListener('input', () => {
    current[field.dataset.param] = Number(field.value);
    lab.querySelector(`[data-value="${field.dataset.param}"]`).textContent = format(field.dataset.param, field.value);
    render();
  });
  for (const button of lab.querySelectorAll('[data-preset]')) button.addEventListener('click', () => {
    preset = button.dataset.preset;
    current = {...presets[preset]};time = 8;previous = null;
    for (const other of lab.querySelectorAll('[data-preset]')) other.setAttribute('aria-pressed', String(other === button));
    syncFields();render();
  });
  play.addEventListener('click', () => setRunning(!running));
  lab.querySelector('[data-lab-reset]').addEventListener('click', () => {
    current = {...presets[preset]};time = 8;previous = null;syncFields();render();
  });
  document.addEventListener('visibilitychange', () => {previous = null;schedule();});
  if ('IntersectionObserver' in window) new IntersectionObserver(entries => {
    inView = entries[0].isIntersecting;previous = null;schedule();
  }, {rootMargin:'100px'}).observe(lab);
  canvases.forEach(canvas => {canvas.width = width;canvas.height = height;});
  syncFields();render();
})();
