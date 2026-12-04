/* Jalaj Kamat — site behaviour
   No dependencies. Everything degrades without JS. */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ── Year ───────────────────────────────────────────────── */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ── Hero: the agent run ────────────────────────────────── */
  var run = document.getElementById("run");
  var lines = run ? Array.prototype.slice.call(run.querySelectorAll(".run__line")) : [];
  var cmd = run ? run.querySelector(".run__cmd") : null;
  var statusEl = document.getElementById("run-status");
  var replay = document.getElementById("run-replay");
  var timers = [];
  var hasRun = false;
  var cmdText = cmd ? cmd.textContent : "";

  function clearTimers() {
    timers.forEach(clearTimeout);
    timers = [];
  }

  function later(fn, ms) {
    timers.push(setTimeout(fn, ms));
  }

  function settle() {
    clearTimers();
    lines.forEach(function (line) { line.classList.add("is-shown"); });
    if (cmd) cmd.textContent = cmdText;
    if (statusEl) {
      statusEl.textContent = "done";
      statusEl.setAttribute("data-state", "done");
    }
  }

  function play() {
    if (!run || !lines.length) return;
    clearTimers();
    hasRun = true;

    if (reduceMotion) {
      settle();
      return;
    }

    run.classList.add("is-armed");
    lines.forEach(function (line) { line.classList.remove("is-shown"); });
    if (cmd) cmd.textContent = "";
    if (statusEl) {
      statusEl.textContent = "running";
      statusEl.setAttribute("data-state", "running");
    }

    later(function () { lines[0].classList.add("is-shown"); }, 120);

    var i = 0;
    (function typeChar() {
      if (!cmd) return;
      i += 1;
      cmd.textContent = cmdText.slice(0, i);
      if (i < cmdText.length) {
        later(typeChar, 15 + Math.random() * 14);
      } else {
        later(function () { lines[1] && lines[1].classList.add("is-shown"); }, 160);
        later(function () { lines[2] && lines[2].classList.add("is-shown"); }, 430);
        later(function () { lines[3] && lines[3].classList.add("is-shown"); }, 700);
        later(function () { lines[4] && lines[4].classList.add("is-shown"); }, 970);
        later(function () {
          if (statusEl) {
            statusEl.textContent = "done";
            statusEl.setAttribute("data-state", "done");
          }
        }, 1180);
      }
    })();
  }

  if (run && lines.length) {
    lines.forEach(function (line) { line.classList.remove("is-shown"); });
    if (reduceMotion) {
      settle();
    } else {
      run.classList.add("is-armed");
      if (statusEl) {
        statusEl.textContent = "ready";
        statusEl.setAttribute("data-state", "idle");
      }
      if ("IntersectionObserver" in window) {
        var io = new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting && !hasRun) {
              play();
              io.disconnect();
            }
          });
        }, { threshold: 0.35 });
        io.observe(run);
      } else {
        later(play, 300);
      }
    }

    if (replay) {
      replay.addEventListener("click", function () {
        if (reduceMotion) { settle(); return; }
        play();
      });
    }
  }

  /* ── Booking dialog ─────────────────────────────────────── */
  var dialog = document.getElementById("book-dialog");
  var form = document.getElementById("book-form");
  var done = document.getElementById("book-done");
  var doneText = document.getElementById("book-done-text");
  var errorEl = document.getElementById("form-error");
  var nameField = document.getElementById("f-name");
  var emailField = document.getElementById("f-email");

  if (dialog) {
    var openDialog = function (event) {
      if (event) event.preventDefault();
      if (typeof dialog.showModal !== "function") {
        window.location.href = "mailto:hello@jalajkamat.com?subject=15-minute%20call";
        return;
      }
      if (form) form.hidden = false;
      if (done) done.hidden = true;
      if (errorEl) errorEl.hidden = true;
      dialog.showModal();
      if (nameField) {
        setTimeout(function () { nameField.focus(); }, 60);
      }
    };

    document.querySelectorAll("[data-book]").forEach(function (trigger) {
      trigger.addEventListener("click", openDialog);
    });

    document.querySelectorAll("[data-close]").forEach(function (btn) {
      btn.addEventListener("click", function () { dialog.close(); });
    });

    /* click on the backdrop closes */
    dialog.addEventListener("click", function (event) {
      if (event.target === dialog) dialog.close();
    });

    if (form) {
      form.addEventListener("submit", function (event) {
        event.preventDefault();
        var name = nameField ? nameField.value.trim() : "";
        var email = emailField ? emailField.value.trim() : "";
        var validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
        var slotEl = form.querySelector('input[name="slot"]:checked');
        var slot = slotEl ? slotEl.value : "a time that suits you";

        if (!name || !validEmail) {
          if (errorEl) {
            errorEl.textContent = !name
              ? "Add your name so I know who I'm talking to."
              : "That email doesn't look right. Check it and try again.";
            errorEl.hidden = false;
            errorEl.focus && errorEl.focus();
          }
          if (!name && nameField) nameField.focus();
          else if (!validEmail && emailField) emailField.focus();
          return;
        }

        if (errorEl) errorEl.hidden = true;
        if (doneText) {
          doneText.textContent = slot + " — I'll confirm by email at " + email + " within a day.";
        }
        if (form) form.hidden = true;
        if (done) {
          done.hidden = false;
          var closeBtn = done.querySelector("[data-close]");
          if (closeBtn) closeBtn.focus();
        }
      });
    }

    /* Reset when reopened after a successful request */
    dialog.addEventListener("close", function () {
      if (form) {
        form.reset();
        form.hidden = false;
      }
      if (done) done.hidden = true;
      if (errorEl) errorEl.hidden = true;
    });
  }
})();
