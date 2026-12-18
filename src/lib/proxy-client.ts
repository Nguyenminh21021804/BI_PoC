import https from "node:https";

const UPSTREAM_ORIGIN = "https://testskdn.dkkd.gov.vn";

// In-memory cache for nginx BPC cookie
let cachedBpcCookie: string | null = null;

// Allow connecting to the government test/staging server with untrusted intermediate CA
const insecureAgent = new https.Agent({
  rejectUnauthorized: false,
});

interface RawResponse {
  status: number;
  headers: Record<string, string | string[] | undefined>;
  body: Buffer;
}

function httpsRequest(
  urlStr: string,
  cookieHeader?: string
): Promise<RawResponse> {
  return new Promise((resolve, reject) => {
    const url = new URL(urlStr);
    const req = https.request(
      {
        hostname: url.hostname,
        port: url.port || 443,
        path: url.pathname + url.search,
        method: "GET",
        agent: insecureAgent,
        headers: {
          Accept: "application/json, text/plain, */*",
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)",
          ...(cookieHeader ? { Cookie: cookieHeader } : {}),
        },
      },
      (res) => {
        const chunks: Buffer[] = [];
        res.on("data", (chunk) => chunks.push(Buffer.from(chunk)));
        res.on("end", () => {
          resolve({
            status: res.statusCode ?? 500,
            headers: res.headers,
            body: Buffer.concat(chunks),
          });
        });
      }
    );

    req.on("error", reject);
    req.setTimeout(15000, () => {
      req.destroy(new Error("Upstream request timeout"));
    });
    req.end();
  });
}

function extractBpcCookie(setCookie: string | string[] | undefined): string | null {
  if (!setCookie) return null;
  const list = Array.isArray(setCookie) ? setCookie : [setCookie];
  for (const item of list) {
    const match = /BPC=([^;]+)/.exec(item);
    if (match) return `BPC=${match[1]}`;
  }
  return null;
}

export async function proxyGet(pathAndQuery: string): Promise<{
  status: number;
  contentType: string;
  body: Buffer;
  contentDisposition?: string;
}> {
  const targetUrl = `${UPSTREAM_ORIGIN}${pathAndQuery}`;

  let res = await httpsRequest(targetUrl, cachedBpcCookie ?? undefined);

  // Handle nginx 307 BPC cookie challenge
  if (res.status === 307 || res.status === 302) {
    const newCookie = extractBpcCookie(res.headers["set-cookie"]);
    if (newCookie) {
      cachedBpcCookie = newCookie;
      res = await httpsRequest(targetUrl, cachedBpcCookie);
    }
  }

  const contentType =
    (Array.isArray(res.headers["content-type"])
      ? res.headers["content-type"][0]
      : res.headers["content-type"]) ?? "application/json; charset=utf-8";

  const contentDisposition = Array.isArray(res.headers["content-disposition"])
    ? res.headers["content-disposition"][0]
    : res.headers["content-disposition"];

  return {
    status: res.status,
    contentType,
    body: res.body,
    contentDisposition,
  };
}
