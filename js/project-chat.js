(function () {
  'use strict';

  const arrivalKey = 'channelit-mascot-waved';
  const draftKey = 'channelit-project-brief';
  const contactMessage = document.getElementById('contact-message');
  if (contactMessage) {
    try {
      const draft = sessionStorage.getItem(draftKey);
      if (draft && !contactMessage.value) {
        contactMessage.value = draft;
        sessionStorage.removeItem(draftKey);
      }
    } catch {
      // The brief can still be copied manually if browser storage is disabled.
    }
  }

  const steps = [
    { label: 'Project', question: 'What would you like to build or improve?',
      choices: ['Website or online store', 'Web or mobile app', 'CRM or automation', 'AI assistant', 'Marketing or search', 'Help me figure it out'] },
    { label: 'Goal', question: 'What should this help you or your customers do?',
      choices: ['Generate enquiries', 'Sell online', 'Save time', 'Improve customer support', 'Launch a new product'] },
    { label: 'Audience', question: 'Who will use it? Tell me a little about them.',
      choices: ['Customers', 'My internal team', 'Business partners', 'Customers and staff'] },
    { label: 'Starting point', question: 'Where are you starting? Mention any tools, links, or must-have features.',
      choices: ['Starting from scratch', 'Replacing an existing system', 'Improving what we have', 'I’m still exploring'] },
    { label: 'Timeline', question: 'When would you like to get started?',
      choices: ['As soon as possible', 'Within 1–3 months', 'Later this year', 'No fixed timeline'] },
    { label: 'Budget', question: 'Do you have a budget range in mind? You can skip this.',
      choices: ['Please recommend a range', 'I have a range to share', 'Skip for now'] }
  ];

  const robot = (wave = false) => `<span class="project-bot" aria-hidden="true">
    <span class="project-bot-face"></span>
    ${wave ? '<span class="project-chat-hand"><span class="project-chat-glove"></span></span>' : ''}
  </span>`;
  const widget = document.createElement('div');
  widget.className = 'project-chat';
  widget.innerHTML = `
    <button class="project-chat-launch" type="button" aria-haspopup="dialog" aria-controls="project-chat-dialog">
      <span class="project-chat-hello">Hi! Let’s build something.</span>${robot(true)}
      <span class="project-chat-wave" aria-hidden="true">
        <span class="project-chat-wave-hi">Hello!</span>
      </span>
      <span class="visually-hidden">Open project chatbot</span>
    </button>
    <dialog class="project-chat-dialog" id="project-chat-dialog" aria-labelledby="project-chat-title">
      <div class="project-chat-panel">
        <header class="project-chat-header">
          ${robot()}
          <div><h2 id="project-chat-title">Project chat</h2><p>Channel IT</p></div>
          <button class="project-chat-close" type="button" aria-label="Close project chat">×</button>
        </header>
        <div class="project-chat-body">
          <div class="project-chat-history" role="log" aria-label="Conversation" tabindex="0"></div>
          <p class="project-chat-progress" aria-live="polite"></p>
          <div class="project-chat-options" aria-label="Suggested answers"></div>
          <form class="project-chat-form">
            <label class="visually-hidden" for="project-chat-answer">Your answer</label>
            <input id="project-chat-answer" type="text" maxlength="500" autocomplete="off" placeholder="Or type your answer…">
            <button type="submit">Send</button>
          </form>
          <div class="project-chat-tools">
            <button class="project-chat-back" type="button" hidden>Back</button>
            <button class="project-chat-help" type="button" hidden>AI help</button>
          </div>
          <div class="project-chat-review" hidden>
            <label for="project-chat-brief">Your project brief</label>
            <textarea id="project-chat-brief" rows="6"></textarea>
            <div class="project-chat-review-actions">
              <a class="project-chat-contact" href="contact.html#contact-details">Get in Touch</a>
              <button class="project-chat-copy" type="button">Copy brief</button>
              <button class="project-chat-reset" type="button">Start over</button>
            </div>
          </div>
          <p class="project-chat-status" role="status"></p>
        </div>
      </div>
    </dialog>`;
  document.body.append(widget);

  const dialog = widget.querySelector('dialog');
  const launcher = widget.querySelector('.project-chat-launch');
  const history = widget.querySelector('.project-chat-history');
  const progress = widget.querySelector('.project-chat-progress');
  const options = widget.querySelector('.project-chat-options');
  const form = widget.querySelector('form');
  const input = widget.querySelector('input');
  const back = widget.querySelector('.project-chat-back');
  const help = widget.querySelector('.project-chat-help');
  const review = widget.querySelector('.project-chat-review');
  const brief = widget.querySelector('textarea');
  const contact = widget.querySelector('.project-chat-contact');
  const status = widget.querySelector('.project-chat-status');
  let answers = [];
  let step = 0;
  let aiAvailable = false;
  let pendingHelp = null;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let arrivalAnimation = null;
  let logoAnimationLayer = null;
  let arrivalCancelled = false;

  function finishArrival() {
    arrivalCancelled = true;
    if (logoAnimationLayer) {
      logoAnimationLayer.parentElement.classList.remove('project-chat-logo-active');
      logoAnimationLayer.remove();
      logoAnimationLayer = null;
    }
    delete launcher.dataset.arrival;
    arrivalAnimation?.cancel();
    arrivalAnimation = null;
  }

  async function playArrival() {
    const logo = document.querySelector('#mainNavbar .navbar-brand img');
    const mascot = launcher.querySelector('.project-bot');
    if (!logo || !mascot.animate || reducedMotion.matches) return;

    const isReload = performance.getEntriesByType('navigation')[0]?.type === 'reload';
    try {
      if (!isReload && sessionStorage.getItem(arrivalKey)) return;
      sessionStorage.setItem(arrivalKey, 'true');
    } catch {
      // If storage is unavailable, play once on this page.
    }

    launcher.dataset.arrival = 'preparing';
    const brand = logo.parentElement;
    const layer = document.createElement('span');
    layer.className = 'project-chat-logo-stack';
    layer.setAttribute('aria-hidden', 'true');
    const parts = ['base', 'c', 'i'].map((part) => {
      const image = new Image();
      image.alt = '';
      image.src = 'images/hero-logo-' + part + '.svg';
      layer.append(image);
      return image;
    });
    const loaded = await Promise.allSettled(parts.map((image) => image.decode()));
    if (arrivalCancelled || reducedMotion.matches || loaded.some((part) => part.status !== 'fulfilled')) {
      finishArrival();
      return;
    }

    const start = logo.getBoundingClientRect();
    const parent = brand.getBoundingClientRect();
    const finish = mascot.getBoundingClientRect();
    Object.assign(layer.style, {
      left: (start.left - parent.left) + 'px',
      top: (start.top - parent.top) + 'px',
      width: start.width + 'px',
      height: start.height + 'px'
    });
    brand.append(layer);
    brand.classList.add('project-chat-logo-active');
    logoAnimationLayer = layer;
    const mascotX = finish.left + finish.width / 2;
    const mascotY = finish.top + finish.height / 2;
    const anchor = (x, y) => [
      start.left + start.width * x / 133 - mascotX,
      start.top + start.height * y / 66 - mascotY
    ];
    const [cx, cy] = anchor(8, 28);
    const [ix, iy] = anchor(113, 27);
    const [dotX, dotY] = anchor(114, 5);
    const pose = (dx, dy, scale, angle) => `translate(${dx}px, ${dy}px) scale(${scale}) rotate(${angle}deg)`;
    const duration = 2520;
    const dip = (letter, hit) => letter.animate([
      { transform: 'translateY(0)', offset: 0 },
      { transform: 'translateY(0)', offset: hit - 0.015 },
      { transform: 'translateY(3px)', offset: hit + 0.025 },
      { transform: 'translateY(-1px)', offset: hit + 0.065 },
      { transform: 'translateY(0)', offset: hit + 0.095 },
      { transform: 'translateY(0)', offset: 1 }
    ], { duration });

    launcher.dataset.arrival = 'flight';
    try {
      dip(parts[1], 0.13);
      dip(parts[2], 0.36);
      arrivalAnimation = mascot.animate([
        { transform: pose(cx - 5, cy - 20, 0.42, -12), opacity: 0.55, offset: 0 },
        { transform: pose(cx, cy + 2, 0.5, -6), opacity: 1, offset: 0.13 },
        { transform: pose(cx + (ix - cx) * 0.52, cy - 23, 0.55, 10), opacity: 1, offset: 0.24 },
        { transform: pose(ix, iy + 2, 0.53, -5), opacity: 1, offset: 0.36 },
        { transform: pose(dotX - 3, dotY - 8, 0.6, -8), opacity: 1, offset: 0.45 },
        { transform: pose(dotX + 3, dotY, 0.58, 7), opacity: 1, offset: 0.51 },
        { transform: pose(dotX * 0.79, dotY * 0.9, 0.8, 15), opacity: 1, offset: 0.64 },
        { transform: pose(dotX * 0.28, dotY * 0.57, 1, 10), opacity: 1, offset: 0.79 },
        { transform: pose(0, 5, 0.93, -3), opacity: 1, offset: 0.92 },
        { transform: pose(0, -6, 1.04, 3), opacity: 1, offset: 0.97 },
        { transform: pose(0, 0, 1, 0), opacity: 1, offset: 1 }
      ], { duration });
      await arrivalAnimation.finished;

      launcher.dataset.arrival = 'wave';
      const hand = launcher.querySelector('.project-chat-hand');
      arrivalAnimation = hand.animate([
        { opacity: 0, transform: 'translate(5px, 4px) rotate(43deg) scale(.45)' },
        { opacity: 1, transform: 'rotate(-14deg) scale(1)', offset: 0.22 },
        { opacity: 1, transform: 'rotate(-27deg)', offset: 0.39 },
        { opacity: 1, transform: 'rotate(-6deg)', offset: 0.55 },
        { opacity: 1, transform: 'rotate(-24deg)', offset: 0.72 },
        { opacity: 1, transform: 'rotate(0)', offset: 0.9 },
        { opacity: 0, transform: 'translate(4px, 4px) rotate(36deg) scale(.65)' }
      ], { duration: 980, easing: 'ease-in-out' });
      await arrivalAnimation.finished;
    } catch {
      // Opening the chat or changing motion preferences can end the animation early.
    } finally {
      finishArrival();
    }
  }

  reducedMotion.addEventListener('change', (event) => {
    if (event.matches) finishArrival();
  });

  function say(text, visitor) {
    const message = document.createElement('p');
    message.className = visitor ? 'project-chat-visitor' : 'project-chat-message';
    message.textContent = text;
    history.append(message);
  }

  function render(focus) {
    pendingHelp?.abort();
    pendingHelp = null;
    history.replaceChildren();
    options.replaceChildren();
    status.textContent = '';
    say('Hi, I’m your little Channel IT project buddy! Pick an option or tell me in your own words.');
    answers.slice(0, step).forEach((answer, index) => {
      say(steps[index].question);
      say(answer, true);
    });
    const finished = step === steps.length;
    progress.textContent = finished ? 'Ready to review' : 'Question ' + (step + 1) + ' of ' + steps.length;
    review.hidden = !finished;
    form.hidden = finished;
    back.hidden = step === 0;
    help.hidden = !aiAvailable;
    help.disabled = false;
    help.textContent = finished ? 'Polish with AI' : 'AI help';

    if (finished) {
      say('Nice work! Edit your brief below, then take it to the contact form when you’re ready.');
      brief.value = steps.map((item, index) => item.label + ': ' + answers[index]).join('\n');
      if (focus) brief.focus();
    } else {
      say(steps[step].question);
      input.value = answers[step] || '';
      steps[step].choices.forEach((label) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = label;
        button.addEventListener('click', () => record(label));
        options.append(button);
      });
      if (focus) options.firstElementChild?.focus();
    }
    history.scrollTop = history.scrollHeight;
  }

  function record(value) {
    if (step === steps.length) return;
    const answer = value.trim();
    if (!answer) {
      status.textContent = 'Choose an option or type an answer.';
      input.focus();
      return;
    }
    answers[step] = answer;
    step += 1;
    render(true);
  }

  launcher.addEventListener('click', () => {
    finishArrival();
    dialog.showModal();
    history.scrollTop = history.scrollHeight;
    widget.querySelector('.project-chat-close').focus();
  });
  widget.querySelector('.project-chat-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    pendingHelp?.abort();
    launcher.focus();
  });
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    record(input.value);
  });
  back.addEventListener('click', () => {
    step -= 1;
    render(true);
  });
  widget.querySelector('.project-chat-reset').addEventListener('click', () => {
    answers = [];
    step = 0;
    render(true);
  });
  widget.querySelector('.project-chat-copy').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(brief.value);
      status.textContent = 'Project brief copied.';
    } catch {
      brief.focus();
      brief.select();
      status.textContent = 'Your brief is selected. Use your device’s Copy command.';
    }
  });
  contact.addEventListener('click', (event) => {
    try {
      if (contactMessage) {
        contactMessage.value = [contactMessage.value.trim(), brief.value].filter(Boolean).join('\n\n');
        dialog.close();
        requestAnimationFrame(() => contactMessage.focus());
      } else {
        sessionStorage.setItem(draftKey, brief.value);
      }
    } catch {
      event.preventDefault();
      brief.focus();
      brief.select();
      status.textContent = 'Copy this brief, then open the Contact page to share it.';
    }
  });

  // A production host can expose the same-origin endpoint via a project-chat-api meta tag.
  const configuredPath = document.querySelector('meta[name="project-chat-api"]')?.content
    || (['localhost', '127.0.0.1'].includes(window.location.hostname) ? '/api/project-chat' : '');
  const endpoint = configuredPath ? new URL(configuredPath, window.location.href) : null;
  if (endpoint?.origin === window.location.origin) {
    fetch(endpoint, { headers: { Accept: 'application/json' } })
      .then((response) => response.ok ? response.json() : null)
      .then((config) => {
        aiAvailable = config?.available === true;
        help.hidden = !aiAvailable;
      })
      .catch(() => {});
  }

  render(false);
  playArrival();

  help.addEventListener('click', async () => {
    const finished = step === steps.length;
    if (!window.confirm('Send the project details in this chat to the AI provider for help?')) return;
    const controller = new AbortController();
    pendingHelp = controller;
    help.disabled = true;
    status.textContent = 'Getting AI help…';
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          task: finished ? 'polish' : 'suggest',
          brief: finished ? brief.value : steps.slice(0, step).map((item, index) => item.label + ': ' + answers[index]).join('\n'),
          question: finished ? '' : steps[step].question
        })
      });
      const result = await response.json();
      if (!response.ok || !result.text) throw new Error('AI unavailable');
      if (finished) {
        brief.value = result.text;
        status.textContent = 'AI draft ready. Review it before sharing.';
      } else {
        say(result.text);
        history.scrollTop = history.scrollHeight;
        status.textContent = '';
      }
    } catch (error) {
      if (error.name !== 'AbortError') status.textContent = 'AI help is unavailable. You can keep going with the guided questions.';
    } finally {
      if (pendingHelp === controller) {
        pendingHelp = null;
        help.disabled = false;
      }
    }
  });
}());
