import { Topic } from '@/types/domain'

export const frontendSecurity: Topic = {
  slug: 'frontend-security',
  name: 'Frontend Security',
  description: 'Defend against XSS, CSRF, supply chain attacks, and auth vulnerabilities with CSP, Trusted Types, OAuth PKCE, and secure architecture patterns',
  domainSlug: 'frontend',
  category: 'security',
  difficulty: 'intermediate',
  estimatedMinutes: 35,
  prerequisites: ['component-architecture', 'data-fetching'],
  relatedTopics: ['micro-frontends', 'real-time', 'build-systems'],
  tags: ['security', 'XSS', 'CSRF', 'CSP', 'OAuth', 'CORS', 'supply-chain', 'Trusted Types'],
  learn: {
    sections: [
      {
        id: 'xss-prevention',
        title: 'Cross-Site Scripting (XSS) Prevention',
        type: 'text',
        content: {
          body: 'XSS remains the most prevalent frontend vulnerability. An attacker injects malicious scripts that execute in the context of your application, gaining access to cookies, localStorage, DOM, and user sessions. Defense requires multiple layers: output encoding, Content Security Policy, and Trusted Types.',
          keyPoints: [
            'Stored XSS: malicious script saved in the database (e.g., comment field) and rendered to all users. Most dangerous.',
            'Reflected XSS: malicious script in URL parameters reflected back in the page (e.g., search results displaying the query unsanitized).',
            'DOM-based XSS: client-side JS reads from a tainted source (location.hash, postMessage) and writes to a dangerous sink (innerHTML, eval, document.write).',
            'Framework auto-escaping: React, Vue, Angular all escape string interpolation by default. The vulnerability surfaces when using dangerouslySetInnerHTML (React) or v-html (Vue).',
            'Content Security Policy (CSP): HTTP header that restricts which scripts can execute. script-src \'self\' blocks inline scripts and external scripts not from your domain. This is the strongest XSS mitigation.',
          ],
          realWorld: 'In 2018, a stored XSS in British Airways\' payment page (via injected script in the baggage claim handler) stole 380,000 credit card numbers. CSP with strict script-src would have blocked the injected script execution.',
        },
      },
      {
        id: 'csp-trusted-types',
        title: 'CSP & Trusted Types Deep Dive',
        type: 'text',
        content: {
          body: 'Content Security Policy and Trusted Types are the most powerful browser-native XSS defenses. CSP controls what resources can load and execute. Trusted Types enforce that only sanitized HTML/URLs can be assigned to dangerous DOM sinks — eliminating DOM XSS at the API level.',
          keyPoints: [
            'Strict CSP: use nonce-based CSP (script-src \'nonce-{random}\') instead of allowlisting domains. Each page load generates a unique nonce; only scripts with that nonce execute.',
            'CSP report-only mode: deploy CSP in report-only first (Content-Security-Policy-Report-Only) to detect violations without breaking the app. Monitor reports, then enforce.',
            'Trusted Types: a browser API that locks down dangerous DOM sinks (innerHTML, eval, script.src). You must create a TrustedHTML/TrustedScript via a policy function — raw strings are rejected.',
            'DOMPurify: battle-tested HTML sanitization library. Use it as the Trusted Types policy: createPolicy("default", { createHTML: (input) => DOMPurify.sanitize(input) })',
            'Combining CSP + Trusted Types provides defense-in-depth: CSP blocks external script injection; Trusted Types blocks DOM manipulation-based XSS.',
          ],
          realWorld: 'Google mandates Trusted Types in all new applications and has retrofitted them into Gmail and Google Drive. This single measure eliminated entire classes of DOM XSS vulnerabilities across Google properties.',
        },
      },
      {
        id: 'csrf-and-cookies',
        title: 'CSRF, Cookies & Same-Origin Policy',
        type: 'text',
        content: {
          body: 'Cross-Site Request Forgery tricks a user\'s browser into making authenticated requests to your app from a malicious site. Modern defenses rely on SameSite cookies, CSRF tokens, and careful cookie configuration.',
          keyPoints: [
            'CSRF attack: user is logged into bank.com. They visit evil.com which contains <img src="bank.com/transfer?to=attacker&amount=10000">. The browser sends bank.com cookies automatically.',
            'SameSite cookies: Set-Cookie: session=abc; SameSite=Strict (cookie not sent on cross-site requests at all) or SameSite=Lax (sent on top-level navigations but not AJAX/img/iframe).',
            'CSRF tokens: server generates a random token per session, included in forms/headers. The server validates the token on state-changing requests. Attacker cannot read the token due to same-origin policy.',
            'Cookie security flags: Secure (HTTPS only), HttpOnly (no JS access — mitigates XSS stealing cookies), SameSite (CSRF protection), Path (scope cookie to specific routes).',
            'Token-based auth (JWT in memory): storing auth tokens in JS memory (not cookies) eliminates CSRF entirely — requests require explicit Authorization header that cross-site requests cannot forge.',
          ],
          realWorld: 'GitHub uses SameSite=Lax cookies combined with CSRF tokens for state-changing operations. Their API uses token-based auth (no cookies) which is inherently CSRF-immune.',
        },
      },
      {
        id: 'oauth-pkce',
        title: 'OAuth 2.0 PKCE for SPAs',
        type: 'text',
        content: {
          body: 'Single-page applications cannot securely store client secrets. OAuth 2.0 with PKCE (Proof Key for Code Exchange) is the standard for public clients — it replaces the implicit flow (now deprecated) with a secure authorization code flow that does not require a client secret.',
          keyPoints: [
            'Why not Implicit Flow: tokens in URL fragments are exposed in browser history, referrer headers, and logs. Implicit flow is deprecated by OAuth 2.1.',
            'PKCE flow: client generates a random code_verifier, hashes it to create code_challenge. Auth server receives code_challenge. After user authenticates, client exchanges authorization code + code_verifier for tokens. Server verifies hash matches.',
            'Token storage in SPAs: store access tokens in memory (JS variable) — not localStorage (XSS accessible) or cookies (CSRF risk). Use refresh tokens in HttpOnly cookies with rotation.',
            'Silent refresh: before access token expires, use a hidden iframe or refresh token to obtain a new access token without user interaction.',
            'Backend-for-Frontend (BFF): for highest security, keep tokens entirely on a server-side BFF. The SPA communicates with the BFF via HttpOnly session cookies. The BFF proxies API calls with the access token.',
          ],
          realWorld: 'Auth0, Okta, and Azure AD all recommend PKCE for SPAs. The Auth0 SPA SDK implements PKCE automatically, storing tokens in memory with silent refresh via rotating refresh tokens.',
        },
      },
      {
        id: 'supply-chain-security',
        title: 'Supply Chain & Dependency Security',
        type: 'text',
        content: {
          body: 'Frontend applications typically have hundreds of npm dependencies. A single compromised package can steal user data, inject cryptominers, or exfiltrate secrets. Supply chain attacks are increasingly common and devastating.',
          keyPoints: [
            'The event-stream incident (2018): a maintainer handed off a popular package to an attacker who injected a targeted cryptocurrency wallet stealer. Downloaded by millions before discovery.',
            'Dependency pinning: use lockfiles (package-lock.json / yarn.lock) and pin exact versions. Review lockfile diffs in PRs to detect unexpected dependency additions.',
            'npm audit and Socket.dev: automated vulnerability scanning in CI. Socket.dev detects suspicious behaviors (network access, filesystem writes) in new dependencies.',
            'Subresource Integrity (SRI): <script src="cdn.js" integrity="sha384-..."> ensures the CDN-served file matches the expected hash. Blocks tampered CDN content.',
            'npm provenance and sigstore: verify that a published package was built from its claimed source repository via a verified CI pipeline (SLSA supply chain attestation).',
          ],
          realWorld: 'The event-stream attack in 2018 targeted Copay (a Bitcoin wallet). In 2021, ua-parser-js (7M weekly downloads) was compromised to install cryptominers and credential stealers. In 2022, the colors.js author intentionally corrupted the package affecting thousands of apps.',
        },
      },
    ],
  },
  visualize: {
    type: 'attack-flow',
    description: 'Visualize common frontend attack vectors and their defenses across the request lifecycle',
    controls: [
      {
        id: 'attack-type',
        type: 'select',
        label: 'Attack Vector',
        options: ['xss-stored', 'xss-dom', 'csrf', 'supply-chain', 'oauth-misconfiguration'],
        defaultValue: 'xss-stored',
      },
      {
        id: 'defense-layer',
        type: 'select',
        label: 'Defense Layer',
        options: ['none', 'csp', 'trusted-types', 'samesite-cookies', 'all-layers'],
        defaultValue: 'none',
      },
      {
        id: 'show-mitigation',
        type: 'toggle',
        label: 'Show mitigation path',
        defaultValue: true,
      },
      {
        id: 'show-code',
        type: 'toggle',
        label: 'Show code examples',
        defaultValue: true,
      },
    ],
    scenarios: [
      {
        name: 'Stored XSS in Comments',
        description: 'Attacker injects script via comment field — see how CSP and sanitization block execution',
        config: { attackType: 'xss-stored', defenseLayer: 'csp', showMitigation: true, showCode: true },
      },
      {
        name: 'CSRF on Payment',
        description: 'Cross-site form submission attempts unauthorized payment — SameSite cookies block it',
        config: { attackType: 'csrf', defenseLayer: 'samesite-cookies', showMitigation: true, showCode: true },
      },
      {
        name: 'Supply Chain Attack',
        description: 'Compromised npm dependency exfiltrates data — see how SRI and CSP limit damage',
        config: { attackType: 'supply-chain', defenseLayer: 'all-layers', showMitigation: true, showCode: true },
      },
    ],
  },
  practice: {
    exercises: [
      {
        id: 'security-audit',
        type: 'canvas',
        difficulty: 'intermediate',
        prompt: 'You are performing a security review of a React SPA that handles financial data. The app uses: JWT stored in localStorage, renders user-generated HTML content (rich text editor), loads analytics scripts from a third-party CDN, and has no CSP headers. Identify vulnerabilities and design a comprehensive security hardening plan.',
        requirements: [
          'Identify and prioritize all security vulnerabilities in the current architecture with severity ratings (critical/high/medium/low)',
          'Design a Content Security Policy that allows the app to function while blocking script injection — specify exact directives',
          'Redesign the authentication token storage: explain why localStorage is vulnerable and propose a secure alternative with trade-offs',
          'Address the rich text rendering vulnerability: how to safely render user-generated HTML without enabling XSS',
          'Propose a supply chain security strategy: how to secure third-party CDN scripts and npm dependencies',
        ],
        hints: [
          'JWT in localStorage is accessible via any XSS — if an attacker gets script execution, they get the token. Move to HttpOnly cookies (with CSRF protection) or in-memory storage with refresh token rotation.',
          'For CSP: start with a strict policy (script-src \'nonce-{random}\' \'strict-dynamic\'; style-src \'self\' \'unsafe-inline\'; object-src \'none\'; base-uri \'self\'). The third-party analytics script needs specific handling — either self-host it or add its hash.',
          'For rich text: use DOMPurify with a strict allowlist of tags (p, strong, em, a, ul, ol, li) and attributes (href with URL validation). Combine with Trusted Types policy for belt-and-suspenders defense.',
        ],
      },
    ],
  },
  assess: {
    prompts: [
      {
        id: 'secure-spa-architecture',
        difficulty: 'advanced',
        question: 'You are the security architect for a healthcare SPA that handles Protected Health Information (PHI). The application must: render patient-submitted form data (which may contain HTML), integrate with three OAuth identity providers, embed a third-party video consultation widget (iframe), and work across multiple subdomains (app.health.com, portal.health.com, api.health.com). Design the complete frontend security architecture addressing authentication, XSS prevention, iframe security, CORS configuration, and data protection.',
        rubric: [
          { dimension: 'Authentication Architecture', criteria: 'Implements OAuth PKCE correctly. Addresses token storage (not localStorage), refresh strategy, multi-IdP session management, and logout (token revocation + cookie clearing). BFF pattern preferred for PHI context.' },
          { dimension: 'XSS Defense-in-Depth', criteria: 'Multiple layers: CSP with strict nonces, Trusted Types, output encoding, DOMPurify for patient HTML. Explains how each layer provides defense if another fails.' },
          { dimension: 'Iframe & Embedding Security', criteria: 'Configures sandbox attributes for third-party widget. Uses allow/Feature-Policy to restrict capabilities. Validates postMessage origins. Sets X-Frame-Options/frame-ancestors for own pages.' },
          { dimension: 'Cross-Origin Configuration', criteria: 'CORS on api.health.com allows only app.health.com and portal.health.com with credentials. Cookie domain scoping. Explains preflight, Access-Control-Allow-Credentials, and why wildcards are dangerous with credentials.' },
          { dimension: 'Data Protection', criteria: 'Addresses PHI in transit (TLS, HSTS) and at rest in the browser (no PHI in localStorage, memory-only storage, page unload cleanup). Audit logging for data access.' },
        ],
        referenceSolution: `**Authentication Architecture:**
- Backend-for-Frontend (BFF) pattern:
  - BFF server (bff.health.com) handles all OAuth flows server-side
  - Access tokens and refresh tokens NEVER reach the browser
  - SPA communicates with BFF via HttpOnly, Secure, SameSite=Strict session cookie
  - BFF proxies API calls to api.health.com, attaching access tokens server-side
- Multi-IdP support: BFF manages IdP routing. Session is IdP-agnostic (BFF issues its own session after OAuth completes).
- Token refresh: BFF refreshes access tokens transparently. If refresh fails, SPA receives 401 and redirects to login.
- Logout: BFF revokes tokens at IdP, clears session cookie, sends clear-site-data header to browser.

**XSS Prevention (Defense-in-Depth):**
Layer 1 - CSP:
  Content-Security-Policy:
    script-src 'nonce-{random}' 'strict-dynamic';
    style-src 'self' 'nonce-{random}';
    object-src 'none';
    base-uri 'self';
    frame-src https://video-widget.com;
    report-uri /csp-violations

Layer 2 - Trusted Types:
  Content-Security-Policy: require-trusted-types-for 'script'; trusted-types default dompurify;
  Default policy uses DOMPurify.sanitize() for all DOM sink assignments.

Layer 3 - Application level:
  - React auto-escaping for all interpolation (never use dangerouslySetInnerHTML without sanitization)
  - Patient-submitted HTML sanitized via DOMPurify with medical-form-specific allowlist: { ALLOWED_TAGS: ['p','br','strong','em','ul','ol','li'], ALLOWED_ATTR: [] }
  - All URL attributes validated against https:// allowlist (no javascript: URIs)

Layer 4 - Headers:
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(self "https://video-widget.com"), microphone=(self "https://video-widget.com")

**Iframe Security (Video Widget):**
<iframe
  src="https://video-widget.com/session/123"
  sandbox="allow-scripts allow-same-origin allow-camera allow-microphone"
  allow="camera; microphone"
  referrerpolicy="no-referrer"
></iframe>
- No allow-top-navigation (prevents clickjacking/redirection)
- PostMessage validation: always verify event.origin === 'https://video-widget.com' before processing messages
- Own pages protected: X-Frame-Options: DENY and frame-ancestors 'none' in CSP (prevent embedding our app)

**CORS Configuration (api.health.com):**
Access-Control-Allow-Origin: (dynamically set to requesting origin if in allowlist [app.health.com, portal.health.com])
Access-Control-Allow-Credentials: true
Access-Control-Allow-Methods: GET, POST, PUT, DELETE
Access-Control-Allow-Headers: Content-Type, X-CSRF-Token
Access-Control-Max-Age: 3600
- NEVER use wildcard (*) with credentials — browsers reject it
- Preflight caching reduces OPTIONS request overhead
- Cookie domain: .health.com (shared across subdomains for SSO)

**Data Protection:**
- PHI never stored in localStorage, sessionStorage, or IndexedDB
- Sensitive data held in JS memory only, cleared on page unload (beforeunload handler)
- Service worker does NOT cache API responses containing PHI (only static assets)
- Clipboard API restricted: Permissions-Policy blocks clipboard-write for PHI screens
- Session timeout: automatic logout after 15 minutes of inactivity (HIPAA requirement)
- All network traffic: HSTS with includeSubDomains and preload (Strict-Transport-Security: max-age=31536000; includeSubDomains; preload)
- Audit logging: BFF logs all PHI data access with userId, timestamp, and resource accessed`,
        keyPoints: [
          'The BFF pattern is the most secure token management approach for SPAs handling sensitive data — tokens never reach the browser',
          'Defense-in-depth means no single layer is relied upon: CSP, Trusted Types, sanitization, and secure headers all work together',
          'Third-party iframes must be sandboxed with minimal permissions — explicitly deny capabilities not needed',
          'CORS with credentials requires explicit origin allowlisting (no wildcards) and careful cookie domain scoping',
          'Healthcare/financial SPAs must treat browser storage as hostile — PHI lives in memory only with aggressive session management',
        ],
      },
    ],
  },
  externalLinks: [
    { title: 'OWASP XSS Prevention Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html', type: 'documentation' },
    { title: 'Content Security Policy - MDN', url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/CSP', type: 'documentation' },
    { title: 'OAuth 2.0 for Browser-Based Apps (RFC)', url: 'https://datatracker.ietf.org/doc/html/draft-ietf-oauth-browser-based-apps', type: 'documentation' },
    { title: 'Trusted Types API - web.dev', url: 'https://web.dev/articles/trusted-types', type: 'article' },
    { title: 'Socket.dev - Supply Chain Security', url: 'https://socket.dev/', type: 'documentation' },
  ],
}
