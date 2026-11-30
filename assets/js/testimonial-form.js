/* NuevoBridges — testimonial form: send in the background, thank in place.

   The form posts to Web3Forms (api.web3forms.com), which emails the
   submission to the inbox tied to the form's hidden `access_key`. This
   script sends the same fields in the background so the visitor stays on
   the page. If this script fails to load, the form still posts normally
   and Web3Forms shows its own confirmation page. */
(function () {
  var TIMEOUT_MS = 20000;
  var FAILED = "Sorry, that did not send. Please try again in a moment, or call the office.";
  var NOT_SET_UP = "Sorry, this form is not set up yet. Please call the office.";

  var form = document.querySelector("[data-testimonial-form]");
  if (!form || !window.fetch) return;

  var status = form.querySelector("[data-form-status]");
  var button = form.querySelector('[type="submit"]');
  var done = document.querySelector("[data-form-done]");
  var buttonLabel = button ? button.textContent : "";
  var sending = false;

  function say(message, isError) {
    if (!status) return;
    status.textContent = message;
    status.hidden = !message;
    status.classList.toggle("is-error", !!isError);
  }

  function setSending(on) {
    sending = on;
    if (!button) return;
    button.disabled = on;
    button.textContent = on ? "Sending…" : buttonLabel;
  }

  function showDone() {
    form.reset();
    form.hidden = true;
    if (done) {
      done.hidden = false;
      done.focus();
    }
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (sending) return;

    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    var data = {};
    new FormData(form).forEach(function (value, key) {
      data[key] = typeof value === "string" ? value.trim() : value;
    });

    if (!data.access_key || /YOUR_ACCESS_KEY/i.test(data.access_key)) {
      if (window.console) console.error("[testimonial-form] No Web3Forms access key set in the form's hidden access_key field.");
      say(NOT_SET_UP, true);
      return;
    }

    /* A ticked honeypot is a bot. Pretend it worked and send nothing. */
    if (data.botcheck) {
      showDone();
      return;
    }

    say("");
    setSending(true);

    var controller = window.AbortController ? new AbortController() : null;
    var timer = window.setTimeout(function () {
      if (controller) controller.abort();
    }, TIMEOUT_MS);

    fetch(form.getAttribute("action"), {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(data),
      signal: controller ? controller.signal : undefined
    })
      .then(function (res) {
        return res.json().catch(function () { return null; }).then(function (body) {
          var ok = res.ok && (!body || body.success !== false);
          if (ok) return;
          var detail = body && (body.message || (body.body && body.body.message) || body.error);
          throw new Error((detail || "Request failed") + " (" + res.status + ")");
        });
      })
      .then(function () {
        window.clearTimeout(timer);
        setSending(false);
        showDone();
        window.dataLayer = window.dataLayer || [];
        window.dataLayer.push({ event: "testimonial_submit", form_name: "testimonial" });
      })
      .catch(function (err) {
        window.clearTimeout(timer);
        if (window.console) console.error("[testimonial-form]", err);
        setSending(false);
        say(FAILED, true);
      });
  });
})();
