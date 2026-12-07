// No HTTP request leaves the network namespace. Only this private filesystem
// socket reaches the Python public-address/TLS/robots broker.
const fs = require('node:fs');
const http = require('node:http');

function isolatedTransport({brokerSocket, parentNetwork}) {
  // /sys may still be mounted from the host namespace. /proc/net is relative
  // to the reading process and reports this namespace's actual interfaces.
  const interfaces = process.platform === 'linux' ? fs.readFileSync('/proc/net/dev', 'utf8')
    .split('\n').filter(line => line.includes(':')).map(line => line.split(':')[0].trim()) : [];
  if (!brokerSocket || !parentNetwork || process.platform !== 'linux' ||
      fs.readlinkSync('/proc/self/ns/net') === parentNetwork ||
      interfaces.some(name => name !== 'lo'))
    throw Error('Public browser network isolation is required');
  return async function fulfill(route) {
    const request = route.request();
    if (!['GET', 'HEAD'].includes(request.method())) return route.abort();
    // Browsers cap redirect chains too; make the transport contract explicit.
    let previous = request.redirectedFrom(), redirects = 0;
    while (previous) { redirects++; previous = previous.redirectedFrom(); }
    if (redirects > 1) return route.abort();
    try {
      const payload = JSON.stringify({url: request.url(), method: request.method()});
      const value = await new Promise((resolve, reject) => {
        const req = http.request({socketPath: brokerSocket, path: '/resource', method: 'POST',
          headers: {'content-type': 'application/json', 'content-length': Buffer.byteLength(payload)},
          timeout: 60000}, response => {
          let size = 0; const chunks = [];
          response.on('data', chunk => {
            size += chunk.length;
            if (size > 5400000) { response.destroy(); reject(Error('Broker response too large')); }
            else chunks.push(chunk);
          });
          response.on('error', reject);
          response.on('end', () => {
            try {
              if (response.statusCode !== 200) throw Error('Resource refused');
              resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')));
            } catch (error) { reject(error); }
          });
        });
        req.on('timeout', () => req.destroy(Error('Broker timeout')));
        req.on('error', reject); req.end(payload);
      });
      await route.fulfill({status: value.status, headers: value.headers, body: Buffer.from(value.body, 'base64')});
    } catch { await route.abort().catch(() => {}); }
  };
}
module.exports = {isolatedTransport};
