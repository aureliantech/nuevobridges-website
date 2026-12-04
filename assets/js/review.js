/* NuevoBridges — client review: click the quote to open more of her words */
(function () {
  document.querySelectorAll("[data-review]").forEach(function (q) {
    var shortEl = q.querySelector(".review-quote__short");
    var longEl = q.querySelector(".review-quote__long");
    if (!shortEl || !longEl) return;
    function toggle() {
      var open = q.getAttribute("aria-expanded") === "true";
      var h0 = q.offsetHeight;
      var show = open ? shortEl : longEl;
      var hide = open ? longEl : shortEl;
      q.style.height = h0 + "px";
      hide.hidden = true;
      show.hidden = false;
      show.classList.remove("is-opening");
      void show.offsetWidth;
      show.classList.add("is-opening");
      q.style.height = "auto";
      var h1 = q.offsetHeight;
      q.style.height = h0 + "px";
      requestAnimationFrame(function () {
        requestAnimationFrame(function () { q.style.height = h1 + "px"; });
      });
      q.addEventListener("transitionend", function done(e) {
        if (e.target !== q) return;
        q.style.height = "";
        q.removeEventListener("transitionend", done);
      });
      q.setAttribute("aria-expanded", String(!open));
      q.setAttribute("aria-label", open ? "Client review. Select to read more." : "Client review. Select to show less.");
    }
    q.addEventListener("click", toggle);
    q.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(); }
    });
  });
})();
