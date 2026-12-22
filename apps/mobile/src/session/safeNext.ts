// Where to go after signing in. The address comes from the link, so only screens of Tuti
// are accepted: "//other.site" or "/\\other.site" would take the person somewhere else.
export function safeNext(next: string | undefined): string {
  return next && /^\/(?![/\\])[^\\\s]*$/.test(next) ? next : "/";
}
