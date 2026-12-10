/* Interactive examples with fictional data. */
function animateDemo(element) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  element.getAnimations().forEach(animation => animation.cancel());
  element.animate([
    { opacity: 0.5, transform: 'translateY(6px)' },
    { opacity: 1, transform: 'translateY(0)' }
  ], { duration: 240, easing: 'ease-out' });
}

const app = document.querySelector('[data-app-demo]');
if (app) {
  const devices = [...app.querySelectorAll('[data-app-device]')];
  const caption = app.querySelector('[data-device-caption]');
  const platformButtons = [...app.querySelectorAll('button[data-platform]')];
  const energy = app.querySelector('.app-energy-display');
  const energyScreen = energy.querySelector('.energy-app');

  platformButtons.forEach(button => {
    button.addEventListener('click', () => {
      const platform = button.dataset.platform;
      if (app.dataset.platform === platform) return;
      app.dataset.platform = platform;
      platformButtons.forEach(option => option.setAttribute('aria-pressed', String(option === button)));
      const target = devices.find(device => device.dataset.appDevice === platform);
      devices.forEach(device => { device.hidden = device !== target; });
      target.append(energy);
      caption.textContent = platform === 'android'
        ? 'Android foldable preview. Explore the same dashboard in a wider layout.'
        : 'iOS preview. Compare solar and grid use, then try an EV charging plan.';
      animateDemo(target);
    });
  });

  const screenLinks = energy.querySelectorAll('[data-screen-link]');
  screenLinks.forEach(button => button.addEventListener('click', () => {
    const name = button.dataset.screenLink;
    energy.querySelectorAll('[data-screen]').forEach(panel => { panel.hidden = panel.dataset.screen !== name; });
    screenLinks.forEach(option => option.setAttribute('aria-pressed', String(option === button)));
    energyScreen.scrollTop = 0;
    animateDemo(energy.querySelector('[data-screen="' + name + '"]'));
  }));

  const energyModes = energy.querySelectorAll('[data-energy-mode]');
  const energyScenarios = {
    day: ['12:30 pm', 'Solar is powering your home', '4.8 kW', '2.1 kW', '+1.4 kW', 'Exporting 1.3 kW', 'Charging from surplus solar'],
    night: ['7:00 pm', 'Battery and grid are powering your home', '0 kW', '2.4 kW', '−1.6 kW', 'Importing 0.8 kW', 'Discharging to support your home']
  };
  energyModes.forEach(button => button.addEventListener('click', () => {
    const mode = button.dataset.energyMode;
    energy.dataset.energyPeriod = mode;
    energyModes.forEach(option => option.setAttribute('aria-pressed', String(option === button)));
    const values = energyScenarios[mode];
    ['period', 'headline', 'solar', 'home', 'battery', 'grid', 'note'].forEach((part, index) => {
      energy.querySelector('[data-energy-' + part + ']').textContent = values[index];
    });
    energy.querySelector('[data-energy-feedback]').textContent = values[1] + '. ' + values[5] + '.';
    animateDemo(energy.querySelector('.energy-live'));
  }));

  const chargeModes = energy.querySelectorAll('[data-charge-mode]');
  const chargePlan = energy.querySelector('.energy-plan');
  const chargeFeedback = energy.querySelector('[data-charge-feedback]');
  let chargeMode = 'evening';
  chargeModes.forEach(button => button.addEventListener('click', () => {
    chargeMode = button.dataset.chargeMode;
    const daylight = chargeMode === 'daylight';
    chargeModes.forEach(option => option.setAttribute('aria-pressed', String(option === button)));
    chargePlan.dataset.chargePeriod = chargeMode;
    energy.querySelector('[data-charge-value]').textContent = daylight ? '2 kWh from the grid' : '6 kWh from the grid';
    energy.querySelector('[data-charge-summary]').textContent = daylight
      ? 'Daylight charging uses 4 kWh solar and 2 kWh grid power in this example.'
      : 'Evening charging uses 0 kWh solar and 6 kWh grid power in this example.';
    chargeFeedback.textContent = '';
    animateDemo(energy.querySelector('.energy-plan-result'));
  }));
  energy.querySelector('[data-charge-save]').addEventListener('click', () => {
    const time = chargeMode === 'daylight' ? '12:30 pm' : '7 pm';
    chargeFeedback.textContent = 'Sample schedule saved for ' + time + '. No device was changed.';
  });
}

const crm = document.querySelector('[data-crm-demo]');
if (crm) {
  const steps = [...crm.querySelectorAll('[data-crm-stage]')];
  const record = crm.querySelector('.crm-demo-record');
  const source = crm.querySelector('[data-crm-source]');
  const details = crm.querySelector('[data-crm-details]');
  const action = crm.querySelector('[data-crm-action]');
  const stages = [
    ['Website form', 'A retailer needs pricing for 500 cartons. The enquiry has been assigned to the sales team.', 'Qualify lead'],
    ['Sales review', 'Quantity and delivery area confirmed. Sales can now prepare a quote with the right terms.', 'Send sample quote'],
    ['Follow-up scheduled', 'Quote recorded. A follow-up task reminds the owner to check whether the buyer is ready to order.', 'Replay example']
  ];
  let stage = 0;
  action.addEventListener('click', () => {
    steps[stage].removeAttribute('aria-current');
    stage = (stage + 1) % stages.length;
    steps[stage].setAttribute('aria-current', 'step');
    [source.textContent, details.textContent, action.textContent] = stages[stage];
    animateDemo(record);
  });
}
