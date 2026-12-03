// SecureStream browser demo (no backend): connect/disconnect only flips local state.
(function () {
  var connected = false;
  var since = 0;
  var timer = null;
  var status = document.createElement('p');
  status.id = 'vpn-status';
  status.textContent = 'Disconnected.';
  document.querySelector('.container').appendChild(status);
  var note = document.createElement('p');
  note.textContent = 'Demo build: no VPN server is contacted.';
  document.querySelector('.container').appendChild(note);

  function paint() {
    if (!connected) {
      status.textContent = 'Disconnected.';
      return;
    }
    var s = Math.floor((Date.now() - since) / 1000);
    status.textContent = 'Connected for ' + s + 's (simulated).';
  }

  document.getElementById('connect-btn').addEventListener('click', function () {
    if (connected) return;
    connected = true;
    since = Date.now();
    paint();
    timer = setInterval(paint, 1000);
  });

  document.getElementById('disconnect-btn').addEventListener('click', function () {
    if (!connected) return;
    connected = false;
    if (timer) clearInterval(timer);
    paint();
  });
})();
