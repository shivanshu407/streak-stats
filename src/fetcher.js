/**
 * Streak Stats — GitHub GraphQL Data Fetcher
 * Fetches contribution calendar data (includes private repo contributions)
 * and calculates streak statistics.
 */

async function graphqlRequest(query, variables, token) {
  const res = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: {
      Authorization: `bearer ${token}`,
      "Content-Type": "application/json",
      "User-Agent": "Streak-Stats-Card",
    },
    body: JSON.stringify({ query, variables }),
  });
  return res.json();
}

/**
 * Fetch streak data for a GitHub user.
 * Returns: totalContributions, currentStreak, longestStreak with date ranges.
 */
async function fetchStreakData(username, token) {
  const query = `
    query($username: String!) {
      user(login: $username) {
        contributionsCollection {
          contributionCalendar {
            totalContributions
            weeks {
              contributionDays {
                contributionCount
                date
              }
            }
          }
        }
      }
    }
  `;

  const result = await graphqlRequest(query, { username }, token);

  if (result.errors) {
    const msg = result.errors[0]?.message || "GraphQL query failed";
    throw new Error(msg);
  }

  const user = result.data?.user;
  if (!user) {
    throw new Error(`User "${username}" not found`);
  }

  const calendar = user.contributionsCollection.contributionCalendar;
  const allDays = calendar.weeks.flatMap((w) => w.contributionDays);
  const totalContributions = calendar.totalContributions;

  // Sort chronologically for longest streak calculation
  const chronological = [...allDays].sort(
    (a, b) => new Date(a.date) - new Date(b.date)
  );

  const firstDate = chronological[0]?.date;
  const todayStr = new Date().toISOString().split("T")[0];

  // Build a date → count map for O(1) lookups
  const dayMap = {};
  for (const d of allDays) {
    dayMap[d.date] = d.contributionCount;
  }

  // ── Current Streak ──────────────────────────────────────────
  // Walk backwards from today. If today has 0 contributions,
  // start from yesterday (today isn't over yet).
  let currentStreak = 0;
  let currentStreakStart = null;
  let currentStreakEnd = null;

  let checkDate = new Date(todayStr + "T00:00:00Z");

  if ((dayMap[todayStr] || 0) === 0) {
    checkDate.setUTCDate(checkDate.getUTCDate() - 1);
  }

  for (let i = 0; i < 400; i++) {
    const dateStr = checkDate.toISOString().split("T")[0];
    const count = dayMap[dateStr] || 0;

    if (count > 0) {
      currentStreak++;
      currentStreakStart = dateStr;
      if (!currentStreakEnd) currentStreakEnd = dateStr;
    } else {
      break;
    }

    checkDate.setUTCDate(checkDate.getUTCDate() - 1);
  }

  // ── Longest Streak ─────────────────────────────────────────
  let longestStreak = 0;
  let longestStreakStart = null;
  let longestStreakEnd = null;
  let tempStreak = 0;
  let tempStart = null;

  for (const day of chronological) {
    if (day.contributionCount > 0) {
      if (tempStreak === 0) tempStart = day.date;
      tempStreak++;

      if (tempStreak > longestStreak) {
        longestStreak = tempStreak;
        longestStreakStart = tempStart;
        longestStreakEnd = day.date;
      }
    } else {
      tempStreak = 0;
      tempStart = null;
    }
  }

  return {
    username,
    totalContributions,
    firstDate,
    currentDate: todayStr,
    currentStreak,
    currentStreakStart,
    currentStreakEnd,
    longestStreak,
    longestStreakStart,
    longestStreakEnd,
  };
}

module.exports = { fetchStreakData };
