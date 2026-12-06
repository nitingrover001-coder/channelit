const scenarios = {
  booking: [
    'Can I book a consultation this week?',
    'I can help with that. What would you like to discuss, and do mornings or afternoons work better for you?',
    'Collect topic and availability, then check the booking calendar before offering a time.'
  ],
  hours: [
    'What time are you open on Saturday?',
    'Our sample office is open on Saturdays from 10 am to 2 pm. Would you like help arranging a visit?',
    'Look up Saturday opening hours in the approved information and offer a relevant next step.'
  ],
  handoff: [
    'I need to change a booking and speak to someone.',
    'I’ll route you to a team member. Please share your booking reference so they can pick up from here.',
    'Request the booking reference and pass the conversation to the team for review.'
  ]
};

const scenarioButtons = document.querySelectorAll('[data-chatbot-scenario]');
const demoFields = [
  ['chatbot-demo-customer', 'Customer'],
  ['chatbot-demo-assistant', 'Assistant'],
  ['chatbot-demo-route', 'Workflow route']
];

scenarioButtons.forEach((button) => {
  button.addEventListener('click', () => {
    const scenario = scenarios[button.dataset.chatbotScenario];
    scenarioButtons.forEach((item) => item.setAttribute('aria-pressed', String(item === button)));
    demoFields.forEach(([id, label], index) => {
      const heading = document.createElement('strong');
      heading.textContent = label;
      document.getElementById(id).replaceChildren(heading, document.createElement('br'), scenario[index]);
    });
  });
});
