/* NuevoBridges — testimonial form: send in the background, thank in place.

   The form's `action` is a FormSubmit address (formsubmit.co/<email>),
   which emails each submission to that inbox. This script posts the same
   fields to FormSubmit's /ajax/ endpoint so the visitor stays on the page.
   If the script fails to load, the form still posts normally. */
(function () {
  var form = document.querySelector("[data-testimonial-form]");
  if (!form || !window.fetch) return;

  var status = form.querySelector("[data-form-status]");
  var button = form.querySelector('[type="submit"]');
  var done = document.querySelector("[data-form-done]");
  var buttonLabel = button ? button.textContent : "";
  var sending = false;

  var endpoint = form.getAttribute("action").replace(
    /^https:\/\/formsubmit\.co\/(?!ajax\/)/,
    "https://formsubmit.co/ajax/"
  );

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

    /* A filled honeypot is a bot. Pretend it worked and send nothing. */
    if (data._honey) {
      finish();
      return;
    }
    delete data._honey;

    data.page = location.href;

    say("");
    setSending(true);

    fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(data)
    })
      .then(function (res) {
        return res.json().catch(function () { return {}; }).then(function (body) {
          var ok = res.ok && String(body.success) !== "false";
          if (!ok) throw new Error(body.message || "Request failed (" + res.status + ")");
        });
      })
      .then(finish)
      .catch(function (err) {
        if (window.console) console.error("[testimonial-form]", err);
        setSending(false);
        say("Sorry, that did not send. Please try again in a moment, or call the office.", true);
      });
  });

  function finish() {
    setSending(false);
    form.reset();
    form.hidden = true;
    if (done) {
      done.hidden = false;
      done.focus();
    }
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event: "testimonial_submit", form_name: "testimonial" });
  }
})();
