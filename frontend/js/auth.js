(function () {
  const form = document.getElementById('auth-form'), msg = document.getElementById('msg');
  let mode = 'login';
  const title = document.getElementById('title'), toggle = document.getElementById('toggle'), submit = document.getElementById('submit');
  toggle.addEventListener('click', () => {
    mode = mode === 'login' ? 'register' : 'login';
    title.textContent = mode === 'login' ? 'Sign in' : 'Create account';
    submit.textContent = mode === 'login' ? 'Sign in' : 'Create account';
    toggle.textContent = mode === 'login' ? 'Need an account? Register' : 'Have an account? Sign in';
    msg.textContent = '';
  });
  form.addEventListener('submit', async (e) => {
    e.preventDefault(); msg.className = 'status'; msg.textContent = 'Working…';
    try {
      const res = await fetch('/api/auth/' + mode, { method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: form.email.value, password: form.password.value }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      sessionStorage.setItem('veritas_token', data.token);
      msg.textContent = 'Signed in as ' + data.user.email + '.';
    } catch (err) { msg.className = 'status err'; msg.textContent = err.message || 'Request failed.'; }
  });
})();
