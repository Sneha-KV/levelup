import { Topic } from '@/types/domain'

export const paymentSystem: Topic = {
  slug: 'payment-system',
  name: 'Design Payment System',
  description: 'Design a payment processing system with double-entry bookkeeping, idempotency, and fraud detection',
  domainSlug: 'system-design',
  category: 'interview-problems',
  difficulty: 'advanced',
  estimatedMinutes: 50,
  prerequisites: ['api-design', 'message-queues', 'database-sharding'],
  relatedTopics: ['rate-limiting', 'consistent-hashing'],
  tags: ['payments', 'idempotency', 'double-entry', 'PSP', 'reconciliation', 'fraud'],
  learn: {
    sections: [
      {
        id: 'payment-fundamentals',
        title: 'Payment System Fundamentals',
        type: 'text',
        content: {
          body: 'A payment system processes financial transactions — the most sensitive data any system handles. The cardinal rule is: never lose money. Every cent must be accounted for at all times. Unlike most systems where "eventual consistency" is acceptable, payment systems demand strong consistency for balance mutations and exactly-once processing semantics.',
          keyPoints: [
            'Exactly-once processing: a payment must execute exactly once even if the request is retried (idempotency)',
            'Double-entry bookkeeping: every transaction has equal debits and credits — the books must always balance',
            'Reconciliation: periodic verification that internal records match external bank/PSP records',
            'Auditability: complete, immutable history of every state change for compliance and dispute resolution',
          ],
          realWorld: 'Stripe processes $1T+ in volume annually. PayPal handles 25B+ transactions/year. Square processes $200B+/year. Even a tiny bug (0.01% miscalculation) at these volumes means millions lost.',
        },
      },
      {
        id: 'double-entry',
        title: 'Double-Entry Bookkeeping',
        type: 'text',
        content: {
          body: 'Double-entry bookkeeping (invented in 15th century, still used by every financial system) requires that every transaction affects at least two accounts: one debit and one credit. The sum of all debits must always equal the sum of all credits. This makes errors and fraud immediately detectable — if the books don\'t balance, something is wrong.',
          keyPoints: [
            'Every payment creates two ledger entries: debit from payer account, credit to payee account',
            'Ledger entries are append-only (immutable) — corrections are new entries, never modifications',
            'Account balance = sum of all credits - sum of all debits for that account',
            'Internal accounts: user wallets, merchant accounts, fee accounts, escrow accounts, suspense accounts',
          ],
          realWorld: 'Stripe\'s ledger system uses double-entry. Square uses double-entry with immutable event logs. Coinbase manages crypto wallets with double-entry. Any system handling real money MUST use this pattern.',
        },
      },
      {
        id: 'idempotency',
        title: 'Idempotency & Exactly-Once Processing',
        type: 'text',
        content: {
          body: 'Network failures, timeouts, and retries can cause duplicate payment requests. Without idempotency, a $100 charge could execute twice. Idempotency keys ensure that retrying a request with the same key produces the same result without re-executing the side effect.',
          keyPoints: [
            'Idempotency key: client-generated UUID sent with every payment request. Server stores {key → result} mapping.',
            'On retry: server looks up key, returns stored result without re-processing (no double-charge)',
            'Key storage: persist in DB with the transaction record. TTL of 24-48 hours (clients shouldn\'t retry after that).',
            'Atomic check-and-execute: check key existence and insert transaction in same DB transaction (prevents race conditions)',
          ],
          realWorld: 'Stripe requires idempotency keys for all POST requests. PayPal uses merchant-provided reference IDs. Shopify uses idempotency for all order/payment mutations. AWS uses client tokens for similar purpose.',
        },
      },
      {
        id: 'psp-integration',
        title: 'PSP Integration & Payment Flow',
        type: 'text',
        content: {
          body: 'A Payment Service Provider (PSP) like Stripe, Adyen, or Braintree handles the actual interaction with card networks (Visa, Mastercard) and banks. The payment system integrates with PSPs and orchestrates the payment lifecycle: authorize → capture → settle.',
          keyPoints: [
            'Authorize: verify cardholder has funds and put a hold (no money moves yet). Reduces fraud window.',
            'Capture: actually charge the card (money moves from cardholder bank to merchant bank). Can be delayed (e.g., ship then capture).',
            'Multi-PSP strategy: route payments to different PSPs based on card type, geography, cost, or reliability (failover)',
            'Webhook handling: PSPs send async status updates (payment succeeded, failed, disputed). Must be processed idempotently.',
          ],
          realWorld: 'Amazon uses multiple PSPs and routes based on geography and card type. Netflix uses Adyen with fallback to Stripe. Uber\'s payment platform supports 1000+ payment methods across 70+ countries via multiple PSP integrations.',
        },
      },
      {
        id: 'reconciliation-fraud',
        title: 'Reconciliation & Fraud Detection',
        type: 'text',
        content: {
          body: 'Reconciliation compares internal records against external bank/PSP statements to catch discrepancies (missing transactions, incorrect amounts, duplicate charges). Fraud detection uses rules and ML to identify suspicious transactions before they complete.',
          keyPoints: [
            'Daily reconciliation: compare internal ledger with PSP settlement reports. Flag mismatches for investigation.',
            'Three-way reconciliation: internal DB ↔ PSP records ↔ bank statements. All three must agree.',
            'Fraud detection: rule-based (velocity checks, amount limits, geo anomalies) + ML scoring (transaction risk probability)',
            'PCI DSS compliance: never store raw card numbers — use tokenization. Encrypt all PII at rest. Audit access logs.',
          ],
          realWorld: 'Stripe Radar uses ML trained on billions of transactions for fraud scoring. Visa processes 65K transactions/second with real-time fraud detection. PayPal\'s fraud rate is <0.3% ($) despite $1.5T volume.',
        },
      },
    ],
  },
  visualize: {
    type: 'payment-flow-diagram',
    description: 'Trace a payment from initiation through authorization, capture, settlement, and reconciliation',
    controls: [
      {
        id: 'payment-type',
        type: 'select',
        label: 'Payment Type',
        options: ['card-payment', 'wallet-transfer', 'refund'],
        defaultValue: 'card-payment',
      },
      {
        id: 'scenario',
        type: 'select',
        label: 'Scenario',
        options: ['success', 'decline', 'timeout-retry', 'dispute'],
        defaultValue: 'success',
      },
      {
        id: 'show-ledger',
        type: 'toggle',
        label: 'Show Double-Entry Ledger',
        defaultValue: true,
      },
    ],
    scenarios: [
      {
        name: 'Successful Card Payment',
        description: 'Full lifecycle: authorize → capture → settle. Watch ledger entries created at each step.',
        config: { paymentType: 'card-payment', scenario: 'success', showLedger: true },
      },
      {
        name: 'Timeout & Retry (Idempotency)',
        description: 'PSP timeout → client retries with same idempotency key → duplicate detected, original result returned',
        config: { paymentType: 'card-payment', scenario: 'timeout-retry', showLedger: true },
      },
      {
        name: 'Chargeback/Dispute',
        description: 'Customer disputes charge → reversal ledger entries created → funds returned to escrow pending resolution',
        config: { paymentType: 'card-payment', scenario: 'dispute', showLedger: true },
      },
    ],
  },
  practice: {
    exercises: [
      {
        id: 'design-payment-system',
        type: 'canvas',
        difficulty: 'advanced',
        prompt: 'Design a payment system for an e-commerce marketplace (like Etsy/Amazon Marketplace) that handles $10B in annual GMV. Buyers pay with credit cards, and the platform holds funds in escrow until the seller ships the item (then releases funds to seller minus platform fee). Handle: split payments (part to seller, part to platform), refunds, disputes/chargebacks, and multi-currency. The system must guarantee that money is never lost or duplicated.',
        requirements: [
          'Design the double-entry ledger with account types: buyer payment, seller payout, platform fee, escrow, refund reserve',
          'Implement the escrow flow: buyer pays → funds held → seller ships → funds released to seller (minus fee). Show all ledger entries.',
          'Handle idempotency for all payment operations — design the idempotency key strategy for a marketplace with split payments',
          'Design the multi-PSP routing strategy: how to choose which PSP to route a payment to, and how to handle PSP failures mid-payment',
          'Design the reconciliation pipeline: what to reconcile, how often, and how to handle discrepancies (suspense account pattern)',
        ],
        hints: [
          'For escrow ledger entries: when buyer pays $100, create entries: Debit(BuyerPayment, $100), Credit(Escrow, $100). When released to seller: Debit(Escrow, $85), Credit(SellerPayout, $85), Debit(Escrow, $15), Credit(PlatformFee, $15). The escrow account always nets to zero after resolution.',
          'For split-payment idempotency: use a parent idempotency key for the order-level payment, and child keys for each split. If the parent succeeds but one split fails, use the child key to retry just that split without re-charging the buyer.',
          'For reconciliation: use a "suspense account" for unmatched entries. Example: PSP reports $100 settled but internal ledger shows $95 — the $5 difference goes into suspense until investigated. Suspense account balance should trend toward zero; growing balance indicates a systematic issue.',
        ],
      },
    ],
  },
  assess: {
    prompts: [
      {
        id: 'payment-system-assessment',
        difficulty: 'advanced',
        question: 'You are building the payment system for a global ride-sharing platform (like Uber) processing 20M rides/day across 70 countries. Key challenges: (1) Payment must be authorized before ride starts but captured after (variable amount based on route), (2) Payments split between driver and platform, (3) Some countries are cash-heavy (India: 50% cash), (4) Fraud: passengers taking rides with stolen cards, drivers colluding to inflate fares. Design the payment architecture addressing: authorization holds with variable capture, multi-currency settlement, cash payment tracking, and fraud detection strategy. How do you handle the scenario where a ride costs $50 but only $30 was authorized (pre-auth insufficient)?',
        rubric: [
          { dimension: 'Auth/capture flow', criteria: 'Pre-authorization at ride start (estimated fare + buffer), capture actual amount at ride end. Handles insufficient pre-auth with incremental authorization or post-ride charge. Addresses auth hold expiry (typically 7 days).' },
          { dimension: 'Multi-currency & settlement', criteria: 'Charges rider in local currency, settles with driver in local currency. Handles forex conversion, when to lock exchange rate, FX risk management. Currency conversion at capture-time vs settlement-time tradeoffs.' },
          { dimension: 'Cash payment accounting', criteria: 'Cash rides: driver collects physical cash → platform debits driver\'s balance for platform commission. Settlement: net cash owed vs payouts. Handles driver not reporting cash.' },
          { dimension: 'Fraud detection', criteria: 'Real-time risk scoring: device fingerprint, card velocity, geo-mismatch, new account + expensive ride. Driver fraud: route manipulation detection, collusion patterns, fare inflation. Post-ride dispute handling.' },
          { dimension: 'Reliability', criteria: 'Payment failure doesn\'t cancel ride (ride has already started). Queued capture with retry. PSP failover. Idempotency for all operations. Double-entry ledger for complete auditability.' },
        ],
        referenceSolution: `**Authorization & Capture Flow:**

Pre-ride (Authorization):
- Estimate fare based on route preview + 20% buffer (handles traffic, detours)
- Send auth-hold request to PSP: e.g., estimated $40 × 1.2 = $48 hold
- If auth succeeds → allow ride to start
- If auth fails → prompt alternative payment method before ride begins

Post-ride (Capture):
- Actual fare calculated: $50 (exceeded buffer)
- Case 1: Actual ≤ authorized ($50 ≤ $48 is FALSE here)
- Case 2: Actual > authorized → two options:
  a. Incremental auth: send additional $2 auth + capture full $50 (supported by Visa/MC)
  b. Release original auth, charge full $50 in single capture (cleaner but brief window without hold)
  c. Uber's approach: capture $48 from auth + separate charge for $2 overage
- Auth hold expiry: if ride lasts >7 days (impossible for ride-sharing), re-authorize

Ledger entries (successful $50 ride, 75/25 split):
- Debit(RiderPayment, $50) Credit(PlatformHolding, $50)
- Debit(PlatformHolding, $37.50) Credit(DriverPayout, $37.50)
- Debit(PlatformHolding, $12.50) Credit(PlatformRevenue, $12.50)

**Multi-Currency Settlement:**

Flow (rider in Japan, platform is USD-based):
- Rider charged: ¥7,500 (local currency at ride time)
- FX rate locked at capture time: ¥150/$1 → $50 equivalent
- Driver settled in ¥: ¥5,625 (driver gets ¥ regardless of FX fluctuation)
- Platform revenue: $12.50 (takes FX risk between capture and settlement)
- Settlement frequency: daily in most countries, weekly for small markets
- FX risk mitigation: hedge large currency exposures, settlement within 24h limits exposure window

**Cash Payment Accounting:**

Cash ride flow ($50 ride):
- Driver collects $50 cash from rider (physical)
- System records: Debit(DriverCashCollected, $50) Credit(PlatformDue, $50)
- Driver owes platform the commission: Debit(PlatformDue, $12.50) Credit(PlatformRevenue, $12.50)
- Net: driver keeps $37.50 cash, owes platform $12.50
- Settlement: platform deducts $12.50 from driver's next card-payment earnings (netting)
- If driver is net-negative (too many cash rides): require periodic cash deposit to platform account
- Fraud: GPS tracking confirms ride actually happened. Compare fare with historical route pricing.

**Fraud Detection (Real-time Pipeline):**

Rider fraud signals (stolen card):
- New account + expensive first ride → high risk score
- Card billing address ≠ ride pickup location (different country)
- Multiple cards tried before one succeeds
- Device previously associated with chargebacks
- Action: block ride, request additional verification (selfie, OTP)

Driver fraud signals (fare manipulation):
- Route significantly longer than optimal (GPS manipulation)
- Ride durations that don't match GPS distance (standing still but meter running)
- Same rider-driver pair with suspiciously frequent rides (collusion for promotions)
- Cancellation patterns (cancel after promo credit applied)
- Action: flag for review, withhold payout pending investigation

Real-time scoring:
- ML model scores each ride request: 0-100 risk score
- Score <30: approve instantly
- Score 30-70: approve with enhanced monitoring (flag for post-ride review)
- Score >70: block or require step-up authentication
- Features: device fingerprint, card velocity (rides/hour), account age, historical dispute rate

**Reliability:**

Payment failure during ride:
- Ride NEVER cancelled due to payment issue after it starts (safety concern)
- Failed capture → queue for retry with exponential backoff (1hr, 4hr, 24hr)
- After 3 failed captures → attempt alternative payment methods on file
- After all methods fail → send payment reminder → eventually debt collection
- Idempotency: every capture attempt uses same idempotency key → no double-charge

PSP failover:
- Primary PSP timeout (>3s) → route to backup PSP
- Maintain auth on primary, capture on backup (or re-auth on backup)
- Never double-capture: idempotency key checked across all PSPs

Consistency:
- Double-entry ledger: books always balance (verified by hourly reconciliation job)
- Event sourcing: all state changes are events (PaymentAuthorized, RideCompleted, PaymentCaptured)
- Reconciliation: daily comparison of internal ledger vs PSP settlement reports vs bank statements`,
        keyPoints: [
          'Pre-authorization with buffer handles variable fares; incremental auth covers overages without disrupting the ride',
          'Lock FX rate at capture time and settle with driver in local currency — platform absorbs FX risk',
          'Cash payments create a virtual debt from driver to platform, settled by netting against future card-payment earnings',
          'Real-time fraud scoring uses device, velocity, geo, and behavioral signals — separate models for rider vs driver fraud',
          'Payment failure never disrupts an in-progress ride — queue and retry captures asynchronously with idempotency protection',
        ],
      },
    ],
  },
  externalLinks: [
    { title: 'Designing a Payment System - Stripe Engineering', url: 'https://stripe.com/blog/payment-api-design', type: 'article' },
    { title: 'Idempotency Keys - Stripe API Design', url: 'https://stripe.com/docs/api/idempotent_requests', type: 'documentation' },
    { title: 'Uber Payment Platform Architecture', url: 'https://www.uber.com/blog/payments-platform/', type: 'article' },
    { title: 'PCI DSS Compliance Guide', url: 'https://www.pcisecuritystandards.org/document_library/', type: 'documentation' },
  ],
}
