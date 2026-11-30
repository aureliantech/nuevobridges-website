/* NuevoBridges — testimonial form: send in the background, thank in place.

   The form's `action` is a FormSubmit address (formsubmit.co/<email>),
   which emails each submission to that inbox. This script posts the same
   fields to FormSubmit's /ajax/ endpoint so the visitor stays on the page.

   If the background request fails or takes longer than TIMEOUT_MS, the
   form is posted the ordinary way instead (a full page navigation to
   FormSubmit, which then returns the visitor here with ?sent=1). If this
   script fails to load at all, the form still posts normally. */
(function () {
  var TIMEOUT_MS = 10000;

  var form = document.querySelector("[data-testimonial-form]");
  if (!form) return;

  var status = form.querySelector("[data-form-status]");
  var button = form.querySelector('[type="submit"]');
  var done = document.querySelector("[data-form-done]");
  var buttonLabel = button ? button.textContent : "";
  var sending = false;

  /* Returning from the ordinary-post fallback. */
  if (/[?&]sent=1(&|$)/.test(location.search)) {
    showDone();
    return;
  }

  if (!window.fetch) return;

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

  function showDone() {
    form.hidden = true;
    if (done) {
      done.hidden = false;
      done.focus();
    }
  }

  function track() {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event: "testimonial_submit", form_name: "testimonial" });
  }

  /* Ordinary form post. form.submit() does not fire the submit event, so
     this cannot loop back into the handler below. */
  function postNormally() {
    if (/^https?:$/.test(location.protocol)) {
      var next = document.createElement("input");
      next.type = "hidden";
      next.name = "_next";
      next.value = location.origin + location.pathname + "?sent=1#form";
      form.appendChild(next);
    }
    track();
    form.submit();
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
      form.reset();
      showDone();
      return;
    }
    delete data._honey;

    data.page = location.href;

    say("");
    setSending(true);

    var controller = window.AbortController ? new AbortController() : null;
    var settled = false;
    var timer = window.setTimeout(function () {
      if (settled) return;
      settled = true;
      if (controller) controller.abort();
      postNormally();
    }, TIMEOUT_MS);

    fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(data),
      signal: controller ? controller.signal : undefined
    })
      .then(function (res) {
        return res.json().catch(function () { return {}; }).then(function (body) {
          var ok = res.ok && String(body.success) !== "false";
          if (!ok) throw new Error(body.message || "Request failed (" + res.status + ")");
        });
      })
      .then(function () {
        if (settled) return;
        settled = true;
        window.clearTimeout(timer);
        setSending(false);
        form.reset();
        showDone();
        track();
      })
      .catch(function (err) {
        if (settled) return;
        settled = true;
        window.clearTimeout(timer);
        if (window.console) console.error("[testimonial-form] background send failed, posting normally:", err);
        postNormally();
      });
  });

  /* Restore the button if the visitor comes back with the Back button. */
  window.addEventListener("pageshow", function () {
    setSending(false);
  });
})();
