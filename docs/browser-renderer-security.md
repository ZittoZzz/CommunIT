# Public browser renderer boundary

AWS and learning-catalog rendering uses `backend/browser_transport.py`,
`backend/browser_isolation.py` and `scripts/public-browser-transport.cjs`.
Only previously approved public roots reach these renderers; a failed normal
public/robots read is still never a reason to render around access restrictions.

Chromium runs in mandatory Linux user/network/PID namespaces. It cannot connect
directly to host loopback, LAN, metadata services or the Internet. Node fulfills
HTTP resources through a private 0600 Unix socket in a 0700 temporary directory.
The broker uses the collector's `PublicSession`, which connects to validated
numeric public addresses while preserving hostname/TLS verification. No proxies,
browser cookies, authorization headers, request bodies or ambient `.netrc`
credentials are used. Only reviewed HTTPS hosts and GET/HEAD requests are allowed.
Service workers and WebSockets are blocked; there is no `route.continue` fallback.

Responses are streamed and bounded at 4 MB each and 24 MB overall, including
robots bodies. Robots and redirect requests share the request/time budgets.
Redirect locations are validated, redirect bodies are discarded and chains are
limited to one redirect. Cookies and transfer/content-encoding headers are not
forwarded. Node receives only the small environment needed to launch the browser.
Parent-death signals, a PID namespace and final process cleanup bound descendants,
including detached browser process groups. Missing isolation fails the source.

Offline verification includes real Chromium with a mock public broker, private
address refusals, a raw TCP attempt against a listening host loopback socket,
robots/policy/body limits and timeout cleanup of detached descendants. This proves
local enforcement, not current vendor compatibility or VM capacity. Strict
anonymous transport can reject a catalogue that depends on cookies, writes or
additional redirects. Qualify approved live sources on the target host before
collection activation; never relax the network boundary as a fallback.

The implementation follows the documented [Playwright interception behavior](https://playwright.dev/docs/network)
and [Linux namespace isolation](https://www.kernel.org/pub/linux/docs/man-pages/book/man-pages-6.17.pdf).
