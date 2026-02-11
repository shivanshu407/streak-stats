module.exports = async (req, res) => {
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>🔥 Streak Stats — Preview</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: 'Segoe UI', Ubuntu, sans-serif;
      background: #0d1117;
      color: #c9d1d9;
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 40px 20px;
    }
    h1 {
      font-size: 2rem;
      color: #a500fd;
      margin-bottom: 8px;
    }
    .subtitle {
      color: #8b949e;
      font-size: 0.9rem;
      margin-bottom: 32px;
    }
    .controls {
      display: flex;
      gap: 12px;
      margin-bottom: 28px;
      flex-wrap: wrap;
      justify-content: center;
    }
    input, button {
      font-family: inherit;
      font-size: 0.9rem;
      padding: 10px 16px;
      border-radius: 8px;
      border: 1px solid #30363d;
      background: #161b22;
      color: #c9d1d9;
      outline: none;
      transition: border-color 0.2s;
    }
    input:focus { border-color: #a500fd; }
    button {
      background: #a500fd;
      color: white;
      border: none;
      cursor: pointer;
      font-weight: 600;
    }
    button:hover { background: #8b00d4; }
    .card-wrapper {
      background: #161b22;
      border-radius: 12px;
      padding: 24px;
      border: 1px solid #30363d;
      max-width: 540px;
      width: 100%;
    }
    .card-wrapper img {
      width: 100%;
      border-radius: 6px;
    }
    .url-box {
      margin-top: 20px;
      background: #0d1117;
      border: 1px solid #30363d;
      border-radius: 8px;
      padding: 12px;
      font-family: 'Consolas', monospace;
      font-size: 0.78rem;
      color: #a500fd;
      word-break: break-all;
      cursor: pointer;
      transition: border-color 0.2s;
    }
    .url-box:hover { border-color: #a500fd; }
    .copied {
      color: #3fb950;
      font-size: 0.8rem;
      margin-top: 6px;
      opacity: 0;
      transition: opacity 0.3s;
    }
    .copied.show { opacity: 1; }
    .options {
      margin-top: 16px;
      display: flex;
      gap: 10px;
      flex-wrap: wrap;
    }
    .options label {
      font-size: 0.8rem;
      color: #8b949e;
      display: flex;
      align-items: center;
      gap: 4px;
    }
    .options input[type="checkbox"] {
      width: 16px;
      height: 16px;
      padding: 0;
    }
  </style>
</head>
<body>
  <h1>🔥 Streak Stats</h1>
  <p class="subtitle">Your GitHub contribution streak as a beautiful SVG card</p>

  <div class="controls">
    <input id="username" type="text" placeholder="GitHub username" value="" />
    <button onclick="generate()">Generate</button>
  </div>

  <div class="card-wrapper">
    <img id="card" src="" alt="Streak Stats Card" />
    <div class="options">
      <label><input type="checkbox" id="hideBorder" onchange="generate()"> Hide border</label>
    </div>
    <div class="url-box" id="url" onclick="copyUrl()"></div>
    <div class="copied" id="copied">✓ Copied to clipboard!</div>
  </div>

  <script>
    function generate() {
      const u = document.getElementById('username').value.trim();
      if (!u) return;
      const hb = document.getElementById('hideBorder').checked;
      let url = '/api?user=' + encodeURIComponent(u);
      if (hb) url += '&hide_border=true';
      document.getElementById('card').src = url + '&_t=' + Date.now();
      const fullUrl = location.origin + url;
      document.getElementById('url').textContent = fullUrl;
    }
    function copyUrl() {
      const text = document.getElementById('url').textContent;
      if (!text) return;
      navigator.clipboard.writeText(text);
      const el = document.getElementById('copied');
      el.classList.add('show');
      setTimeout(() => el.classList.remove('show'), 2000);
    }
    document.getElementById('username').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') generate();
    });
  </script>
</body>
</html>`;

  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.status(200).send(html);
};
