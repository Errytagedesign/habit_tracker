export function getJWTExpirationISO(
  expiresIn: string,
  timeZone = 'Africa/Lagos',
) {
  // parsed duration string like 30m, 1h, 12h, 24h, or 7d
  // then return array
  const match = expiresIn.trim().match(/^(\d+)([smhd])$/i);

  if (!match) {
    throw new Error(`Invalid JWT_EXPIRES_IN format: "${expiresIn}"`);
  }

  //   this get duration number string value at it's index in the array and convert to number
  const value = parseInt(match[1], 10);

  //this get the duration unit e.g s, m, h, d etc and convert to lowercase
  const unit = match[2].toLowerCase();

  const multipliers: Record<string, number> = {
    s: 1000,
    m: 60 * 1000,
    h: 60 * 60 * 1000,
    d: 24 * 60 * 60 * 1000,
  };

  const expiresAtDate = new Date(Date.now() + value * multipliers[unit]);

  // 2. Format date parts and dynamic offset (e.g., "GMT+1" -> "+01:00")
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
    timeZoneName: 'longOffset',
  });

  const parts = Object.fromEntries(
    formatter.formatToParts(expiresAtDate).map((p) => [p.type, p.value]),
  );

  // Convert "GMT+01:00" -> "+01:00" (or "GMT" -> "Z" for UTC)
  const offset =
    parts.timeZoneName === 'GMT' ? 'Z' : parts.timeZoneName.replace('GMT', '');

  return `${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}:${parts.second}${offset}`;
}
