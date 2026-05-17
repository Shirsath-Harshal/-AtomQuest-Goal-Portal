const fetch = globalThis.fetch;
(async () => {
  try {
    const login = await fetch('http://localhost:5000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'bob.wilson@atomquest.com', password: 'Password@123' }),
    });
    const loginBody = await login.json();
    console.log('login', loginBody.success, loginBody.message || '');
    if (!loginBody.success) return;
    const token = loginBody.data.token;
    const goalsRes = await fetch('http://localhost:5000/api/goals', {
      headers: { Authorization: 'Bearer ' + token },
    });
    console.log('goals', await goalsRes.json());
    const checkinRes = await fetch('http://localhost:5000/api/checkins', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
      body: JSON.stringify({ goalId: 31, quarter: 'Q1', actualAchievement: 45, status: 'ON_TRACK', employeeComment: 'testing q1' }),
    });
    console.log('submit status', checkinRes.status);
    console.log('submit body', await checkinRes.json());
  } catch (e) {
    console.error(e);
  }
})();