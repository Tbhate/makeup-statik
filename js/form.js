// Contact form: sends via Web3Forms (no redirect, no captcha page).
// If JS fails, the plain HTML POST in the <form> still works as a fallback.
(function () {
  var form = document.getElementById("telegramForm");
  var statusEl = document.getElementById("status");
  if (!form || !statusEl) return;

  var lang = (document.documentElement.lang || "en").slice(0, 2);
  var T = {
    en: {
      sending: "Sending...",
      ok: "Thank you! Your message has been sent.",
      fail: "Could not send. Please message me on",
    },
    de: {
      sending: "Wird gesendet...",
      ok: "Danke! Ihre Nachricht wurde gesendet.",
      fail: "Senden fehlgeschlagen. Bitte schreiben Sie mir auf",
    },
    es: {
      sending: "Enviando...",
      ok: "¡Gracias! Tu mensaje ha sido enviado.",
      fail: "No se pudo enviar. Escríbeme por",
    },
  };
  var t = T[lang] || T.en;
  var ENDPOINT = "https://api.web3forms.com/submit";

  function showText(text) {
    statusEl.textContent = text;
  }

  function link(href, label) {
    var a = document.createElement("a");
    a.href = href;
    a.target = "_blank";
    a.rel = "noopener";
    a.textContent = label;
    return a;
  }

  function showFail() {
    statusEl.textContent = t.fail + " ";
    statusEl.appendChild(link("https://wa.me/380933077525", "WhatsApp"));
    statusEl.appendChild(document.createTextNode(" / "));
    statusEl.appendChild(link("https://t.me/Katilowa", "Telegram"));
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var btn = form.querySelector('button[type="submit"]');
    if (btn) btn.disabled = true;
    showText(t.sending);

    var data = {};
    new FormData(form).forEach(function (value, key) {
      data[key] = value;
    });

    var ctrl = new AbortController();
    var timer = setTimeout(function () {
      ctrl.abort();
    }, 15000);

    fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(data),
      signal: ctrl.signal,
    })
      .then(function (r) {
        return r.json().then(function (j) {
          return { ok: r.ok, body: j };
        });
      })
      .then(function (res) {
        if (res.ok && res.body && res.body.success === true) {
          showText(t.ok);
          form.reset();
        } else {
          showFail();
        }
      })
      .catch(function () {
        showFail();
      })
      .then(function () {
        clearTimeout(timer);
        if (btn) btn.disabled = false;
      });
  });
})();
