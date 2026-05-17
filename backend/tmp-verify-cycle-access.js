const fetch = globalThis.fetch;
(async () => {
  try {
    const login = await fetch('http://localhost:5000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'bob.wilson@atomquest.com', password: 'Password@123' }),
    });
    const body = await login.json();
    console.log('login', login.status, body);
    if (!body.success) return;
    const cycles = await fetch('http://localhost:5000/api/admin/cycles', {
      headers: { Authorization: 'Bearer ' + body.data.token },
    });
    console.log('cycles', cycles.status, await cycles.text());
  } catch (e) {
    console.error(e);
  }
})();