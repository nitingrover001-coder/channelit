/**
 * Channel IT - Main JavaScript
 */
document.addEventListener('DOMContentLoaded', function () {

  // 1. Navbar scroll effect
  var navbar = document.querySelector('#mainNavbar') || document.querySelector('.navbar');
  function handleNavbarScroll() {
    if (!navbar) return;
    if (window.scrollY > 50) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  }
  window.addEventListener('scroll', handleNavbarScroll);
  handleNavbarScroll();

  var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  var heroServiceCards = document.querySelectorAll('.hero-service-card');
  if (heroServiceCards.length && !reducedMotion.matches && typeof IntersectionObserver !== 'undefined') {
    var heroServiceObserver = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (entry.intersectionRatio < 0.55) return;
        var card = entry.target;
        observer.unobserve(card);
        card.addEventListener('animationend', function clearArrival(event) {
          if (event.target !== card || event.animationName !== 'hero-service-arrive') return;
          card.classList.remove('hero-service-in-view');
          card.removeEventListener('animationend', clearArrival);
        });
        card.classList.add('hero-service-in-view');
      });
    }, { threshold: 0.55 });
    heroServiceCards.forEach(function (card) { heroServiceObserver.observe(card); });
  }

  var industryTrack = document.querySelector('#trusted-carousel .carousel-track');
  if (industryTrack) {
    var industryLoop = industryTrack.querySelector('.client-strip-list').cloneNode(true);
    industryLoop.setAttribute('aria-hidden', 'true');
    industryLoop.classList.add('client-strip-repeat');
    industryTrack.appendChild(industryLoop);
    industryTrack.classList.add('industry-loop');
  }

  var orbit = document.querySelector('.industry-orbit');
  if (orbit && industryTrack) {
    var orbitPreview = orbit.querySelector('.industry-orbit-preview');
    var orbitTitle = orbitPreview.querySelector('strong');
    var orbitBrands = orbitPreview.querySelector('.industry-orbit-preview-brands');
    var orbitFeedback = orbit.querySelector('.industry-orbit-feedback');
    var orbitButtons = orbit.querySelectorAll('.industry-orbit-bubble');
    var activeIndustry = null;

    function showIndustry(button) {
      if (activeIndustry === button) return;
      hideIndustry();
      activeIndustry = button;
      button.classList.add('is-current');
      var industry = button.getAttribute('aria-label');
      var palette = getComputedStyle(button);
      orbitTitle.textContent = industry;
      orbitPreview.style.setProperty('--industry-ink', palette.getPropertyValue('--industry-ink'));
      orbitPreview.style.setProperty('--industry-bg', palette.getPropertyValue('--industry-bg'));
      var names = [];
      button.dataset.projects.split(' ').filter(Boolean).forEach(function (key) {
        var brand = industryTrack.querySelector('[data-orbit-brand="' + key + '"] :is(.client-strip-wordmark, .client-strip-original)');
        if (!brand) return;
        orbitBrands.appendChild(brand.cloneNode(true));
        names.push(brand.alt || brand.textContent.trim().replace(/\s+/g, ' '));
      });
      orbitPreview.hidden = false;
      orbitFeedback.textContent = [industry].concat(names).join('. ');
    }

    function hideIndustry() {
      if (activeIndustry) activeIndustry.classList.remove('is-current');
      activeIndustry = null;
      orbitPreview.hidden = true;
      orbitBrands.replaceChildren();
      orbitFeedback.textContent = '';
    }

    orbitButtons.forEach(function (button) {
      button.addEventListener('pointerenter', function (event) {
        if (event.pointerType !== 'touch') showIndustry(button);
      });
      button.addEventListener('focus', function () { showIndustry(button); });
      button.addEventListener('click', function () { showIndustry(button); });
    });
    orbit.addEventListener('pointerleave', function () {
      if (orbit.contains(document.activeElement)) showIndustry(document.activeElement);
      else hideIndustry();
    });
    orbit.addEventListener('focusout', function (event) {
      if (!orbit.contains(event.relatedTarget) && !orbit.matches(':hover')) hideIndustry();
    });
    document.addEventListener('click', function (event) {
      if (!orbit.contains(event.target)) hideIndustry();
    });
    orbit.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') hideIndustry();
    });
  }

  // 3. Back to top button
  var backToTopBtn = document.querySelector('.back-to-top');
  function handleBackToTop() {
    if (!backToTopBtn) return;
    if (window.scrollY > 300) {
      backToTopBtn.classList.add('visible');
    } else {
      backToTopBtn.classList.remove('visible');
    }
  }
  window.addEventListener('scroll', handleBackToTop);
  handleBackToTop();
  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', function (e) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: reducedMotion.matches ? 'instant' : 'smooth' });
    });
  }

  // 4. Counter animation (supports both .counter[data-target] and .stat-number[data-count])
  var counters = document.querySelectorAll('.counter[data-target], .stat-number[data-count]');
  function animateCounter(el) {
    var target = parseInt(el.getAttribute('data-target') || el.getAttribute('data-count'), 10);
    if (isNaN(target)) return;
    var duration = 2000;
    var startTime = performance.now();
    function step(currentTime) {
      var elapsed = currentTime - startTime;
      var progress = Math.min(elapsed / duration, 1);
      // Ease out cubic
      var easedProgress = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.floor(easedProgress * target).toLocaleString();
      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = target.toLocaleString();
      }
    }
    requestAnimationFrame(step);
  }
  if (counters.length > 0 && !reducedMotion.matches && typeof IntersectionObserver !== 'undefined') {
    var counterObserver = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.3 });
    counters.forEach(function (counter) { counterObserver.observe(counter); });
  }

  // 5. Portfolio filtering
  var filterButtons = document.querySelectorAll('.portfolio-filter-btn');
  var portfolioItems = document.querySelectorAll('.portfolio-item');
  filterButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      updateFilterButtons(filterButtons, btn);
      var filterValue = btn.getAttribute('data-filter');
      portfolioItems.forEach(function (item) {
        item.hidden = filterValue !== 'all' && !item.dataset.category.split(/\s+/).includes(filterValue);
      });
    });
  });

  // 6. FAQ tab filtering
  var faqTabs = document.querySelectorAll('.faq-tab-btn');
  var faqItems = document.querySelectorAll('.faq-item');
  faqTabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      updateFilterButtons(faqTabs, tab);
      var category = this.getAttribute('data-category');
      faqItems.forEach(function (item) {
        item.style.display = (category === 'all' || item.getAttribute('data-category') === category) ? '' : 'none';
      });
    });
  });

  function updateFilterButtons(buttons, selected) {
    buttons.forEach(function (button) {
      var active = button === selected;
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', String(active));
    });
  }

  var bookingClock = new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'Asia/Kolkata', dateStyle: 'short', timeStyle: 'short', hourCycle: 'h23'
  });

  function currentBookingTime() {
    var parts = bookingClock.formatToParts(new Date());
    var values = Object.fromEntries(parts.map(function (part) { return [part.type, part.value]; }));
    return { date: values.year + '-' + values.month + '-' + values.day, time: values.hour + ':' + values.minute };
  }

  function requestBooking(date, time, recipient) {
    var preferred = bookingClock.format(new Date(date + 'T' + time + ':00+05:30'));
    var body = 'Hello Channel IT,\n\nI’d like to request a call on ' + preferred +
      ' IST. Please let me know if this time works.';
    window.location.href = recipient + '?subject=' + encodeURIComponent('Call request') + '&body=' + encodeURIComponent(body);
  }

  var bookingLink = document.querySelector('.nav-booking-link');
  if (bookingLink && typeof HTMLDialogElement !== 'undefined') {
    var bookingDialog = document.createElement('dialog');
    bookingDialog.className = 'booking-picker';
    bookingDialog.setAttribute('aria-labelledby', 'booking-picker-title');
    bookingDialog.innerHTML = `
      <header class="booking-picker-header">
        <span class="booking-picker-icon"><i class="bi bi-calendar-event" aria-hidden="true"></i></span>
        <div><h2 id="booking-picker-title">Book a call</h2><p>Talk through your project with Channel IT</p></div>
        <form method="dialog"><button type="submit" aria-label="Close booking picker" autofocus>×</button></form>
      </header>
      <div class="booking-picker-body">
        <section aria-label="Choose a date">
          <div class="booking-picker-month">
            <button type="button" data-month-step="-1" aria-label="Previous month">‹</button>
            <strong aria-live="polite"></strong>
            <button type="button" data-month-step="1" aria-label="Next month">›</button>
          </div>
          <div class="booking-picker-grid" aria-hidden="true">
            <span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span>
          </div>
          <div class="booking-picker-grid booking-picker-dates" role="group" aria-label="Preferred date"></div>
        </section>
        <section class="booking-picker-time" aria-label="Choose a time">
          <h3 aria-live="polite"></h3>
          <p><i class="bi bi-globe2" aria-hidden="true"></i> India Standard Time</p>
          <div class="booking-picker-times" role="group" aria-label="Preferred time"></div>
        </section>
      </div>
      <footer class="booking-picker-footer">
        <p>Request a preferred time by email. We’ll reply to confirm.</p>
        <button type="button" class="btn btn-primary-custom" disabled>Open email request <i class="bi bi-arrow-up-right" aria-hidden="true"></i></button>
      </footer>`;
    document.body.appendChild(bookingDialog);
    bookingLink.setAttribute('aria-haspopup', 'dialog');

    var calendarMonth = bookingDialog.querySelector('.booking-picker-month strong');
    var calendarDays = bookingDialog.querySelector('.booking-picker-dates');
    var dateHeading = bookingDialog.querySelector('.booking-picker-time h3');
    var calendarTimes = bookingDialog.querySelector('.booking-picker-times');
    var previousMonth = bookingDialog.querySelector('[data-month-step="-1"]');
    var calendarSubmit = bookingDialog.querySelector('.booking-picker-footer button');
    var monthLabel = new Intl.DateTimeFormat('en-IN', { month: 'long', year: 'numeric', timeZone: 'UTC' });
    var dayLabel = new Intl.DateTimeFormat('en-IN', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });
    var visibleMonth;
    var selectedDate = '';
    var selectedTime = '';

    function monthStart(date, offset = 0) {
      return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + offset, 1));
    }

    function renderBookingTimes() {
      calendarTimes.replaceChildren();
      calendarSubmit.disabled = !selectedTime;
      dateHeading.textContent = selectedDate ? dayLabel.format(new Date(selectedDate + 'T00:00:00Z')) : 'Choose a date first';
      if (!selectedDate) return;

      var now = currentBookingTime();
      for (var slot = 18; slot < 36; slot++) {
        var hour = Math.floor(slot / 2);
        var minute = slot % 2 ? '30' : '00';
        var time = String(hour).padStart(2, '0') + ':' + minute;
        if (selectedDate === now.date && time <= now.time) continue;
        var button = document.createElement('button');
        button.type = 'button';
        button.dataset.time = time;
        button.textContent = (hour % 12 || 12) + ':' + minute + (hour < 12 ? ' am' : ' pm');
        button.setAttribute('aria-pressed', String(time === selectedTime));
        calendarTimes.append(button);
      }
    }

    function renderBookingDates() {
      var now = currentBookingTime();
      var year = visibleMonth.getUTCFullYear();
      var month = visibleMonth.getUTCMonth();
      calendarMonth.textContent = monthLabel.format(visibleMonth);
      previousMonth.disabled = visibleMonth <= monthStart(new Date(now.date + 'T00:00:00Z'));
      calendarDays.replaceChildren();

      var dayCount = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
      for (var day = 1; day <= dayCount; day++) {
        var date = new Date(Date.UTC(year, month, day));
        var dayOfWeek = date.getUTCDay();
        var key = date.toISOString().slice(0, 10);
        var button = document.createElement('button');
        button.type = 'button';
        button.textContent = day;
        button.dataset.date = key;
        button.setAttribute('aria-label', dayLabel.format(date));
        button.setAttribute('aria-pressed', String(key === selectedDate));
        button.disabled = key < now.date || dayOfWeek === 0 || dayOfWeek === 6 ||
          (key === now.date && now.time >= '17:30');
        if (day === 1) button.style.gridColumnStart = ((dayOfWeek + 6) % 7) + 1;
        calendarDays.append(button);
      }
    }

    bookingLink.addEventListener('click', function (event) {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      visibleMonth = monthStart(new Date(currentBookingTime().date + 'T00:00:00Z'));
      selectedDate = selectedTime = '';
      renderBookingDates();
      renderBookingTimes();
      bookingDialog.showModal();
    });

    bookingDialog.addEventListener('click', function (event) {
      var button = event.target.closest('button');
      if (!button) return;
      if (button.dataset.monthStep) {
        visibleMonth = monthStart(visibleMonth, Number(button.dataset.monthStep));
        selectedDate = selectedTime = '';
        renderBookingDates();
        renderBookingTimes();
      } else if (button.dataset.date) {
        selectedDate = button.dataset.date;
        selectedTime = '';
        calendarDays.querySelector('[aria-pressed="true"]')?.setAttribute('aria-pressed', 'false');
        button.setAttribute('aria-pressed', 'true');
        renderBookingTimes();
      } else if (button.dataset.time) {
        selectedTime = button.dataset.time;
        calendarTimes.querySelector('[aria-pressed="true"]')?.setAttribute('aria-pressed', 'false');
        button.setAttribute('aria-pressed', 'true');
        calendarSubmit.disabled = false;
      } else if (button === calendarSubmit && selectedDate && selectedTime) {
        requestBooking(selectedDate, selectedTime, 'mailto:info@channelit.co.in');
      }
    });
  }

  // 7. Contact form validation
  var contactForm = document.querySelector('#contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var isValid = true;
      contactForm.querySelectorAll('.is-invalid').forEach(clearInvalid);

      var nameField = contactForm.querySelector('[name="name"]');
      if (nameField && nameField.value.trim().length < 2) { isValid = false; markInvalid(nameField, 'Please enter your name.'); }

      var emailField = contactForm.querySelector('[name="email"]');
      if (emailField && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailField.value.trim())) { isValid = false; markInvalid(emailField, 'Please enter a valid email.'); }

      var messageField = contactForm.querySelector('[name="message"]');
      if (messageField && messageField.value.trim().length < 10) { isValid = false; markInvalid(messageField, 'Message must be at least 10 characters.'); }

      if (!isValid) {
        var firstError = contactForm.querySelector('.is-invalid');
        if (firstError) { firstError.focus(); firstError.scrollIntoView({ behavior: reducedMotion.matches ? 'instant' : 'smooth', block: 'center' }); }
        return;
      }

      var phone = contactForm.elements.phone.value.trim();
      var subject = contactForm.elements.subject;
      var title = subject.value ? subject.selectedOptions[0].text : 'General Inquiry';
      var body = 'Name: ' + nameField.value.trim() + '\nEmail: ' + emailField.value.trim();
      if (phone) body += '\nPhone: ' + phone;
      body += '\n\n' + messageField.value.trim();
      window.location.href = contactForm.action + '?subject=' + encodeURIComponent(title) + '&body=' + encodeURIComponent(body);
    });

    function markInvalid(field, message) {
      field.classList.add('is-invalid');
      var errorEl = document.createElement('div');
      errorEl.className = 'form-error text-danger';
      errorEl.id = field.id + '-error';
      field.setAttribute('aria-invalid', 'true');
      field.setAttribute('aria-describedby', errorEl.id);
      errorEl.style.fontSize = '0.85rem';
      errorEl.style.marginTop = '0.25rem';
      errorEl.textContent = message;
      field.parentNode.insertBefore(errorEl, field.nextSibling);
    }

    function clearInvalid(field) {
      field.classList.remove('is-invalid');
      field.removeAttribute('aria-invalid');
      field.removeAttribute('aria-describedby');
      var error = document.getElementById(field.id + '-error');
      if (error) error.remove();
    }

    contactForm.addEventListener('input', function (e) {
      if (e.target.classList.contains('is-invalid')) clearInvalid(e.target);
    });
  }

  // 8. Mark the current destination in the shared navigation.
  var localFile = window.location.protocol === 'file:';
  if (localFile) {
    document.querySelectorAll('a[href="./"], a[href^="./#"]').forEach(function (link) {
      link.setAttribute('href', 'index.html' + link.getAttribute('href').slice(2));
    });
  }
  var currentPath = window.location.pathname.split('/').pop() || 'index.html';
  if (navbar) {
    function markCurrentNavigation() {
      navbar.querySelectorAll('.nav-link.active, .mega-service-box.active, .dropdown-item.active').forEach(function (link) {
        link.classList.remove('active');
        link.removeAttribute('aria-current');
      });
      var isBlogArticle = currentPath.startsWith('blog-');
      var destination = isBlogArticle ? 'blogs.html' : currentPath;
      if (currentPath === 'index.html' && !localFile) destination = './';
      if (currentPath === 'service-details.html') destination += window.location.hash;
      var target = CSS.escape(destination);
      var currentLink = navbar.querySelector('.nav-link[href="' + target + '"], .mega-service-box[href="' + target + '"], .dropdown-item[href="' + target + '"]');
      if (currentLink) {
        currentLink.classList.add('active');
        if (!isBlogArticle) currentLink.setAttribute('aria-current', 'page');
        var dropdown = currentLink.closest('.dropdown-menu');
        var dropdownToggle = dropdown && document.getElementById(dropdown.getAttribute('aria-labelledby'));
        if (dropdownToggle) dropdownToggle.classList.add('active');
      }
      if (currentPath === 'service-details.html' || (currentLink && currentLink.closest('.dropdown-mega'))) {
        navbar.querySelector('#servicesMegaDropdown').classList.add('active');
      }
    }

    markCurrentNavigation();
    if (currentPath === 'service-details.html') window.addEventListener('hashchange', markCurrentNavigation);
  }

  // 9. Initialize AOS
  if (typeof AOS !== 'undefined' && !reducedMotion.matches) {
    AOS.init({
      duration: 800,
      once: true,
      offset: 80,
      easing: 'ease-out-cubic'
    });
  }

  // Keep the desktop mega menu and add a compact accordion to collapsed navigation.
  var servicesToggle = document.getElementById('servicesMegaDropdown');
  var servicesMenu = servicesToggle?.nextElementSibling;
  if (servicesMenu?.classList.contains('mega-menu-services')) {
    var mobileNavigation = window.matchMedia('(max-width: 991.98px)');
    var pillarButtons = Array.from(servicesMenu.querySelectorAll('.mega-pillar-col'), function (pillar, index) {
      var heading = pillar.querySelector('.mega-pillar-header');
      var title = heading.querySelector('.mega-pillar-title');
      var tagline = title.querySelector('.mega-pillar-tagline');
      var services = pillar.querySelector('.mega-cards-stack');
      var button = document.createElement('button');
      var label = document.createElement('span');
      var name = document.createElement('strong');
      var description = document.createElement('small');
      var chevron = document.createElement('i');
      var icon = heading.querySelector('.mega-pillar-icon').cloneNode(true);

      button.type = 'button';
      button.className = 'mobile-service-pillar';
      button.setAttribute('aria-expanded', 'false');
      services.id = 'mobile-services-pillar-' + index;
      button.setAttribute('aria-controls', services.id);
      name.textContent = title.firstChild.textContent.trim();
      description.textContent = tagline.textContent.trim();
      icon.setAttribute('aria-hidden', 'true');
      chevron.className = 'ti ti-chevron-down';
      chevron.setAttribute('aria-hidden', 'true');
      label.append(name, description);
      button.append(icon, label, chevron);
      heading.after(button);

      button.addEventListener('click', function (event) {
        // Bootstrap closes menus when a click bubbles to the document.
        event.stopPropagation();
        var open = button.getAttribute('aria-expanded') !== 'true';
        pillarButtons.forEach(function (option) {
          option.setAttribute('aria-expanded', String(option === button && open));
        });
        if (open) button.scrollIntoView({ block: 'nearest' });
      });
      return button;
    });

    function resetServicePillars() {
      pillarButtons.forEach(function (button) { button.setAttribute('aria-expanded', 'false'); });
    }

    servicesMenu.classList.add('has-mobile-service-pillars');
    servicesToggle.addEventListener('hidden.bs.dropdown', resetServicePillars);
    mobileNavigation.addEventListener('change', resetServicePillars);
  }

  var insightsToggle = document.getElementById('insightsDropdown');
  if (insightsToggle && typeof bootstrap !== 'undefined') {
    var insights = insightsToggle.closest('.dropdown');
    var insightsMenu = insights.querySelector('.dropdown-menu');
    var insightsDropdown = bootstrap.Dropdown.getOrCreateInstance(insightsToggle);
    var desktopHover = window.matchMedia('(min-width: 992px) and (hover: hover)');
    insights.addEventListener('pointerenter', function (event) {
      if (event.pointerType === 'mouse' && desktopHover.matches) insightsDropdown.show();
    });
    insights.addEventListener('pointerleave', function (event) {
      if (event.pointerType === 'mouse' && desktopHover.matches && !insightsMenu.contains(document.activeElement)) {
        insightsDropdown.hide();
      }
    });
  }

  // Close the mobile navigation after selecting any destination.
  var navbarCollapse = document.getElementById('navbarNav');
  if (navbarCollapse) {
    navbarCollapse.addEventListener('click', function (event) {
      var link = event.target.closest('a[href]');
      if (!link || link.classList.contains('dropdown-toggle') || !navbarCollapse.classList.contains('show')) return;
      bootstrap.Collapse.getInstance(navbarCollapse)?.hide();
    });
  }

  // 13. Auto-select contact form service from URL params (?service=...)
  var urlParams = new URLSearchParams(window.location.search);
  var serviceParam = urlParams.get('service');
  if (serviceParam) {
    var subjectSelect = document.querySelector('select[name="subject"]');
    if (subjectSelect) {
      var matchFound = false;
      for (var i = 0; i < subjectSelect.options.length; i++) {
        if (subjectSelect.options[i].value.toLowerCase() === serviceParam.toLowerCase()) {
          subjectSelect.selectedIndex = i;
          matchFound = true;
          break;
        }
      }
      if (!matchFound) {
        for (var j = 0; j < subjectSelect.options.length; j++) {
          if (subjectSelect.options[j].value.toLowerCase().indexOf(serviceParam.toLowerCase()) !== -1) {
            subjectSelect.selectedIndex = j;
            break;
          }
        }
      }
    }
  }

});
