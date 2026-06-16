import { Topic } from '@/types/domain'

export const authFlows: Topic = {
  slug: 'auth-flows',
  name: 'Authentication Flows',
  description: 'Implement secure authentication with OAuth2 PKCE, session vs token strategies, refresh token rotation, silent auth, and secure storage patterns for modern web applications',
  domainSlug: 'frontend',
  category: 'security',
  difficulty: 'intermediate',
  estimatedMinutes: 35,
  prerequisites: ['frontend-security', 'javascript-essentials'],
  relatedTopics: ['frontend-security', 'state-management', 'data-fetching'],
  tags: ['authentication', 'OAuth2', 'PKCE', 'JWT', 'session', 'security', 'refresh-tokens'],
  learn: {
    sections: [
      {
        id: 'auth-landscape',
        title: 'Authentication Landscape',
        type: 'text',
        content: {
          body: 'Frontend authentication has evolved from simple cookie-based sessions to complex token-based flows with multiple providers. Understanding the trade-offs between sessions and tokens, and choosing the right OAuth flow, is critical for both security and user experience.',
          keyPoints: [
            'Session-based auth: server stores session state, client holds a session ID cookie. Simple but hard to scale horizontally',
            'Token-based auth (JWT): stateless tokens contain claims. Scalable but cannot be revoked without extra infrastructure',
            'OAuth2: delegated authorization framework — the user grants limited access to their resources without sharing credentials',
            'OIDC (OpenID Connect): identity layer on top of OAuth2 — standardizes user identity with ID tokens',
            'Modern stack: OAuth2 + PKCE for SPAs, short-lived access tokens + refresh token rotation for security',
          ],
          realWorld: 'Auth0, Clerk, and NextAuth.js abstract these patterns into SDKs. Auth0 alone handles 4.5 billion login transactions per month — demonstrating that auth is complex enough that most teams delegate to specialized providers.',
        },
      },
      {
        id: 'oauth2-pkce',
        title: 'OAuth2 Authorization Code + PKCE',
        type: 'text',
        content: {
          body: 'PKCE (Proof Key for Code Exchange) is the recommended OAuth2 flow for SPAs and mobile apps. It prevents authorization code interception attacks without requiring a client secret (which cannot be kept secret in browser code).',
          keyPoints: [
            'Flow: generate code_verifier (random string) → hash to code_challenge → send challenge with auth request',
            'Auth server returns authorization code → exchange code + original code_verifier for tokens',
            'Even if an attacker intercepts the authorization code, they cannot exchange it without the code_verifier',
            'Replaces the deprecated Implicit flow (which exposed tokens in URL fragments)',
            'code_verifier should be cryptographically random, 43-128 characters, stored only in memory during the flow',
          ],
          realWorld: 'Every major identity provider (Auth0, Okta, Google, Microsoft) now recommends PKCE for SPAs. The OAuth 2.1 draft specification makes PKCE mandatory for all clients, deprecating the implicit grant entirely.',
        },
      },
      {
        id: 'session-vs-token',
        title: 'Sessions vs Tokens',
        type: 'interactive-comparison',
        content: {
          strategies: [
            {
              name: 'Session-Based Authentication',
              description: 'Server creates a session on login, stores session data (user ID, permissions) server-side. Client receives an opaque session ID in an httpOnly cookie.',
              pros: ['Easy revocation (delete server-side session)', 'Session data not exposed to client', 'httpOnly cookie prevents XSS token theft', 'Smaller payload than JWTs'],
              cons: ['Requires server-side session storage (Redis/DB)', 'Sticky sessions or shared storage needed for horizontal scaling', 'CSRF vulnerability (cookies sent automatically)', 'Not ideal for mobile/third-party API access'],
              bestFor: 'Traditional server-rendered apps, small-medium scale, when immediate revocation is critical',
            },
            {
              name: 'Token-Based Authentication (JWT)',
              description: 'Server issues a signed JWT containing user claims. Client stores and sends the token with each request. Server validates signature without session lookup.',
              pros: ['Stateless — no server-side storage needed', 'Scales horizontally trivially', 'Works across domains/services (API-friendly)', 'Contains user claims (roles, permissions) for client-side decisions'],
              cons: ['Cannot revoke until expiry (without blocklist)', 'Larger payload than session IDs', 'Token must be stored somewhere accessible (XSS risk if in localStorage)', 'Rotation/refresh adds complexity'],
              bestFor: 'SPAs consuming APIs, microservices architecture, cross-domain authentication, mobile + web sharing same API',
            },
            {
              name: 'Hybrid: BFF (Backend for Frontend)',
              description: 'A thin backend acts as authentication proxy. It holds tokens server-side and issues httpOnly session cookies to the browser. Best of both worlds.',
              pros: ['Tokens never exposed to browser JS (no XSS risk)', 'httpOnly cookies for transport', 'Server handles token refresh transparently', 'Works with any OAuth provider'],
              cons: ['Requires a backend component (even for "frontend" apps)', 'Added infrastructure complexity', 'Latency from extra hop through BFF', 'Cookie-based means CSRF protection needed'],
              bestFor: 'Security-sensitive SPAs (banking, healthcare), Next.js/Remix apps with built-in API routes, enterprise applications',
            },
          ],
        },
      },
      {
        id: 'refresh-token-rotation',
        title: 'Refresh Token Rotation & Silent Auth',
        type: 'text',
        content: {
          body: 'Short-lived access tokens (5-15 minutes) limit the damage window if stolen. Refresh tokens obtain new access tokens without re-authentication — but they must be rotated on each use to detect theft.',
          keyPoints: [
            'Access token: short-lived (5-15 min), sent with every API request, stored in memory (not localStorage)',
            'Refresh token: long-lived (days-weeks), used only to get new access tokens, stored in httpOnly cookie or secure storage',
            'Rotation: each refresh request returns a new refresh token and invalidates the old one. If an old token is reused → token theft detected → revoke all tokens for that user',
            'Silent auth: use a hidden iframe to the auth server with prompt=none. If session exists, returns new tokens without user interaction',
            'Race condition: multiple tabs calling refresh simultaneously. Solution: use a lock (BroadcastChannel) so only one tab refreshes, others wait',
          ],
          realWorld: 'Auth0 implements automatic refresh token rotation with reuse detection. If a stolen refresh token is used after the legitimate user already rotated it, Auth0 invalidates the entire token family and forces re-authentication.',
        },
      },
      {
        id: 'secure-storage',
        title: 'Secure Token Storage',
        type: 'text',
        content: {
          body: 'Where you store authentication tokens determines your vulnerability surface. There is no perfect solution — every option trades between XSS protection, CSRF protection, and developer ergonomics.',
          keyPoints: [
            'httpOnly cookies: immune to XSS (JS cannot read them), but vulnerable to CSRF. Mitigate with SameSite=Strict and CSRF tokens',
            'localStorage: persistent, simple API, but fully accessible to any JS (including XSS payloads). Never store refresh tokens here',
            'sessionStorage: cleared on tab close, but still XSS-accessible. Slightly better than localStorage for ephemeral tokens',
            'In-memory (JS variable): safest from XSS (no persistence), but lost on page refresh. Best for access tokens with refresh capability',
            'Recommended: access token in memory, refresh token in httpOnly Secure SameSite cookie (or BFF pattern to avoid client-side tokens entirely)',
          ],
          realWorld: 'Clerk uses httpOnly cookies for session tokens in their Next.js SDK, completely avoiding client-side token storage. For SPAs without a backend, they use short-lived access tokens in memory with silent refresh via hidden iframe.',
        },
      },
    ],
  },
  visualize: {
    type: 'auth-flows-viz',
    description: 'Visualize authentication flows step-by-step — see the token exchange, storage decisions, and security boundaries for different auth architectures',
    controls: [
      {
        id: 'auth-flow',
        type: 'select',
        label: 'Auth Flow',
        options: ['oauth2-pkce', 'session-cookie', 'bff-pattern', 'social-login'],
        defaultValue: 'oauth2-pkce',
      },
      {
        id: 'storage-strategy',
        type: 'select',
        label: 'Token Storage',
        options: ['memory', 'httponly-cookie', 'localstorage', 'sessionstorage'],
        defaultValue: 'memory',
      },
      {
        id: 'attack-scenario',
        type: 'select',
        label: 'Attack Scenario',
        options: ['none', 'xss', 'csrf', 'token-theft'],
        defaultValue: 'none',
      },
      {
        id: 'show-refresh',
        type: 'toggle',
        label: 'Show token refresh flow',
        defaultValue: true,
      },
    ],
    scenarios: [
      {
        name: 'SPA with OAuth2 PKCE',
        description: 'Complete PKCE flow from login to token refresh — see every step and security boundary',
        config: { authFlow: 'oauth2-pkce', storageStrategy: 'memory', attackScenario: 'none', showRefresh: true },
      },
      {
        name: 'XSS Attack on localStorage',
        description: 'See how XSS steals tokens from localStorage vs the safety of httpOnly cookies',
        config: { authFlow: 'session-cookie', storageStrategy: 'localstorage', attackScenario: 'xss', showRefresh: false },
      },
      {
        name: 'BFF Pattern (Most Secure)',
        description: 'Backend-for-Frontend keeps all tokens server-side — browser never sees raw tokens',
        config: { authFlow: 'bff-pattern', storageStrategy: 'httponly-cookie', attackScenario: 'none', showRefresh: true },
      },
    ],
  },
  practice: {
    exercises: [
      {
        id: 'auth-architecture',
        type: 'canvas',
        difficulty: 'intermediate',
        prompt: 'Design the authentication architecture for a SaaS application that supports: email/password login, Google and GitHub social login, organization-level SSO (SAML), multi-factor authentication (TOTP), and role-based access control (admin/member/viewer). The frontend is a React SPA with a Next.js BFF. Design the complete auth flow from signup through daily usage, addressing token storage, session management, and the multi-tab experience.',
        requirements: [
          'Design the login flow for each method (email/password, social, SSO) — show how they converge to the same session',
          'Specify token storage strategy and justify security trade-offs (BFF cookies vs client tokens)',
          'Handle multi-tab scenarios: login in one tab reflects in all, logout is immediate across all tabs',
          'Design the token refresh mechanism: what triggers it, how it handles concurrent requests, and failure recovery',
          'Address MFA: when it is triggered, how the partial-auth state is managed, and recovery codes',
        ],
        hints: [
          'Use the BFF pattern: Next.js API routes handle OAuth callbacks, store tokens server-side, issue httpOnly session cookies to the browser. The React SPA never touches raw tokens.',
          'For multi-tab sync: use BroadcastChannel API to notify all tabs on login/logout. On logout, one tab calls the BFF logout endpoint, then broadcasts "logout" event — all tabs redirect to login.',
          'For MFA: after password verification, issue a short-lived "mfa-pending" session that only allows /verify-mfa endpoint. On successful TOTP verification, upgrade to a full session.',
        ],
      },
    ],
  },
  assess: {
    prompts: [
      {
        id: 'auth-security-design',
        difficulty: 'advanced',
        question: 'You are the frontend architect for a fintech application (like Robinhood or Wise) that handles sensitive financial data. Requirements: users log in with email + password + mandatory MFA, sessions expire after 15 minutes of inactivity, sensitive operations (transfers, withdrawals) require step-up authentication (re-enter password or biometric), the app must work across web and React Native mobile, and regulatory compliance requires audit logging of all auth events. Design the complete authentication and session management architecture. Address: token strategy across web and mobile, step-up auth implementation, inactivity timeout without jarring UX, session binding (prevent session hijacking), and how you balance security with user experience.',
        rubric: [
          { dimension: 'Token architecture', criteria: 'Clear token hierarchy: ID token (identity), access token (API auth), refresh token (renewal). Explains storage strategy for both web (BFF/httpOnly) and mobile (Keychain/Keystore)' },
          { dimension: 'Step-up authentication', criteria: 'Designs elevated session concept — sensitive operations require a recent high-assurance auth event. Explains acr/amr claims and auth level management' },
          { dimension: 'Inactivity handling', criteria: 'Implements activity tracking without constant server calls. Warns user before timeout. Preserves unsaved work. Handles background tabs correctly' },
          { dimension: 'Session security', criteria: 'Addresses session fixation, hijacking (token binding/DPoP), device fingerprinting, and suspicious login detection' },
          { dimension: 'Cross-platform consistency', criteria: 'Shared API auth layer between web and mobile. Handles platform-specific storage (cookies vs Keychain) while maintaining same security guarantees' },
        ],
        referenceSolution: `**Token Architecture:**
- Access token: JWT, 5-minute expiry, contains user ID + roles + auth level (standard/elevated)
- Refresh token: opaque, 24-hour expiry, rotated on every use, stored server-side (web BFF) or in Keychain (mobile)
- ID token: OIDC-standard, used for client-side identity display only, never sent to APIs
- Web storage: BFF pattern — tokens stored in server-side session (Redis), browser gets httpOnly Secure SameSite=Strict cookie
- Mobile storage: access token in memory, refresh token in iOS Keychain / Android Keystore (hardware-backed)

**Step-Up Authentication:**
- Access tokens include an "auth_level" claim: "standard" (password + MFA) or "elevated" (recent re-auth)
- Sensitive operations (transfer > $100, add beneficiary, change password) require auth_level=elevated
- Elevated session: valid for 5 minutes after step-up auth. After expiry, reverts to standard
- Step-up flow: API returns 403 with "step_up_required" → frontend shows re-auth modal (password or biometric) → new elevated access token issued
- Mobile: use platform biometrics (Face ID / fingerprint) for step-up — faster than password re-entry

**Inactivity Timeout (15 min):**
- Client-side: track last user interaction (mouse/keyboard/touch) timestamp in memory
- Throttled check: every 60 seconds, compare now vs last activity timestamp
- At 13 minutes: show warning modal with countdown ("Session expires in 2 minutes. Continue?")
- "Continue" button: call /session/extend endpoint → reset server-side session TTL
- At 15 minutes: if no response, clear local state and redirect to login. Save current page URL for post-login redirect
- Background tabs: use visibilitychange event. When tab becomes visible after long hidden period, immediately check session validity with server
- Preserve work: before timeout redirect, save form state to sessionStorage (encrypted) for post-login restoration

**Session Security:**
- Token binding: DPoP (Demonstration of Proof-of-Possession) — each request includes a proof JWT signed by a per-device keypair. Stolen tokens are useless without the private key
- Device fingerprinting: track device characteristics at login. If fingerprint changes mid-session, force re-authentication
- Suspicious login detection: new device/location/IP → require additional MFA verification + send notification to known devices
- Session fixation: generate entirely new session ID after authentication (never reuse pre-auth session)
- Concurrent session limit: max 3 active sessions. Show "active sessions" page, allow remote logout

**Audit Logging:**
- Every auth event: login (success/failure), MFA attempt, step-up auth, session extend, logout, token refresh, password change
- Log fields: timestamp, user_id, event_type, IP, device_fingerprint, result, risk_score
- Client sends: window.navigator.userAgent, timezone, screen resolution (for fingerprinting)
- Server logs: IP geolocation, rate limiting state, concurrent sessions count
- Compliance: logs immutable (append-only), retained 7 years (regulatory), queryable for incident response

**Cross-Platform Consistency:**
- Shared: same OAuth2 + PKCE flow, same API endpoints, same token format, same refresh rotation logic
- Web-specific: BFF cookie transport, CSRF protection, DPoP via CryptoKey API
- Mobile-specific: Keychain/Keystore storage, biometric step-up, push notifications for suspicious login
- Shared SDK: platform-agnostic auth logic (token refresh, retry, logout) in a shared package, platform adapters for storage/transport`,
        keyPoints: [
          'Financial apps need layered auth: standard session for viewing, elevated session for actions — not one session level for everything',
          'Token storage differs radically between web (BFF httpOnly cookies) and mobile (hardware-backed keystore) — same security intent, different mechanisms',
          'Inactivity timeout must balance security with UX: warn before expiry, preserve user work, handle background tabs correctly',
          'DPoP or token binding prevents stolen tokens from being used on other devices — critical for financial applications',
          'Comprehensive audit logging is not optional in fintech — regulatory compliance requires immutable records of all auth events',
        ],
      },
    ],
  },
  externalLinks: [
    { title: 'OAuth 2.0 for Browser-Based Apps (RFC)', url: 'https://datatracker.ietf.org/doc/html/draft-ietf-oauth-browser-based-apps', type: 'documentation' },
    { title: 'Auth0 Architecture Scenarios', url: 'https://auth0.com/docs/get-started/architecture-scenarios', type: 'documentation' },
    { title: 'The Copenhagen Book - Authentication Guide', url: 'https://thecopenhagenbook.com/', type: 'article' },
  ],
}
