/* SPAZIO CORPO · sito v8 · script condiviso, senza librerie.
   Tutto ciò che fa è un miglioramento: senza JavaScript la pagina funziona lo stesso. */
(function () {
  'use strict';
  var doc = document.documentElement;
  doc.classList.add('js');

  document.addEventListener('DOMContentLoaded', function () {
    var nav = document.querySelector('.nav');

    /* menu su telefono: un pulsante apre e chiude le voci, Esc chiude */
    var btn = document.querySelector('.nav-menu-btn');
    if (nav && btn) {
      btn.hidden = false;
      var chiudi = function () {
        nav.classList.remove('aperta');
        btn.setAttribute('aria-expanded', 'false');
        btn.textContent = btn.getAttribute('data-apri');
      };
      btn.addEventListener('click', function () {
        var aperta = nav.classList.toggle('aperta');
        btn.setAttribute('aria-expanded', aperta ? 'true' : 'false');
        btn.textContent = btn.getAttribute(aperta ? 'data-chiudi' : 'data-apri');
      });
      nav.querySelectorAll('.nav-voci a').forEach(function (a) { a.addEventListener('click', chiudi); });
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && nav.classList.contains('aperta')) { chiudi(); btn.focus(); }
      });
    }

    /* barra: linea sottile quando si scorre; in home il logo piccolo compare quando la testata esce */
    var testata = document.querySelector('.testata');
    if (nav && 'IntersectionObserver' in window) {
      if (testata) {
        new IntersectionObserver(function (voci) {
          nav.classList.toggle('con-logo', !voci[0].isIntersecting);
        }, { rootMargin: '-' + (nav.offsetHeight || 64) + 'px 0px 0px 0px' }).observe(testata);
      } else {
        nav.classList.add('con-logo');
      }
      var segno = document.createElement('div');
      segno.setAttribute('aria-hidden', 'true');
      segno.style.cssText = 'position:absolute;top:0;left:0;width:1px;height:8px;pointer-events:none';
      document.body.prepend(segno);
      new IntersectionObserver(function (voci) {
        nav.classList.toggle('staccata', !voci[0].isIntersecting);
      }).observe(segno);
    } else if (nav) {
      nav.classList.add('con-logo');
    }

  });

  /* form candidatura trainer: invia al Google Form di Daniela senza lasciare la pagina.
     Senza JavaScript il form si invia lo stesso e si apre la pagina di conferma di Google. */
  document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('.form-v9').forEach(function (form) {
      form.noValidate = true;
      var esito = form.querySelector('.form-esito');
      var invia = form.querySelector('button[type=submit]');
      var testoInvia = invia.textContent;
      var msg = function (sel) { return form.querySelector(sel).innerHTML; };
      var segna = function () {
        var primo = null;
        form.querySelectorAll('.campo').forEach(function (c) {
          var els = c.querySelectorAll('input,textarea');
          var ok = Array.prototype.every.call(els, function (el) { return el.checkValidity(); });
          var target = c.tagName === 'FIELDSET' || c.classList.contains('consenso') ? c : els[0];
          var nota = c.querySelector('.errore-campo');
          if (ok) { target.removeAttribute('aria-invalid'); if (nota) nota.remove(); }
          else {
            target.setAttribute('aria-invalid', 'true'); if (!primo) primo = els[0];
            if (!nota) {
              nota = document.createElement('span'); nota.className = 'errore-campo';
              nota.id = 'err-' + (els[0].id || els[0].name.replace(/\W/g, ''));
              nota.textContent = form.getAttribute('data-obbl'); c.appendChild(nota);
              Array.prototype.forEach.call(els, function (el) { el.setAttribute('aria-describedby', nota.id); });
            }
          }
        });
        return primo;
      };
      form.addEventListener('change', function () { if (form.querySelector('[aria-invalid]')) segna(); });
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var primo = segna();
        if (primo) { esito.textContent = form.getAttribute('data-campi'); primo.focus(); return; }
        var dati = new FormData(form);
        form.querySelectorAll('input[data-data]').forEach(function (el) {
          var p = el.value.split('-'), n = 'entry.' + el.getAttribute('data-data');
          dati.delete(n);
          if (p.length === 3) { dati.append(n + '_year', p[0]); dati.append(n + '_month', String(+p[1])); dati.append(n + '_day', String(+p[2])); }
        });
        form.querySelectorAll('input[name$=".other_option_response"]').forEach(function (el) {
          var base = el.name.replace('.other_option_response', '');
          var scelto = form.querySelector('input[name="' + base + '"]:checked');
          if (el.value.trim() && !scelto) { dati.set(base, '__other_option__'); }
          else if (!scelto || scelto.value !== '__other_option__') { dati.delete(el.name); }
        });
        invia.disabled = true; invia.textContent = form.getAttribute('data-invio');
        fetch(form.action, { method: 'POST', mode: 'no-cors', body: new URLSearchParams(dati) })
          .then(function () {
            form.classList.add('inviato'); esito.innerHTML = msg('.msg-ok'); esito.focus();
          })
          .catch(function () {
            invia.disabled = false; invia.textContent = testoInvia; esito.innerHTML = msg('.msg-err');
          });
      });
    });
  });
})();
