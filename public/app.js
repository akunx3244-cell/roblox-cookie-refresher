const form = document.getElementById('refreshForm');
const cookieInput = document.getElementById('cookieInput');
const submitBtn = document.getElementById('submitBtn');
const result = document.getElementById('result');
const error = document.getElementById('error');
const cookieValue = document.getElementById('cookieValue');
const copyBtn = document.getElementById('copyBtn');
const statusMsg = document.getElementById('statusMsg');

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const cookie = cookieInput.value.trim();

  submitBtn.disabled = true;
  submitBtn.textContent = 'Memproses...';
  result.classList.add('hidden');
  error.classList.add('hidden');

  try {
    const response = await fetch('/api/refresh', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ cookie })
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      error.textContent = data.error || 'Gagal refresh cookie';
      error.classList.remove('hidden');
      return;
    }

    cookieValue.textContent = data.newCookie;
    statusMsg.textContent = data.message;
    result.classList.remove('hidden');
  } catch (err) {
    error.textContent = 'Terjadi kesalahan jaringan';
    error.classList.remove('hidden');
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = 'Refresh Cookie';
  }
});

copyBtn.addEventListener('click', () => {
  const text = cookieValue.textContent;
  navigator.clipboard.writeText(text).then(() => {
    const original = copyBtn.textContent;
    copyBtn.textContent = 'Disalin!';
    setTimeout(() => { copyBtn.textContent = original; }, 1500);
  });
});
