const { fetchStreakData } = require("../src/fetcher");
const { generateCard } = require("../src/card");

module.exports = async (req, res) => {
  const {
    user,
    hide_border = "false",
    border_radius = "6",
    background,
    accent,
    cache_seconds,
  } = req.query;

  if (!user) {
    res.setHeader("Content-Type", "image/svg+xml");
    return res.status(400).send(
      errorSVG("Missing ?user= parameter. Usage: /api?user=your-github-username")
    );
  }

  try {
    const token = process.env.GITHUB_TOKEN || process.env.PAT_1;

    if (!token) {
      throw new Error(
        "GITHUB_TOKEN required — add it in your Vercel project settings"
      );
    }

    const data = await fetchStreakData(user, token);

    const svg = generateCard(data, {
      hideBorder: hide_border === "true",
      borderRadius: parseInt(border_radius) || 6,
      background: background || null,
      accent: accent || null,
    });

    const seconds = Math.min(
      Math.max(parseInt(cache_seconds) || 3600, 1800),
      86400
    );
    res.setHeader(
      "Cache-Control",
      `public, max-age=${seconds}, s-maxage=${seconds}, stale-while-revalidate=${seconds}`
    );
    res.setHeader("Content-Type", "image/svg+xml");
    return res.status(200).send(svg);
  } catch (err) {
    console.error("Error generating streak card:", err);
    res.setHeader("Content-Type", "image/svg+xml");
    return res.status(500).send(errorSVG(err.message || "Something went wrong"));
  }
};

function errorSVG(message) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="495" height="120" viewBox="0 0 495 120">
  <rect width="495" height="120" rx="6" fill="#0d1117" stroke="#a500fd" stroke-width="1"/>
  <text x="247" y="42" text-anchor="middle" fill="#a500fd" font-family="'Segoe UI',Ubuntu,sans-serif" font-weight="700" font-size="14">🔥 Streak Stats — Error</text>
  <text x="247" y="72" text-anchor="middle" fill="#c9d1d9" font-family="'Consolas',monospace" font-size="11">${escapeXml(message)}</text>
  <text x="247" y="100" text-anchor="middle" fill="#8b949e" font-family="'Segoe UI',sans-serif" font-size="10">Usage: /api?user=your-github-username</text>
</svg>`.trim();
}

function escapeXml(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
