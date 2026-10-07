export const GROUP_HOSTS = new Set(["shakilagrup.com", "www.shakilagrup.com"]);

export function resolveHostname(headers: Pick<Headers, "get">) {
  const forwardedHost = headers.get("x-forwarded-host");
  return (forwardedHost ?? headers.get("host") ?? "")
    .split(",")[0]
    ?.trim()
    .split(":")[0]
    ?.toLowerCase();
}

export function isGroupHost(headers: Pick<Headers, "get">) {
  const hostname = resolveHostname(headers);
  return Boolean(hostname && GROUP_HOSTS.has(hostname));
}
