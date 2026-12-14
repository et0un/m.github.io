(function () {
  'use strict';
  document.querySelectorAll('[data-logo-youtube],[data-logo-mux],[data-logo-vimeo]').forEach(function (button) {
    button.addEventListener('click', function () {
      var frame = document.createElement('iframe');
      var youtube = button.getAttribute('data-logo-youtube');
      var mux = button.getAttribute('data-logo-mux');
      frame.src = youtube ? 'https://www.youtube-nocookie.com/embed/' + youtube + '?autoplay=1'
        : mux ? 'https://player.mux.com/' + mux
        : 'https://player.vimeo.com/video/' + button.getAttribute('data-logo-vimeo') + '?autoplay=1&dnt=1';
      frame.title = button.textContent.trim();
      frame.allow = 'autoplay; fullscreen; picture-in-picture; encrypted-media';
      frame.allowFullscreen = true;
      frame.referrerPolicy = 'strict-origin-when-cross-origin';
      button.replaceWith(frame);
    });
  });
  var slider = document.getElementById('logoDemoTime');
  var play = document.getElementById('logoDemoPlay');
  var output = document.getElementById('logoDemoFrame');
  if (!slider || !play || !output) return;
  var bars = document.querySelectorAll('[data-build-bar]');
  var word = document.querySelector('[data-build-word]');
  var mask = document.getElementById('ritmRevealMask');
  var heights = [72, 120, 96];
  var request = null;
  function ease(t) { t = Math.max(0, Math.min(1, t)); return 1 - Math.pow(1 - t, 3); }
  function render(frame) {
    bars.forEach(function (bar, i) {
      var height = heights[i] * ease((frame - i * 6) / 12);
      bar.setAttribute('height', height);
      bar.setAttribute('y', 210 - height);
    });
    word.setAttribute('opacity', ease((frame - 24) / 8));
    mask.setAttribute('width', 370 * ease(frame / 32));
    slider.value = frame;
    output.textContent = 'Кадр ' + frame + ' / 74';
  }
  function stop() {
    if (request !== null) cancelAnimationFrame(request);
    request = null;
    play.textContent = 'Воспроизвести';
    output.setAttribute('aria-live', 'polite');
  }
  slider.addEventListener('input', function () { stop(); render(Number(slider.value)); });
  play.addEventListener('click', function () {
    if (request !== null) { stop(); return; }
    var started = performance.now();
    play.textContent = 'Пауза';
    output.setAttribute('aria-live', 'off');
    render(0);
    function tick(now) {
      var frame = Math.min(74, Math.floor((now - started) / 40));
      render(frame);
      if (now - started >= 3000) { stop(); return; }
      request = requestAnimationFrame(tick);
    }
    request = requestAnimationFrame(tick);
  });
  render(Number(slider.value));
})();
