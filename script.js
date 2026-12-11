const byId = (id) => document.getElementById(id);

byId('year').textContent = new Date().getFullYear();

const themeButton = byId('theme');

function setTheme(isLight) {
  document.body.classList.toggle('light', isLight);
  themeButton.textContent = isLight ? '☀' : '☾';
}

setTheme(localStorage.getItem('qa-theme') === 'light');
themeButton.addEventListener('click', () => {
  const isLight = !document.body.classList.contains('light');
  setTheme(isLight);
  localStorage.setItem('qa-theme', isLight ? 'light' : 'dark');
});

const nav = document.querySelector('.nav nav');
byId('menu').addEventListener('click', () => nav.classList.toggle('open'));

nav.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => nav.classList.remove('open'));
});

function scrollBehavior() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
}

const progressBar = byId('progress');
const backToTop = byId('back-top');

function updateScrollControls() {
  const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
  const percent = scrollableHeight > 0 ? window.scrollY / scrollableHeight * 100 : 0;

  progressBar.style.width = `${Math.max(0, Math.min(percent, 100))}%`;
  backToTop.classList.toggle('visible', window.scrollY > 650);
}

window.addEventListener('scroll', updateScrollControls, { passive: true });
window.addEventListener('resize', updateScrollControls);
updateScrollControls();

backToTop.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: scrollBehavior() });
});

const amountInput = byId('amount');
const balanceInput = byId('balance');
const accountInput = byId('account');
const testResults = byId('test-results');
const status = byId('status');
const initialResults = testResults.innerHTML;

function renderResults(tests) {
  testResults.innerHTML = tests.map(({ name, pass, detail }) => `
    <div class="test">
      <span class="${pass ? 'pass' : 'fail'}" aria-label="${pass ? 'Passed' : 'Failed'}">
        ${pass ? '✓' : '✕'}
      </span>
      <div><b>${name}</b><small>${detail}</small></div>
    </div>
  `).join('');

  const passed = tests.filter((test) => test.pass).length;
  status.textContent = `${passed}/${tests.length} PASSED`;
}

byId('run').addEventListener('click', () => {
  const amount = amountInput.valueAsNumber;
  const balance = balanceInput.valueAsNumber;
  const account = accountInput.value.trim();
  const validAmount = Number.isFinite(amount) && amount > 0;
  const validBalance = Number.isFinite(balance) && balance >= 0;

  renderResults([
    {
      name: 'Amount is valid',
      pass: validAmount,
      detail: 'Transfer amount must be greater than zero.',
    },
    {
      name: 'Sufficient funds',
      pass: validAmount && validBalance && balance >= amount,
      detail: 'Amount must not exceed available balance.',
    },
    {
      name: 'Destination account format',
      pass: /^\d{8,12}$/.test(account),
      detail: 'Demo rule: Enter 8–12 numeric digits.',
    },
    {
      name: 'Balance input is valid',
      pass: validBalance,
      detail: 'Available balance must be zero or greater.',
    },
  ]);
});

byId('reset').addEventListener('click', () => {
  amountInput.value = amountInput.defaultValue;
  balanceInput.value = balanceInput.defaultValue;
  accountInput.value = accountInput.defaultValue;
  testResults.innerHTML = initialResults;
  status.textContent = 'READY';
});

const skillGroups = {
  automation: [
    'Java', 'Selenium WebDriver', 'Playwright (Java)', 'TestNG', 'JUnit',
    'Cucumber', 'Page Object Model', 'Maven', 'Gradle', 'Jenkins',
  ],
  manual: [
    'Test Planning', 'Test Data Management', 'Functional Testing',
    'Regression Testing', 'Integration Testing', 'Smoke Testing', 'UAT',
    'End-to-End Testing', 'Cross-Browser Testing', 'Jira', 'Splunk', 'Agile/Scrum',
  ],
  api: [
    'Postman', 'REST Assured', 'REST APIs', 'SOAP', 'SQL', 'JDBC',
    'Oracle', 'SQL Server', 'MySQL', 'JSON/XML Validation',
  ],
  domain: [
    'Pega PRPC', 'Healthcare Claims', 'Member Enrollment', 'Medicare Eligibility',
    'Benefits Verification', 'Provider Portals', 'HIPAA Requirements',
  ],
};

function renderSkills(filter) {
  const matchingGroups = Object.entries(skillGroups).filter(
    ([group]) => filter === 'all' || filter === group
  );

  byId('skill-list').innerHTML = matchingGroups.flatMap(([group, skills]) =>
    skills.map((skill) => `
      <span class="skill-pill">${skill}<small>${group.toUpperCase()}</small></span>
    `)
  ).join('');
}

function setActiveButton(buttons, activeButton) {
  buttons.forEach((button) => {
    const active = button === activeButton;
    button.classList.toggle('active', active);
    button.setAttribute('aria-pressed', String(active));
  });
}

const filterButtons = document.querySelectorAll('.filter');

filterButtons.forEach((button) => {
  button.addEventListener('click', () => {
    setActiveButton(filterButtons, button);
    renderSkills(button.dataset.filter);
  });
});

renderSkills('all');

const cases = {
  positive: {
    title: 'TC-001 · Valid transfer request',
    precondition: 'The sample account has sufficient available balance.',
    steps: [
      'Enter a positive transfer amount.',
      'Enter a balance greater than or equal to the amount.',
      'Provide an 8–12 digit destination account.',
      'Run the validations.',
    ],
    expected: 'All four sample validation checks pass.',
  },
  negative: {
    title: 'TC-002 · Insufficient balance',
    precondition: 'The sample balance is lower than the requested transfer.',
    steps: [
      'Enter a transfer amount of 600.',
      'Set the available balance to 500.',
      'Provide a valid destination account.',
      'Run the validations.',
    ],
    expected: 'The sufficient-funds check fails. The other three checks pass.',
  },
  api: {
    title: 'TC-003 · API response validation',
    precondition: 'An authorized API test environment and endpoint are available.',
    steps: [
      'Send an authorized request using a tool such as Postman.',
      'Check the HTTP status and response schema.',
      'Verify expected response fields and error handling.',
      'Compare the response data with the test expectations.',
    ],
    expected: 'The response status, schema, and data match the documented API contract.',
  },
};

function renderCase(key) {
  const testCase = cases[key];
  byId('case-content').innerHTML = `
    <div class="case-content-inner">
      <h4>${testCase.title}</h4>
      <p><b>Precondition:</b> ${testCase.precondition}</p>
      <ol>${testCase.steps.map((step) => `<li>${step}</li>`).join('')}</ol>
      <p><b>Expected result:</b> ${testCase.expected}</p>
    </div>
  `;
}

const caseButtons = document.querySelectorAll('.case-tab');

caseButtons.forEach((button) => {
  button.addEventListener('click', () => {
    setActiveButton(caseButtons, button);
    renderCase(button.dataset.case);
  });
});

renderCase('positive');

document.querySelectorAll('.project-jump').forEach((button) => {
  button.addEventListener('click', () => {
    const target = byId(button.dataset.target);

    if (target.id === 'cases') {
      target.hidden = false;
      button.setAttribute('aria-expanded', 'true');
      target.focus({ preventScroll: true });
    }

    target.scrollIntoView({ behavior: scrollBehavior() });
  });
});

const sections = document.querySelectorAll('.section-head, .card, .job, .edu > div, .reveal');

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.07 });

  sections.forEach((section) => {
    section.classList.add('reveal');
    observer.observe(section);
  });
} else {
  sections.forEach((section) => section.classList.add('visible'));
}
