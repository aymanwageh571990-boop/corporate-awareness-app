(function () {
  'use strict';
  function pct(a, b) { return b === 0 ? 0 : Math.round(a / b * 100); }

  function build(holder, QS) {
    if (!QS.length) return;
    var answers = {};
    var cursor = 0;

    holder.innerHTML =
      '<div class="qstats"></div>' +
      '<div class="qcard">' +
        '<p class="qhead"></p>' +
        '<p class="qtext"></p>' +
        '<div class="qopts"></div>' +
        '<div class="qfb" hidden></div>' +
        '<div class="qacts"><button type="button" class="qbtn next" hidden>السؤال اللي بعده</button><button type="button" class="qbtn ghost reset">إعادة الاختبار</button></div>' +
      '</div>';

    var statsEl = holder.querySelector('.qstats');
    var headEl = holder.querySelector('.qhead');
    var textEl = holder.querySelector('.qtext');
    var optsEl = holder.querySelector('.qopts');
    var fbEl = holder.querySelector('.qfb');
    var nextBtn = holder.querySelector('.next');
    var resetBtn = holder.querySelector('.reset');

    function renderStats() {
      var done = 0, right = 0;
      Object.keys(answers).forEach(function (k) {
        done++;
        if (answers[k] === QS[Number(k)].a) right++;
      });
      statsEl.innerHTML = '<span>أجبت <b>' + done + '</b> من <b>' + QS.length + '</b></span>' +
        '<span>صح <b>' + right + '</b></span>' +
        '<span>النسبة <b>' + pct(right, done) + '٪</b></span>';
    }

    function renderQ() {
      if (cursor >= QS.length) cursor = QS.length - 1;
      if (cursor < 0) cursor = 0;
      var q = QS[cursor];
      if (!q) return;
      headEl.textContent = 'سؤال ' + (cursor + 1) + ' من ' + QS.length;
      textEl.textContent = q.q;
      var chosen = answers[cursor];
      var answered = chosen !== undefined;
      optsEl.innerHTML = '';
      q.o.forEach(function (opt, oi) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'qopt';
        if (answered) {
          b.disabled = true;
          if (oi === q.a) b.className += ' right';
          else if (oi === chosen) b.className += ' wrong';
          else b.className += ' mute';
        }
        b.textContent = opt;
        b.addEventListener('click', function () {
          if (answers[cursor] !== undefined) return;
          answers[cursor] = oi;
          renderStats(); renderQ();
        });
        optsEl.appendChild(b);
      });
      if (answered) {
        var ok = chosen === q.a;
        fbEl.hidden = false;
        fbEl.className = 'qfb ' + (ok ? 'right' : 'wrong');
        fbEl.innerHTML = '<strong>' + (ok ? 'إجابة صحيحة' : 'الإجابة الصح: ' + q.o[q.a]) + '</strong>' +
          '<p>' + q.e + '</p><p class="qsrc">المصدر: ' + q.s + '</p>';
        if (cursor + 1 < QS.length) {
          nextBtn.hidden = false;
        } else {
          nextBtn.hidden = true;
          var rightCount = QS.filter(function (x, i) { return answers[i] === x.a; }).length;
          fbEl.innerHTML += '<p class="qdone">خلصت الاختبار: ' + rightCount + ' من ' + QS.length + '</p>';
        }
      } else {
        fbEl.hidden = true;
        fbEl.innerHTML = '';
        nextBtn.hidden = true;
      }
    }

    nextBtn.addEventListener('click', function () { cursor++; renderQ(); });
    resetBtn.addEventListener('click', function () {
      answers = {}; cursor = 0; renderStats(); renderQ();
    });

    renderStats();
    renderQ();
  }

  Array.prototype.forEach.call(document.querySelectorAll('.quiz'), function (holder) {
    var id = holder.id;
    var data = document.querySelector('.quiz-data[data-for="' + id + '"]');
    if (!data) return;
    try {
      build(holder, JSON.parse(data.textContent));
    } catch (e) {}
  });
})();
