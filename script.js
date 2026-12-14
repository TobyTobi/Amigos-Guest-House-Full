// Amigos demo script. It fills the folio from the booking form and sends forms to WhatsApp.
(function () {
  var wa = document.body.dataset.wa;
  function naira(n) { return '₦' + n.toLocaleString('en-NG'); }
  function openWa(text) { window.open('https://wa.me/' + wa + '?text=' + encodeURIComponent(text), '_blank', 'noopener'); }

  var form = document.querySelector('form[data-wa]');
  var folio = document.querySelector('.folio');
  function nights() {
    var a = form.elements['Check-in'], b = form.elements['Check-out'];
    if (!a || !a.value || !b || !b.value) return 0;
    return Math.round((new Date(b.value) - new Date(a.value)) / 86400000);
  }
  function fill() {
    if (!folio) return;
    var room = form.elements['Room'];
    var opt = room.options[room.selectedIndex];
    var rate = Number(opt.dataset.rate || 0), n = Math.max(0, nights());
    var set = function (k, v) { folio.querySelector('[data-f="' + k + '"]').textContent = v; };
    set('room', opt.value || 'Not chosen');
    set('in', form.elements['Check-in'].value || '-');
    set('out', form.elements['Check-out'].value || '-');
    set('nights', n || '-');
    set('rate', rate ? naira(rate) : '-');
    set('guests', form.elements['Guests'].value || '-');
    set('total', rate && n ? naira(rate * n) : '₦0');
  }
  if (form) {
    var today = new Date().toISOString().slice(0, 10);
    ['Check-in', 'Check-out'].forEach(function (k) { if (form.elements[k]) form.elements[k].min = today; });
    form.addEventListener('input', fill);
    fill();
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var status = form.querySelector('.status');
      if (!form.reportValidity()) return;
      if (form.elements['Check-out'] && nights() < 1) {
        status.classList.add('err'); status.textContent = 'Check-out must be at least one day after check-in.';
        form.elements['Check-out'].focus(); return;
      }
      var lines = [form.dataset.wa];
      new FormData(form).forEach(function (v, k) { if (String(v).trim()) lines.push(k + ': ' + v); });
      if (folio) lines.push('Nights: ' + nights(), 'Sample total: ' + folio.querySelector('[data-f="total"]').textContent);
      openWa(lines.join('\n'));
      status.classList.remove('err');
      status.textContent = 'WhatsApp opened with your request. Press send there to finish.';
    });
  }
  document.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();
