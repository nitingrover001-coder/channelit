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

  const projectTracks = [
    {
      choice: 'Website or online store', subject: 'website', service: 'Website Development', href: 'web-development.html',
      matches: /\b(website|online store|e-?commerce|shopify|landing page)\b/i,
      question: 'What should visitors be able to do on the website?',
      choices: ['Request a quote', 'Book an appointment', 'Buy products', 'Find information'],
      startingQuestion: 'Do you already have a website, domain, or content to reuse?',
      startingChoices: ['Website needs a redesign', 'I have a domain', 'I have content ready', 'Starting from scratch']
    },
    {
      choice: 'WhatsApp or chatbot', subject: 'chatbots', service: 'AI Chatbots & WhatsApp Automation', href: 'ai-chatbots-whatsapp-automation.html',
      matches: /\b(whats\s?app|chat\s?bot|answer customer questions)\b/i,
      question: 'Which conversation should the chatbot handle first?',
      choices: ['Answer common questions', 'Qualify sales leads', 'Book appointments', 'Hand off to my team'],
      startingQuestion: 'Are customer messages already coming into WhatsApp Business, a website chat, or another tool?',
      startingChoices: ['WhatsApp Business', 'Website chat', 'Both', 'Starting from scratch']
    },
    {
      choice: 'Web or mobile app', subject: 'webdev', service: 'Web Application Development', href: 'service-details.html#webdev',
      matches: /\b(web app|mobile app|android|ios|saas|client portal|application)\b/i,
      question: 'What should someone be able to do in the first version of the app?',
      choices: ['Sign in and manage an account', 'Submit or track a request', 'Book or pay online', 'Complete an internal task'],
      startingQuestion: 'Do you have designs, an existing app, or systems the new app must connect to?',
      startingChoices: ['Idea only', 'Designs are ready', 'Replacing an existing app', 'Needs integrations']
    },
    {
      choice: 'CRM or workflow automation', subject: 'workflow', service: 'Workflow & Process Automation', href: 'service-details.html#workflow',
      matches: /\b(crm|workflow|automation|spreadsheets|manual handoffs|approvals)\b/i,
      question: 'Which repeated task takes the most time or causes the most delays?',
      choices: ['Capture and assign leads', 'Follow up with customers', 'Route approvals', 'Move data between tools'],
      startingQuestion: 'Which tools does the process run through today? You can name them here.',
      startingChoices: ['Email and spreadsheets', 'An existing CRM', 'Several disconnected tools', 'No system yet']
    },
    {
      choice: 'SEO or local visibility', subject: 'seo', service: 'SEO, AEO and GEO', href: 'seo.html',
      matches: /\b(seo|google maps|local visibility|organic search|search rankings|ai overviews|local search)\b/i,
      question: 'What would you like more people to find when they search?',
      choices: ['My business in local results', 'A specific service', 'Products in my online store', 'Expert content and guides'],
      startingQuestion: 'If you have one, share your website or Google Business Profile link and the area you serve.',
      startingChoices: ['I have a website', 'I have a Google Business Profile', 'I have both', 'Starting from scratch']
    },
    {
      choice: 'Google or Meta ads', subject: 'ppc', service: 'Meta and Google Ads', href: 'ppc.html',
      matches: /\b(ppc|google ads|meta ads|facebook ads|instagram ads|paid ads|advertising)\b/i,
      question: 'What would count as a useful result from your ad spend?',
      choices: ['Qualified enquiries', 'Phone calls', 'Bookings', 'Online sales'],
      startingQuestion: 'Are you already running ads or preparing a first campaign?',
      startingChoices: ['Currently running ads', 'Ran ads before', 'Planning a first campaign', 'Need help picking a channel']
    },
    {
      choice: 'AI strategy or assistant', subject: 'ai-readiness', service: 'AI Readiness Assessment', href: 'service-details.html#ai-readiness',
      matches: /\b(ai|knowledge base|copilot|language model)\b/i,
      question: 'Which task should AI help with first?',
      choices: ['Find answers in company documents', 'Draft or review content', 'Extract information from files', 'Evaluate where AI could help'],
      startingQuestion: 'What approved documents, tools, or representative tasks are available for a pilot?',
      startingChoices: ['Documents are ready', 'Representative tasks are available', 'Information is spread across tools', 'Still exploring']
    }
  ];

  function findProjectTrack(answer = '') {
    const selected = projectTracks.find((track) => track.choice === answer);
    if (selected) return selected;
    const matches = projectTracks.filter((track) => track.matches.test(answer));
    if (matches.length === 1) return matches[0];
    const specific = matches.filter((track) => track.subject !== 'ai-readiness' && track.subject !== 'workflow');
    return specific.length === 1 ? specific[0] : null;
  }

  const steps = [
    { label: 'Project', question: 'What are you trying to achieve? You can describe the problem or choose a starting point.',
      choices: [...projectTracks.map((track) => track.choice), 'Help me figure it out'] },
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

  function questionsFor(track) {
    if (!track) return steps;
    return steps.map((item) => {
      if (item.label === 'Goal') return { ...item, question: track.question, choices: track.choices };
      if (item.label === 'Starting point') {
        return { ...item, question: track.startingQuestion, choices: track.startingChoices };
      }
      return item;
    });
  }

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
          <button class="project-chat-mode" type="button" hidden>Ask the AI assistant</button>
          <div class="project-chat-guided">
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
              <p class="project-chat-recommendation mb-2" hidden>Suggested starting point <a class="project-chat-service-link"></a></p>
              <label for="project-chat-brief">Your project brief</label>
              <textarea id="project-chat-brief" rows="6"></textarea>
              <div class="project-chat-review-actions">
                <a class="project-chat-contact" href="contact.html#contact-details">Get in Touch</a>
                <button class="project-chat-open-lead" type="button" hidden>Request a quote</button>
                <a class="project-chat-booking" target="_blank" rel="noopener noreferrer" hidden>Book a 15-minute call</a>
                <button class="project-chat-copy" type="button">Copy brief</button>
                <button class="project-chat-reset" type="button">Start over</button>
              </div>
            </div>
          </div>
          <div class="project-chat-ai" hidden>
            <div class="project-chat-history project-chat-ai-history" role="log" aria-label="AI conversation" tabindex="0">
              <p class="project-chat-message">What would you like to improve? Describe it in English or Hinglish, or pick a topic below.</p>
            </div>
            <div class="project-chat-options" role="group" aria-label="Suggested topics">
              <button type="button" data-chat-topic="I’m planning a website or app. What should I consider first?">Website or app</button>
              <button type="button" data-chat-topic="I’m interested in AI or WhatsApp automation. Where should I start?">AI or WhatsApp automation</button>
              <button type="button" data-chat-topic="I’d like more qualified enquiries through SEO or ads. Where should I start?">SEO or ads</button>
              <a class="project-chat-booking" target="_blank" rel="noopener noreferrer" hidden>Book a call</a>
            </div>
            <p class="project-chat-progress mb-1">Messages in AI chat go to our AI provider to generate a reply. Share project details only.</p>
            <form class="project-chat-form project-chat-ai-form">
              <label class="visually-hidden" for="project-chat-ai-message">Message for the AI assistant</label>
              <input id="project-chat-ai-message" name="message" maxlength="1800" autocomplete="off" placeholder="Type your question…" required>
              <button type="submit">Send</button>
            </form>
            <div class="project-chat-review-actions mt-2">
              <a class="project-chat-contact project-chat-ai-contact" href="contact.html#contact-details">Get in Touch</a>
              <button class="project-chat-open-lead" type="button" hidden>Request a quote</button>
            </div>
          </div>
          <form class="project-chat-lead-form" hidden>
            <h3 class="h6">Review your quote request</h3>
            <label>Your name<input name="name" autocomplete="name" maxlength="100" required></label>
            <label>Preferred contact method
              <select name="contactMethod"><option value="email">Email</option><option value="phone">Phone</option><option value="whatsapp">WhatsApp</option></select>
            </label>
            <label><span class="project-chat-contact-label">Email address</span><input name="contactDetail" type="email" autocomplete="email" maxlength="254" required></label>
            <label>Project summary<textarea name="brief" rows="4" maxlength="3500" required></textarea></label>
            <label class="project-chat-confirm"><input type="checkbox" name="confirmed" required> Send these details to Channel IT so the team can follow up.</label>
            <div class="project-chat-review-actions">
              <button type="submit">Confirm and send</button>
              <button type="button" class="project-chat-cancel-lead">Cancel</button>
            </div>
          </form>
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
  const form = widget.querySelector('.project-chat-guided .project-chat-form');
  const input = form.querySelector('input');
  const back = widget.querySelector('.project-chat-back');
  const help = widget.querySelector('.project-chat-help');
  const review = widget.querySelector('.project-chat-review');
  const brief = widget.querySelector('#project-chat-brief');
  const contact = widget.querySelector('.project-chat-contact');
  const recommendation = widget.querySelector('.project-chat-recommendation');
  const serviceLink = widget.querySelector('.project-chat-service-link');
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
    const track = findProjectTrack(answers[0]);
    const questions = questionsFor(track);
    pendingHelp?.abort();
    pendingHelp = null;
    history.replaceChildren();
    options.replaceChildren();
    status.textContent = '';
    say('Hi, I’m your little Channel IT project buddy! Pick an option or tell me in your own words.');
    answers.slice(0, step).forEach((answer, index) => {
      say(questions[index].question);
      say(answer, true);
    });
    const finished = step === steps.length;
    progress.textContent = finished ? 'Ready to review' : 'Question ' + (step + 1) + ' of ' + steps.length;
    review.hidden = !finished;
    recommendation.hidden = !track;
    if (track) {
      serviceLink.textContent = track.service;
      serviceLink.href = track.href;
    }
    contact.href = track ? 'contact.html?service=' + track.subject + '#contact-details' : 'contact.html#contact-details';
    form.hidden = finished;
    back.hidden = step === 0;
    help.hidden = !aiAvailable;
    help.disabled = false;
    help.textContent = finished ? 'Polish with AI' : 'AI help';

    if (finished) {
      say('Nice work! Edit your brief below, then take it to the contact form when you’re ready.');
      const proposedService = track ? ['Suggested starting point: ' + track.service] : [];
      brief.value = [...proposedService, ...questions.map((item, index) => item.label + ': ' + answers[index])].join('\n');
      if (focus) brief.focus();
    } else {
      say(questions[step].question);
      input.value = answers[step] || '';
      questions[step].choices.forEach((label) => {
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
    if (step === 0 && answers[0] !== answer) answers = [];
    answers[step] = answer;
    step += 1;
    render(true);
  }

  launcher.addEventListener('click', () => {
    finishArrival();
    dialog.showModal();
    startChat();
    if (config?.available && !dialog.dataset.modeChosen && step === 0 && !input.value.trim()) {
      showMode(true);
    } else if (aiMode) {
      aiInput.focus();
    } else if (!form.hidden) {
      input.focus();
    } else {
      brief.focus();
    }
    history.scrollTop = history.scrollHeight;
  });
  widget.querySelector('.project-chat-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    pendingHelp?.abort();
    aiRequest?.abort();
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
        const track = findProjectTrack(answers[0]);
        const subject = contactMessage.form.elements.namedItem('subject');
        if (track && subject && !subject.value) subject.value = track.subject;
        event.preventDefault();
        dialog.close();
        requestAnimationFrame(() => {
          contactMessage.scrollIntoView({ block: 'center' });
          contactMessage.focus({ preventScroll: true });
        });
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

  // Enable the API on localhost or point this deployment at its configured endpoint.
  const configuredPath = document.querySelector('meta[name="project-chat-api"]')?.content
    || (['localhost', '127.0.0.1'].includes(window.location.hostname) ? '/api/project-chat' : '');
  const endpoint = configuredPath ? new URL(configuredPath, window.location.href) : null;

  const aiPanel = widget.querySelector('.project-chat-ai');
  const guidedPanel = widget.querySelector('.project-chat-guided');
  const modeButton = widget.querySelector('.project-chat-mode');
  const aiHistory = widget.querySelector('.project-chat-ai-history');
  const aiForm = widget.querySelector('.project-chat-ai-form');
  const aiInput = aiForm.elements.namedItem('message');
  const aiSend = aiForm.querySelector('button');
  const leadForm = widget.querySelector('.project-chat-lead-form');
  const leadBrief = leadForm.elements.namedItem('brief');
  const leadMethod = leadForm.elements.namedItem('contactMethod');
  const leadDetail = leadForm.elements.namedItem('contactDetail');
  const leadSend = leadForm.querySelector('button[type="submit"]');
  const leadButtons = widget.querySelectorAll('.project-chat-open-lead');
  const aiContact = widget.querySelector('.project-chat-ai-contact');
  const bookingLinks = widget.querySelectorAll('.project-chat-booking');
  let config = null;
  let chatId = null;
  let chatStarted = false;
  let aiMode = false;
  let chatMessages = [];
  let lastDraft = '';
  let submission = null;
  let aiRequest = null;
  let leadSubmitting = false;

  function showMode(live) {
    if (!live) aiRequest?.abort();
    aiMode = live;
    dialog.dataset.modeChosen = 'true';
    aiPanel.hidden = !live;
    guidedPanel.hidden = live;
    modeButton.textContent = live ? 'Use guided questions' : 'Ask the AI assistant';
    leadForm.hidden = true;
    status.textContent = '';
    if (dialog.open) {
      if (live) aiInput.focus();
      else if (!form.hidden) input.focus();
      else brief.focus();
    }
  }

  function chatEvent(event, task) {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event: event, channel: 'project_chat' });
    if (task && config?.trackingAvailable) {
      fetch(endpoint, {
        method: 'POST', keepalive: true,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ task, chatId })
      }).catch(() => {});
    }
  }

  function startChat() {
    if (chatStarted) return;
    chatStarted = true;
    chatEvent('project_chat_start', 'start');
  }

  function aiMessage(text, visitor) {
    const message = document.createElement('p');
    message.className = visitor ? 'project-chat-visitor' : 'project-chat-message';
    message.textContent = text;
    aiHistory.append(message);
    aiHistory.scrollTop = aiHistory.scrollHeight;
    return message;
  }

  function enquiryDraft() {
    if (!aiMode && !review.hidden) return brief.value;
    if (lastDraft) return lastDraft;
    const statements = chatMessages.filter((turn) => turn.role === 'user').map((turn) => turn.content);
    const relevant = statements.length > 4 ? [statements[0], ...statements.slice(-3)] : statements;
    return relevant.map((statement) => '• ' + statement.slice(0, 350)).join('\n');
  }

  function openLead(draft) {
    leadForm.hidden = false;
    if (!leadBrief.value) leadBrief.value = draft.slice(0, 3500);
    leadForm.elements.namedItem('name').focus();
  }

  modeButton.addEventListener('click', () => showMode(!aiMode));
  widget.querySelectorAll('[data-chat-topic]').forEach((button) => {
    button.addEventListener('click', () => {
      if (aiRequest) return;
      if (aiInput.value.trim()) {
        aiInput.focus();
        return;
      }
      aiInput.value = button.dataset.chatTopic;
      aiForm.requestSubmit();
    });
  });

  function updateContactMethod() {
    const method = leadMethod.value;
    const labels = { email: 'Email address', phone: 'Phone number', whatsapp: 'WhatsApp number' };
    leadForm.querySelector('.project-chat-contact-label').textContent = labels[method];
    leadDetail.type = method === 'email' ? 'email' : 'tel';
    leadDetail.autocomplete = method === 'email' ? 'email' : 'tel';
    leadDetail.maxLength = method === 'email' ? 254 : 26;
    leadDetail.setCustomValidity('');
  }

  leadMethod.addEventListener('change', updateContactMethod);
  leadDetail.addEventListener('input', () => leadDetail.setCustomValidity(''));

  leadButtons.forEach((button) => button.addEventListener('click', () => openLead(enquiryDraft())));
  bookingLinks.forEach((link) => link.addEventListener('click', () => chatEvent('project_chat_booking_click', 'booking_click')));
  aiContact.addEventListener('click', () => {
    const draft = enquiryDraft();
    if (draft) {
      try {
        sessionStorage.setItem(draftKey, draft);
      } catch {
        // The contact link works even if the draft cannot be carried over.
      }
    }
  });
  leadForm.querySelector('.project-chat-cancel-lead').addEventListener('click', () => {
    leadForm.hidden = true;
    const visibleTrigger = [...leadButtons].find((button) => button.offsetWidth);
    (visibleTrigger || modeButton).focus();
  });

  async function postProjectChat(payload, signal) {
    const response = await fetch(endpoint, {
      method: 'POST', signal,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Project chat is unavailable.');
    return data;
  }

  aiForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const message = aiInput.value.trim();
    if (!message || aiRequest) return;
    startChat();
    aiRequest = new AbortController();
    aiSend.disabled = true;
    aiInput.readOnly = true;
    status.textContent = 'Thinking…';
    const pendingMessage = aiMessage(message, true);
    try {
      const visitor = { role: 'user', content: message };
      const context = chatMessages.length > 12 ? [...chatMessages.slice(0, 2), ...chatMessages.slice(-10)] : chatMessages;
      const result = await postProjectChat({ task: 'chat', messages: [...context, visitor] }, aiRequest.signal);
      chatMessages.push(visitor, { role: 'assistant', content: result.text.slice(0, 1800) });
      aiMessage(result.text);
      aiInput.value = '';
      status.textContent = '';
      lastDraft = result.enquiryDraft || '';
      if (lastDraft) {
        status.textContent = 'You can review this conversation as a quote request below.';
      }
    } catch (error) {
      pendingMessage.remove();
      if (error.name !== 'AbortError') {
        status.textContent = 'The AI assistant is unavailable. Try again or use the guided questions.';
      }
    } finally {
      aiRequest = null;
      aiSend.disabled = false;
      aiInput.readOnly = false;
    }
  });

  leadForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (leadSubmitting) return;
    const fields = new FormData(leadForm);
    const details = {
      name: fields.get('name').trim(),
      contactMethod: leadMethod.value,
      contactDetail: leadDetail.value.trim(),
      brief: fields.get('brief').trim()
    };
    if (!details.name || !details.brief || !fields.get('confirmed')) {
      status.textContent = 'Enter your name and project details, then confirm you want to send them.';
      return;
    }
    if (details.contactMethod !== 'email') {
      const digits = details.contactDetail.replace(/\D/g, '');
      if (!/^\+?[0-9(). -]{7,25}$/.test(details.contactDetail) || digits.length < 7 || digits.length > 15) {
        leadDetail.setCustomValidity('Enter a valid number, including the country code if needed.');
        leadDetail.reportValidity();
        return;
      }
    }
    startChat();
    const signature = JSON.stringify(details);
    if (!submission || submission.signature !== signature) submission = { signature, id: crypto.randomUUID() };
    leadSubmitting = true;
    leadSend.disabled = true;
    status.textContent = 'Sending your quote request…';
    try {
      const result = await postProjectChat({
        task: 'enquiry', chatId, submissionId: submission.id, confirmed: true, ...details
      });
      if (!result.saved || !result.alertSent) throw new Error('Your request was not delivered. Your draft is still here.');
      chatEvent('project_chat_enquiry');
      status.textContent = 'Quote request sent. Your reference is ' + result.reference + '.';
      leadForm.reset();
      updateContactMethod();
      leadForm.hidden = true;
      leadSend.textContent = 'Confirm and send';
      submission = null;
      const visibleTrigger = [...leadButtons].find((button) => button.offsetWidth);
      visibleTrigger?.focus();
    } catch (error) {
      status.textContent = error.message || 'Could not send your request. Your draft is still here.';
      leadSend.textContent = 'Retry sending';
    } finally {
      leadSubmitting = false;
      leadSend.disabled = false;
    }
  });

  if (endpoint?.origin === window.location.origin && endpoint.pathname === '/api/project-chat') {
    chatId = crypto.randomUUID();
    fetch(endpoint, { headers: { Accept: 'application/json' } })
      .then((response) => response.ok ? response.json() : null)
      .then((settings) => {
        config = settings;
        aiAvailable = settings?.available === true;
        help.hidden = !aiAvailable;
        modeButton.hidden = !aiAvailable;
        leadButtons.forEach((button) => { button.hidden = !settings?.leadAvailable; });
        aiContact.hidden = Boolean(settings?.leadAvailable);
        if (settings?.bookingUrl?.startsWith('https://')) {
          bookingLinks.forEach((link) => {
            link.href = settings.bookingUrl;
            link.hidden = false;
          });
        }
        if (chatStarted && config?.trackingAvailable) {
          postProjectChat({ task: 'start', chatId }).catch(() => {});
        }
        if (aiAvailable && dialog.open && !dialog.dataset.modeChosen && step === 0 && !input.value.trim()) {
          showMode(true);
        }
      })
      .catch(() => {});
  }

  render(false);
  playArrival();

  help.addEventListener('click', async () => {
    const questions = questionsFor(findProjectTrack(answers[0]));
    const finished = step === questions.length;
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
          brief: finished ? brief.value : questions.slice(0, step).map((item, index) => item.label + ': ' + answers[index]).join('\n'),
          question: finished ? '' : questions[step].question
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
