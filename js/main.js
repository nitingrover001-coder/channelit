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

  var trustedCarousel = document.getElementById('trusted-carousel');
  if (trustedCarousel) {
    var logoTiles = trustedCarousel.querySelectorAll('.sample-logo');
    var motionToggle = document.querySelector('.trusted-motion-toggle');
    var motionLabel = motionToggle.querySelector('span');
    var motionIcon = motionToggle.querySelector('i');
    trustedCarousel.dataset.motion = 'playing';
    motionToggle.hidden = false;
    window.setInterval(function () {
      if (reducedMotion.matches || document.hidden || trustedCarousel.dataset.motion !== 'playing'
        || trustedCarousel.matches(':hover, :focus-within')) return;
      var remaining = trustedCarousel.scrollWidth - trustedCarousel.clientWidth - trustedCarousel.scrollLeft;
      if (remaining <= 2) {
        trustedCarousel.scrollTo({left: 0, behavior: 'smooth'});
      } else {
        var step = logoTiles[1].offsetLeft - logoTiles[0].offsetLeft;
        trustedCarousel.scrollBy({left: step, behavior: 'smooth'});
      }
    }, 4600);
    motionToggle.addEventListener('click', function () {
      var paused = trustedCarousel.dataset.motion === 'playing';
      trustedCarousel.dataset.motion = paused ? 'paused' : 'playing';
      motionLabel.textContent = paused ? 'Play carousel' : 'Pause carousel';
      motionIcon.className = paused ? 'bi bi-play-fill' : 'bi bi-pause-fill';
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
        item.hidden = filterValue !== 'all' && item.getAttribute('data-category') !== filterValue;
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

  // 12. Service pillar filtering (Build. Automate. Grow.)
  var pillarFilterBtns = document.querySelectorAll('.btn-filter-pillar');
  var pillarGroups = document.querySelectorAll('.service-pillar-group');
  if (pillarFilterBtns.length > 0 && pillarGroups.length > 0) {
    pillarFilterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        updateFilterButtons(pillarFilterBtns, btn);
        var filter = this.getAttribute('data-filter');
        pillarGroups.forEach(function (group) {
          group.hidden = filter !== 'all' && group.getAttribute('data-pillar') !== filter;
        });
      });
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
