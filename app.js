(function () {
  "use strict";

  var DOSE_MESSAGES = [
    "Feeling full of content already.",
    "The urge to refresh is fading, like a notification you decided to ignore.",
    "You have noticed there is a window in the room. It has a view.",
    "Remarkably calm. A paper book is starting to look interesting.",
    "Fully satisfied. The feed can carry on without you. It will."
  ];

  var ACTIVITIES = [
    "Play a few chords on the ukulele, slowly, and let one ring out.",
    "Read a Psalm out loud, the old-fashioned way, from paper.",
    "Call a friend and ask how their week actually went.",
    "Take a walk and count birds instead of likes.",
    "Make a cup of tea and watch it steep. It is more dramatic than it sounds.",
    "Write a note by hand to someone who still opens envelopes."
  ];

  var page = document.getElementById("page");
  var questions = Array.prototype.slice.call(document.querySelectorAll("select[data-question]"));
  var doseBtn = document.getElementById("dose-btn");
  var doseLabel = document.getElementById("dose-label");
  var resetDosesBtn = document.getElementById("reset-doses");
  var pen = document.getElementById("pen");
  var scoreBlock = document.getElementById("score-block");
  var scoreText = document.getElementById("score-text");
  var cravingFill = document.getElementById("craving-fill");
  var cravingMeter = document.getElementById("craving-meter");
  var afterDose = document.getElementById("after-dose");
  var dosage = document.getElementById("dosage");
  var doseFollow = document.getElementById("dose-follow");
  var doseMessage = document.getElementById("dose-message");
  var activities = document.getElementById("activities");
  var clock = document.getElementById("clock");
  var timerFill = document.getElementById("timer-fill");
  var timerMeter = document.getElementById("timer-meter");
  var timerStart = document.getElementById("timer-start");
  var timerStartLabel = document.getElementById("timer-start-label");
  var timerPause = document.getElementById("timer-pause");
  var timerReset = document.getElementById("timer-reset");
  var timerStatus = document.getElementById("timer-status");

  var state = {
    doses: 0,
    minutes: 5,
    remainingMs: 5 * 60 * 1000,
    running: false,
    finished: false,
    endsAt: 0,
    timerId: 0,
    tookTimer: 0
  };

  function cravingLabel(score) {
    if (score < 25) return "Mild peckishness for posts";
    if (score < 50) return "Snacky for scrolling";
    if (score < 75) return "Hungry for headlines";
    return "Ravenous for refreshes";
  }

  function jokeDose(score) {
    if (score < 25) return "A thimble of Logoffatide, taken with a glass of water and a walk";
    if (score < 50) return "Half a pen of Logoffatide, once a week, with ukulele practice";
    if (score < 75) return "One full pen of Logoffatide, weekly, plus a paper book at bedtime";
    return "One full pen of Logoffatide, weekly, and the phone sleeps in another room";
  }

  function setText(el, text) {
    if (el.textContent !== text) el.textContent = text;
  }

  function scoreState() {
    var points = 0;
    var max = 0;
    var answered = 0;
    questions.forEach(function (select) {
      var localMax = 0;
      Array.prototype.forEach.call(select.options, function (opt) {
        if (!opt.value) return;
        localMax = Math.max(localMax, Number(opt.dataset.points));
      });
      max += localMax;
      if (select.value) {
        answered += 1;
        var chosen = select.options[select.selectedIndex];
        points += Number(chosen.dataset.points);
      }
    });
    var baseScore = max === 0 ? 0 : Math.round((points / max) * 100);
    var craving = Math.max(0, baseScore - state.doses * 20);
    return { answered: answered, total: questions.length, baseScore: baseScore, craving: craving };
  }

  function renderScore() {
    var result = scoreState();
    if (result.answered === 0) {
      scoreBlock.hidden = true;
      return;
    }
    scoreBlock.hidden = false;
    var text = result.answered < result.total
      ? "Craving so far, from " + result.answered + " of " + result.total + " questions: " + result.baseScore + " out of 100."
      : "Craving score: " + result.baseScore + " out of 100. " + cravingLabel(result.baseScore) + ".";
    setText(scoreText, text);
    cravingFill.style.width = result.craving + "%";
    cravingMeter.setAttribute("aria-valuenow", String(result.craving));
    cravingMeter.setAttribute("aria-valuetext", result.craving + " out of 100");
    if (state.doses > 0) {
      afterDose.hidden = false;
      var word = state.doses === 1 ? "one dose" : state.doses + " doses";
      setText(afterDose, "After " + word + " of Logoffatide: " + result.craving + " out of 100.");
    } else {
      afterDose.hidden = true;
    }
    if (result.answered === result.total) {
      dosage.hidden = false;
      setText(dosage, "Suggested joke dosage: " + jokeDose(result.baseScore) + ".");
    } else {
      dosage.hidden = true;
    }
  }

  function renderDose() {
    setText(doseLabel, state.doses === 0 ? "Take dose" : "Take another dose");
    resetDosesBtn.hidden = state.doses === 0;
    if (state.doses <= 0) {
      doseFollow.hidden = true;
      return;
    }
    doseFollow.hidden = false;
    var idx = Math.min(state.doses, DOSE_MESSAGES.length) - 1;
    setText(doseMessage, DOSE_MESSAGES[idx]);
    var count = Math.min(2 + state.doses, ACTIVITIES.length);
    var items = ACTIVITIES.slice(0, count).map(function (text) {
      var li = document.createElement("li");
      li.textContent = text;
      return li;
    });
    activities.replaceChildren.apply(activities, items);
  }

  function renderCalm() {
    var calm = Math.min(state.doses, 4) / 4;
    var sat = 1 - calm * 0.85;
    page.style.filter = "saturate(" + sat.toFixed(2) + ")";
  }

  function formatClock(ms) {
    var total = Math.ceil(ms / 1000 - 1e-9);
    if (total < 0) total = 0;
    var mm = Math.floor(total / 60);
    var ss = total % 60;
    return String(mm) + ":" + (ss < 10 ? "0" : "") + String(ss);
  }

  function renderTimer() {
    var total = state.minutes * 60 * 1000;
    var progress = total > 0 ? 1 - state.remainingMs / total : 0;
    if (progress < 0) progress = 0;
    if (progress > 1) progress = 1;
    setText(clock, formatClock(state.remainingMs));
    timerFill.style.width = (progress * 100).toFixed(2) + "%";
    timerMeter.setAttribute("aria-valuenow", String(Math.round(progress * 100)));
    timerMeter.setAttribute("aria-valuetext", formatClock(state.remainingMs) + " remaining");
    var canStart = !state.running && state.remainingMs > 0;
    timerStart.hidden = !canStart;
    timerPause.hidden = !state.running;
    var resume = state.remainingMs < total - 400;
    setText(timerStartLabel, resume ? "Resume" : "Start");
    var status = "";
    if (state.finished) status = "Time is up. You made it. Somewhere, a ukulele is waiting patiently.";
    else if (state.running) status = "Still going. The notifications will keep. They always do.";
    setText(timerStatus, status);
  }

  function stopTick() {
    if (state.timerId) {
      clearInterval(state.timerId);
      state.timerId = 0;
    }
  }

  function tick() {
    if (!state.running) return;
    state.remainingMs = Math.max(0, state.endsAt - Date.now());
    if (state.remainingMs <= 0) {
      state.remainingMs = 0;
      state.running = false;
      state.finished = true;
      stopTick();
    }
    renderTimer();
  }

  function startTimer() {
    if (state.remainingMs <= 0 || state.running) return;
    state.finished = false;
    state.running = true;
    state.endsAt = Date.now() + state.remainingMs;
    if (!state.timerId) state.timerId = setInterval(tick, 200);
    renderTimer();
  }

  function pauseTimer() {
    if (!state.running) return;
    state.remainingMs = Math.max(0, state.endsAt - Date.now());
    state.running = false;
    stopTick();
    renderTimer();
  }

  function resetTimer() {
    state.running = false;
    state.finished = false;
    state.remainingMs = state.minutes * 60 * 1000;
    stopTick();
    renderTimer();
  }

  function chooseMinutes(value) {
    state.minutes = Number(value);
    state.running = false;
    state.finished = false;
    state.remainingMs = state.minutes * 60 * 1000;
    stopTick();
    renderTimer();
  }

  function takeDose() {
    state.doses += 1;
    pen.classList.add("just-took");
    doseBtn.classList.add("just-took");
    clearTimeout(state.tookTimer);
    state.tookTimer = setTimeout(function () {
      pen.classList.remove("just-took");
      doseBtn.classList.remove("just-took");
    }, 900);
    renderDose();
    renderScore();
    renderCalm();
  }

  function resetDoses() {
    state.doses = 0;
    pen.classList.remove("just-took");
    doseBtn.classList.remove("just-took");
    renderDose();
    renderScore();
    renderCalm();
  }

  questions.forEach(function (select) {
    select.classList.toggle("is-empty", !select.value);
    select.addEventListener("change", function () {
      select.classList.toggle("is-empty", !select.value);
      renderScore();
    });
  });

  doseBtn.addEventListener("click", takeDose);
  resetDosesBtn.addEventListener("click", resetDoses);
  timerStart.addEventListener("click", startTimer);
  timerPause.addEventListener("click", pauseTimer);
  timerReset.addEventListener("click", resetTimer);

  Array.prototype.forEach.call(document.querySelectorAll('input[name="minutes"]'), function (radio) {
    radio.addEventListener("change", function () {
      if (radio.checked) chooseMinutes(radio.value);
    });
  });

  var sections = Array.prototype.slice.call(document.querySelectorAll("main section"));
  var tocLinks = {};
  Array.prototype.forEach.call(document.querySelectorAll(".toc a"), function (link) {
    tocLinks[link.getAttribute("href").slice(1)] = link;
  });
  if ("IntersectionObserver" in window) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        Object.keys(tocLinks).forEach(function (id) {
          tocLinks[id].removeAttribute("aria-current");
        });
        if (tocLinks[entry.target.id]) tocLinks[entry.target.id].setAttribute("aria-current", "true");
      });
    }, { rootMargin: "-20% 0px -55% 0px", threshold: 0.01 });
    sections.forEach(function (section) { observer.observe(section); });
  }

  document.addEventListener("visibilitychange", function () {
    if (state.running) tick();
  });
  window.addEventListener("focus", function () {
    if (state.running) tick();
  });

  renderScore();
  renderDose();
  renderCalm();
  renderTimer();
})();
