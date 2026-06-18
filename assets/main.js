/* ============================================================
   AUTO LOGIC LABS — shared scripts
   ============================================================ */
(function () {
  'use strict';

  // year
  document.querySelectorAll('#yr, .yr').forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });

  // mobile nav
  var burger = document.getElementById('burger');
  var navLinks = document.getElementById('navLinks');
  if (burger && navLinks) {
    burger.addEventListener('click', function () { navLinks.classList.toggle('open'); });
    navLinks.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        if (!a.parentElement.classList.contains('has-drop')) navLinks.classList.remove('open');
      });
    });
  }

  // reveal on scroll
  var revObs = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add('in'); revObs.unobserve(e.target); }
    });
  }, { threshold: 0.15 });
  document.querySelectorAll('.reveal').forEach(function (el) { revObs.observe(el); });

  // count-up
  function animateCount(el) {
    var target = parseFloat(el.dataset.count);
    var suffix = el.dataset.suffix || '';
    var prefix = el.dataset.prefix || '';
    var dur = 1400, start = performance.now();
    function tick(now) {
      var p = Math.min((now - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = prefix + Math.round(eased * target) + suffix;
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
  var countObs = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { animateCount(e.target); countObs.unobserve(e.target); }
    });
  }, { threshold: 0.5 });
  document.querySelectorAll('[data-count]').forEach(function (el) { countObs.observe(el); });

  // FAQ accordion
  document.querySelectorAll('.faq-q').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var item = btn.parentElement;
      var ans = btn.nextElementSibling;
      var isOpen = item.classList.contains('open');
      var scope = item.closest('.faq') || document;
      scope.querySelectorAll('.faq-item').forEach(function (i) {
        i.classList.remove('open');
        i.querySelector('.faq-a').style.maxHeight = null;
      });
      if (!isOpen) { item.classList.add('open'); ans.style.maxHeight = ans.scrollHeight + 'px'; }
    });
  });

  // demo / contact form -> mailto
  document.querySelectorAll('form[data-mailto]').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var f = e.target;
      var get = function (n) { return f[n] ? f[n].value : ''; };
      var lines = [
        'Name: ' + get('name'),
        'Business: ' + get('dealer'),
        'Email: ' + get('email'),
        'Phone: ' + get('phone'),
        'Biggest challenge: ' + get('biggest'),
        'Message: ' + get('message')
      ];
      var subj = 'Demo request — ' + (get('dealer') || get('name') || 'Auto Logic Labs');
      window.location.href = 'mailto:hello@autologiclabs.com?subject=' +
        encodeURIComponent(subj) + '&body=' + encodeURIComponent(lines.join('\n'));
    });
  });

  var gbp = function (n) {
    return '£' + Math.round(n).toLocaleString('en-GB');
  };

  // ---------- Revenue Calculator ----------
  var calc = document.getElementById('revcalc');
  if (calc) {
    var out = {
      appts: document.getElementById('rc-appts'),
      revenue: document.getElementById('rc-revenue'),
      dormant: document.getElementById('rc-dormant')
    };
    function runCalc() {
      var enquiries = parseFloat(document.getElementById('rc-enquiries').value) || 0;
      var dbSize = parseFloat(document.getElementById('rc-db').value) || 0;
      var gross = parseFloat(document.getElementById('rc-gross').value) || 0;
      // conservative assumptions, clearly illustrative
      var newApptLift = enquiries * 0.15;          // recovered appts/mo from faster + sustained follow-up
      var dormantConv = dbSize * 0.05 / 12;        // 5% of database re-engaged to appt over a year, per month
      var totalAppts = newApptLift + dormantConv;
      var closeRate = 0.30;
      var monthlyRevenue = totalAppts * closeRate * gross;
      out.appts.textContent = Math.round(totalAppts).toLocaleString('en-GB');
      out.revenue.textContent = gbp(monthlyRevenue * 12);
      out.dormant.textContent = gbp(monthlyRevenue);
    }
    calc.querySelectorAll('input').forEach(function (i) { i.addEventListener('input', runCalc); });
    runCalc();
  }

  // ---------- Scorecards ----------
  var quiz = document.getElementById('scorecard');
  if (quiz) {
    var resultBox = document.getElementById('sc-result');
    var scoreEl = document.getElementById('sc-score');
    var verdictEl = document.getElementById('sc-verdict');
    quiz.querySelectorAll('.opt').forEach(function (opt) {
      opt.addEventListener('click', function () {
        var group = opt.closest('.opts');
        group.querySelectorAll('.opt').forEach(function (o) { o.classList.remove('sel'); });
        opt.classList.add('sel');
        opt.querySelector('input').checked = true;
      });
    });
    var btn = document.getElementById('sc-submit');
    btn.addEventListener('click', function () {
      var qs = quiz.querySelectorAll('.quiz-q');
      var total = 0, max = 0, answered = 0;
      qs.forEach(function (q) {
        max += 4;
        var sel = q.querySelector('.opt input:checked');
        if (sel) { total += parseInt(sel.value, 10); answered++; }
      });
      if (answered < qs.length) {
        verdictEl.textContent = 'Please answer every question to see your score.';
        resultBox.style.display = 'block';
        scoreEl.textContent = '—';
        resultBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }
      var pct = Math.round((total / max) * 100);
      scoreEl.textContent = pct + '%';
      var verdict;
      if (pct >= 80) verdict = "Strong. You're capturing most of your opportunities — the Ignition Suite would tighten the last gaps and protect what's working.";
      else if (pct >= 55) verdict = "Decent foundation, real leakage. There's meaningful revenue slipping through follow-up and your dormant database. Worth a demo.";
      else if (pct >= 30) verdict = "Significant leakage. You're losing deals you've already paid to generate. This is exactly what the Ignition Suite is built to fix.";
      else verdict = "Critical. Most of your leads aren't being worked. The good news: that's the easiest revenue to recover. Book a demo.";
      verdictEl.textContent = verdict;
      resultBox.style.display = 'block';
      resultBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  }
})();
