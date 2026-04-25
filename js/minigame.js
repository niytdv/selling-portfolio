// ===== MINI GAME: Typing Speed Test =====
window.CyberCafe = window.CyberCafe || {};

CyberCafe.MiniGame = (function () {
  const PROMPTS = [
    "Design thinking is a human-centered approach to innovation that draws from the designer's toolkit to integrate the needs of people.",
    "Empathy is the foundation of design thinking. Understanding the user's perspective transforms how we approach every problem.",
    "Innovation is not about technology alone. It is about solving real human problems with creativity and compassion.",
    "The best way to predict the future is to design it. Every great product starts with a deep understanding of people.",
    "Fail fast, learn faster. Prototyping and iteration are the heartbeat of the design thinking process.",
    "A startup is not just a business. It is a hypothesis about the future, tested through rapid experimentation.",
    "Design is not just what it looks like and feels like. Design is how it works — and who it works for."
  ];

  let startTime = null;
  let currentPrompt = '';
  let isRunning = false;
  let timerInterval = null;

  function init() {
    document.getElementById('mg-restart').addEventListener('click', restart);
    document.getElementById('mg-close').addEventListener('click', close);
    document.getElementById('mg-input').addEventListener('input', onInput);
    document.getElementById('mg-input').addEventListener('keydown', (e) => {
      if (!isRunning && e.key !== 'Tab') {
        startTimer();
      }
    });
  }

  function open() {
    restart();
    document.getElementById('minigame-modal').classList.remove('hidden');
    document.getElementById('mg-input').focus();
  }

  function close() {
    document.getElementById('minigame-modal').classList.add('hidden');
    clearInterval(timerInterval);
    isRunning = false;
  }

  function restart() {
    clearInterval(timerInterval);
    isRunning = false;
    startTime = null;

    currentPrompt = PROMPTS[Math.floor(Math.random() * PROMPTS.length)];
    document.getElementById('mg-prompt').textContent = currentPrompt;
    document.getElementById('mg-input').value = '';
    document.getElementById('mg-wpm').textContent = '0';
    document.getElementById('mg-acc').textContent = '100';
    document.getElementById('mg-input').disabled = false;
    document.getElementById('mg-input').focus();
  }

  function startTimer() {
    isRunning = true;
    startTime = Date.now();
    timerInterval = setInterval(updateStats, 500);
  }

  function onInput() {
    if (!isRunning) return;
    updateStats();

    const typed = document.getElementById('mg-input').value;
    if (typed.length >= currentPrompt.length) {
      clearInterval(timerInterval);
      isRunning = false;
      document.getElementById('mg-input').disabled = true;
      updateStats();
      showResult();
    }
  }

  function updateStats() {
    const typed = document.getElementById('mg-input').value;
    const elapsed = (Date.now() - startTime) / 60000; // minutes
    const words = typed.trim().split(/\s+/).filter(w => w.length > 0).length;
    const wpm = elapsed > 0 ? Math.round(words / elapsed) : 0;

    // Accuracy
    let correct = 0;
    for (let i = 0; i < typed.length; i++) {
      if (typed[i] === currentPrompt[i]) correct++;
    }
    const acc = typed.length > 0 ? Math.round((correct / typed.length) * 100) : 100;

    document.getElementById('mg-wpm').textContent = wpm;
    document.getElementById('mg-acc').textContent = acc;
  }

  function showResult() {
    const wpm = parseInt(document.getElementById('mg-wpm').textContent);
    const acc = parseInt(document.getElementById('mg-acc').textContent);

    let grade = '';
    if (wpm >= 80 && acc >= 95) grade = '🏆 ELITE TYPIST';
    else if (wpm >= 60 && acc >= 90) grade = '⭐ ADVANCED';
    else if (wpm >= 40 && acc >= 85) grade = '✓ PROFICIENT';
    else grade = '📚 KEEP PRACTICING';

    const stats = document.getElementById('mg-stats');
    stats.innerHTML = `WPM: <span>${wpm}</span> | Accuracy: <span>${acc}%</span> | Grade: <span style="color:var(--neon-pink)">${grade}</span>`;
  }

  return { init, open, close };
})();
