// Helper functions
function caesarEncrypt(text, shift = 3) {
  return text.replace(/[a-zA-Z]/g, function(c) {
    const base = c <= 'Z' ? 65 : 97;
    return String.fromCharCode(((c.charCodeAt(0) - base + shift) % 26) + base);
  });
}
function caesarDecrypt(text, shift = 3) {
  return caesarEncrypt(text, 26 - (shift % 26));
}
function base64Encrypt(text) {
  try { return btoa(unescape(encodeURIComponent(text))); }
  catch(e){ return null; }
}
function base64Decrypt(text) {
  try { return decodeURIComponent(escape(atob(text))); }
  catch(e){ return null; }
}
function aesEncrypt(text, pass) {
  return CryptoJS.AES.encrypt(text, pass).toString();
}
function aesDecrypt(ciphertext, pass) {
  try {
    const bytes = CryptoJS.AES.decrypt(ciphertext, pass);
    const plain = bytes.toString(CryptoJS.enc.Utf8);
    return plain || null;
  } catch(e) { return null; }
}
// UI wiring
const plainEl = document.getElementById('plain');
const algoEl = document.getElementById('algo');
const passwordRow = document.getElementById('passwordRow');
const passwordEl = document.getElementById('password');
const encryptBtn = document.getElementById('encryptBtn');
const decryptBtn = document.getElementById('decryptBtn');
const cipherEl = document.getElementById('cipher');
const copyBtn = document.getElementById('copyBtn');
const messages = document.getElementById('messages');

algoEl.addEventListener('change', () => {
  if (algoEl.value === 'aes') passwordRow.classList.remove('hidden');
  else passwordRow.classList.add('hidden');
  messages.textContent = '';
});

function showMsg(text, isError=true) {
  messages.textContent = text;
  messages.style.color = isError ? '#b84747' : '#2a7a2a';
}

encryptBtn.addEventListener('click', () => {
  messages.textContent = '';
  const plain = plainEl.value.trim();
  const algo = algoEl.value;
  if (!plain) { showMsg('Please enter plain text.'); return; }
  if (!algo) { showMsg('Please select an algorithm.'); return; }

  let result = '';
  if (algo === 'caesar') {
    result = caesarEncrypt(plain, 3);
  } else if (algo === 'base64') {
    const r = base64Encrypt(plain);
    if (r === null) { showMsg('Base64 encoding failed.'); return; }
    result = r;
  } else if (algo === 'aes') {
    const pass = passwordEl.value;
    if (!pass) { showMsg('Enter password for AES.'); return; }
    result = aesEncrypt(plain, pass);
  } else {
    showMsg('Algorithm not supported.');
    return;
  }

  cipherEl.value = result;
  showMsg('Encrypted successfully.', false);
});

decryptBtn.addEventListener('click', () => {
  messages.textContent = '';
  const cipher = cipherEl.value.trim();
  const algo = algoEl.value;
  if (!cipher) { showMsg('No ciphertext to decrypt.'); return; }
  if (!algo) { showMsg('Select the algorithm used for encryption.'); return; }

  let plain = '';
  if (algo === 'caesar') {
    plain = caesarDecrypt(cipher, 3);
  } else if (algo === 'base64') {
    const r = base64Decrypt(cipher);
    if (r === null) { showMsg('Invalid Base64 ciphertext.'); return; }
    plain = r;
  } else if (algo === 'aes') {
    const pass = passwordEl.value;
    if (!pass) { showMsg('Enter password for AES.'); return; }
    const r = aesDecrypt(cipher, pass);
    if (r === null) { showMsg('AES decryption failed — wrong password or invalid ciphertext.'); return; }
    plain = r;
  } else {
    showMsg('Algorithm not supported.');
    return;
  }

  plainEl.value = plain;
  showMsg('Decrypted successfully.', false);
});

copyBtn.addEventListener('click', () => {
  const txt = cipherEl.value;
  if (!txt) { showMsg('Nothing to copy.'); return; }
  navigator.clipboard.writeText(txt).then(() => {
    showMsg('Ciphertext copied to clipboard.', false);
  }).catch(() => {
    showMsg('Copy failed — your browser may block clipboard access.');
  });
});
