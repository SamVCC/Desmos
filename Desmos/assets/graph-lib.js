// Offline simple graph engine
window.Graph = (function () {
  let ctx, canvas, w, h, scale = 50, offsetX = 0, offsetY = 0;
  let dragging = false, lastX = 0, lastY = 0;

  function init(c) {
    canvas = c;
    ctx = c.getContext('2d');
    resize();
    window.addEventListener('resize', resize);
    canvas.addEventListener('mousedown', startDrag);
    canvas.addEventListener('mouseup', stopDrag);
    canvas.addEventListener('mouseleave', stopDrag);
    canvas.addEventListener('mousemove', drag);
    canvas.addEventListener('wheel', zoom);
    draw();
  }

  function resize() {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
    draw();
  }

  function worldToScreen(x, y) {
    return [w / 2 + (x + offsetX) * scale, h / 2 - (y + offsetY) * scale];
  }

  function drawGrid() {
    ctx.strokeStyle = getComputedStyle(document.body).getPropertyValue('--grid');
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = -w / 2; x < w / 2; x += scale) {
      ctx.moveTo(x + w / 2, 0);
      ctx.lineTo(x + w / 2, h);
    }
    for (let y = -h / 2; y < h / 2; y += scale) {
      ctx.moveTo(0, y + h / 2);
      ctx.lineTo(w, y + h / 2);
    }
    ctx.stroke();

    // axes
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, h / 2 - offsetY * scale);
    ctx.lineTo(w, h / 2 - offsetY * scale);
    ctx.moveTo(w / 2 + offsetX * scale, 0);
    ctx.lineTo(w / 2 + offsetX * scale, h);
    ctx.stroke();
  }

  function plot(func) {
    ctx.strokeStyle = '#3b82f6';
    ctx.lineWidth = 2;
    ctx.beginPath();
    let started = false;
    for (let px = -w / 2; px < w / 2; px++) {
      const x = (px / scale) - offsetX;
      let y;
      try {
        y = func(x);
      } catch {
        continue;
      }
      const [sx, sy] = worldToScreen(x, y);
      if (!started) {
        ctx.moveTo(sx, sy);
        started = true;
      } else {
        ctx.lineTo(sx, sy);
      }
    }
    ctx.stroke();
  }

  function draw() {
    ctx.fillStyle = getComputedStyle(document.body).getPropertyValue('--bg');
    ctx.fillRect(0, 0, w, h);
    drawGrid();
    plot(x => Math.sin(x));
    plot(x => 0.1 * x * x);
  }

  function startDrag(e) {
    dragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
  }

  function stopDrag() {
    dragging = false;
  }

  function drag(e) {
    if (!dragging) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    offsetX += dx / scale;
    offsetY -= dy / scale;
    lastX = e.clientX;
    lastY = e.clientY;
    draw();
  }

  function zoom(e) {
    const delta = Math.sign(e.deltaY);
    if (delta < 0) scale *= 1.1;
    else scale /= 1.1;
    draw();
  }

  function reset() {
    scale = 50;
    offsetX = 0;
    offsetY = 0;
    draw();
  }

  return { init, reset };
})();
