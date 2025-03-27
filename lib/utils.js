export function cleanIP(ip) {
  // Handle IPv6-mapped IPv4 and multiple IPs (x-forwarded-for)
  return ip
    .split(",")[0]
    .trim()
    .replace(/^::ffff:/, "");
}
