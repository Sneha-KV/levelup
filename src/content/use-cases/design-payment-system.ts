import { UseCase } from '@/types/domain'

export const designPaymentSystem: UseCase = {
  slug: 'design-payment-system',
  name: 'Design a Payment System',
  description: 'Design a payment processing platform like Stripe — covering transaction guarantees, idempotency, ledger systems, fraud detection, and multi-currency support.',
  difficulty: 'advanced',
  estimatedMinutes: 45,
  company: ['Stripe', 'Square', 'PayPal'],
  relatedTopics: ['microservices', 'message-queues', 'api-design'],
  tags: ['payments', 'idempotency', 'ledger', 'exactly-once', 'fraud', 'pci-dss', 'saga'],
  flow: {
    requirements: {
      functional: [
        'Process credit/debit card payments (authorize, capture, refund)',
        'Support multiple payment methods (cards, bank transfers, digital wallets)',
        'Idempotent payment processing (no double-charges)',
        'Double-entry ledger for financial reconciliation',
        'Webhook notifications for payment status changes',
        'Multi-currency support with real-time exchange rates',
        'Dispute and chargeback handling',
      ],
      nonFunctional: [
        'Exactly-once payment semantics (never double-charge, never lose a payment)',
        'Process 10K transactions per second at peak',
        'Payment authorization latency < 2 seconds',
        'PCI-DSS Level 1 compliance (card data security)',
        '99.999% availability (five 9s — downtime costs money literally)',
        'Full audit trail — every state change is recorded and immutable',
      ],
      clarifyingQuestions: [
        'Do we handle the card network integration ourselves or use a processor? (Answer: We integrate with processors like Visa/Mastercard via acquiring banks)',
        'What about PCI compliance? (Answer: Tokenize card data at the edge — our core system never sees raw card numbers)',
        'Do we need to support subscriptions/recurring billing? (Answer: Yes, as a layer on top of single payments)',
        'How do we handle partial failures? (Answer: Saga pattern with compensating transactions)',
        'What currencies do we support? (Answer: 135 currencies with real-time exchange rates)',
        'How do we detect fraud? (Answer: ML model scoring every transaction in real-time, < 100ms)',
      ],
    },
    estimation: {
      assumptions: [
        '10K transactions per second at peak (1M/day average)',
        'Average transaction amount: $50',
        'Average transaction touches: 4 services (payment, fraud, ledger, notification)',
        'Fraud detection must run in < 100ms',
        'Card data tokenized at edge — core system handles tokens only',
        '99.99% of transactions succeed (0.01% fail for legitimate reasons)',
      ],
      calculations: [
        { label: 'Daily transaction volume', value: '1M transactions x $50 avg = $50M/day processed' },
        { label: 'Peak TPS', value: '10,000 transactions/second' },
        { label: 'Ledger entries/sec', value: '10K TPS x 2 entries (debit+credit) = 20K writes/sec' },
        { label: 'Webhook deliveries/sec', value: '10K TPS x 3 status changes avg = 30K webhooks/sec' },
        { label: 'Fraud model inferences/sec', value: '10K (one per transaction)' },
        { label: 'Storage (ledger, 1 year)', value: '365M txns x 500B = 182GB (small, but append-only)' },
      ],
    },
    highLevel: {
      components: [
        'Payment API (idempotent payment intent creation)',
        'Payment Orchestrator (saga coordinator)',
        'Tokenization Service (PCI-compliant card vault)',
        'Fraud Detection Engine (real-time ML scoring)',
        'Payment Processor Gateway (connects to card networks)',
        'Ledger Service (double-entry accounting)',
        'Webhook Service (event delivery to merchants)',
        'Reconciliation Engine (match internal records with bank statements)',
        'Currency Exchange Service (real-time rates)',
      ],
      description: 'A payment flows through multiple stages as a state machine: Created -> Fraud Check -> Authorized -> Captured -> Settled. The Payment Orchestrator coordinates this flow using the Saga pattern. Each step is idempotent and can be retried safely. Card data is tokenized at the edge (never stored in core systems). A double-entry ledger records every financial movement. The system prioritizes correctness over speed — it is better to be slow than to double-charge a customer.',
      diagram: `Merchant -> Payment API (create PaymentIntent with idempotency_key)
                              |
                    Payment Orchestrator (saga coordinator)
                              |
              Step 1: Fraud Check -> ML Model (< 100ms)
                              |
              [Score > threshold?] -> Reject (notify merchant)
                              |
              Step 2: Authorize -> Processor Gateway -> Card Network -> Issuing Bank
                              |
              [Authorized?] -> Hold amount on customer card
                              |
              Step 3: Capture -> Processor Gateway -> Move from hold to settlement
                              |
              Step 4: Ledger Entry -> Debit customer, Credit merchant (double-entry)
                              |
              Step 5: Notify -> Webhook to merchant (payment.succeeded)
                              |
              Step 6: Settlement -> Batch transfer to merchant bank (T+2 days)

Reconciliation (daily): Match ledger entries against bank statements, flag discrepancies`,
    },
    deepDive: {
      sections: [
        {
          title: 'Idempotency: Preventing Double-Charges',
          content: `The single most important property of a payment system. If a network timeout occurs after the charge goes through, the client retries — we must NOT charge twice.

**Idempotency key pattern:**
- Every API request includes an idempotency_key (client-generated UUID)
- Before processing, check: has this key been seen before?
- If yes: return the same response as the first time (from stored result)
- If no: process normally, store result keyed by idempotency_key

**Implementation:**
\`\`\`
Table: idempotency_keys
  key: string (PRIMARY KEY)
  request_hash: string (to detect different payloads with same key)
  response_status: int
  response_body: json
  created_at: timestamp
  expires_at: timestamp (TTL: 24 hours)
\`\`\`

**Race condition handling:** What if two identical requests arrive simultaneously?
- Use database row-level locking: INSERT with ON CONFLICT (key) DO NOTHING
- First request acquires the row, processes payment, writes response
- Second request sees the row exists, waits for response to be populated (poll or optimistic retry)

**Scope of idempotency:** The key is scoped to the API endpoint + merchant. Different merchants can use the same UUID without conflict.

**Critical insight:** Idempotency applies at the API layer AND at the processor level. We send our internal transaction_id to the card network, and they also deduplicate on their side. Belt AND suspenders.`,
        },
        {
          title: 'Payment State Machine and Saga Pattern',
          content: `Each payment moves through a strict state machine with compensating actions:

**States:**
CREATED -> PENDING_FRAUD_CHECK -> FRAUD_APPROVED -> AUTHORIZING -> AUTHORIZED -> CAPTURING -> CAPTURED -> SETTLING -> SETTLED

**Failure at each state triggers compensation:**
- Fraud check fails -> Mark DECLINED, notify merchant
- Authorization fails -> Mark DECLINED (insufficient funds, expired card)
- Capture fails after authorization -> Void the authorization (release hold on card)
- Settlement fails -> Retry settlement (fund are already captured, must settle eventually)

**Saga implementation:**
The Payment Orchestrator maintains a saga log:
\`\`\`
saga_log:
  payment_id: "pay_abc123"
  steps: [
    { step: "fraud_check", status: "completed", result: "approved", timestamp: ... },
    { step: "authorize", status: "completed", result: "auth_code: XYZ", timestamp: ... },
    { step: "capture", status: "in_progress", attempts: 2, timestamp: ... }
  ]
\`\`\`

**Crash recovery:** If the orchestrator crashes mid-saga, on restart it reads the saga log and resumes from the last incomplete step. Each step is idempotent, so retrying a completed step is safe (it returns the same result).

**Timeout handling:** If authorization takes >30 seconds, mark as timed out and retry once. If still no response, mark as UNKNOWN and escalate to manual review (do NOT auto-retry indefinitely for financial operations).`,
        },
        {
          title: 'Double-Entry Ledger System',
          content: `Every financial movement is recorded as a pair of entries that must balance:

**Double-entry principle:** For every debit, there must be an equal credit. The sum of all entries across all accounts must always equal zero.

**Account types:**
- Customer liability accounts (what we owe them / what they owe us)
- Merchant receivable accounts (what we owe merchants)
- Revenue accounts (our fees)
- Settlement accounts (pending bank transfers)
- Reserve accounts (held for chargebacks)

**Example — $100 payment with 2.9% fee:**
\`\`\`
Entry 1 (authorization):
  Debit:  customer_liability    $100.00
  Credit: pending_capture       $100.00

Entry 2 (capture):
  Debit:  pending_capture       $100.00
  Credit: merchant_receivable    $97.10
  Credit: revenue                 $2.90

Entry 3 (settlement to merchant):
  Debit:  merchant_receivable    $97.10
  Credit: settlement_bank        $97.10
\`\`\`

**Immutability:** Ledger entries are NEVER modified or deleted. Corrections are made by adding new compensating entries (e.g., refund = reverse entries).

**Implementation:** Append-only table in PostgreSQL with serializable isolation for writes. The "balance" of an account is the sum of all entries for that account. Materialized balance is maintained in a separate table for fast reads (updated transactionally with the ledger write).

**Reconciliation:** Daily batch job compares: our ledger totals vs. bank statements vs. processor reports. Any discrepancy is flagged for investigation. At Stripe's scale, this catches issues worth millions.`,
        },
        {
          title: 'Fraud Detection Pipeline',
          content: `Every transaction passes through fraud scoring before authorization:

**Real-time scoring (< 100ms):**
- ML model (gradient boosted trees — fast inference)
- Features: transaction amount, merchant category, customer location, device fingerprint, time since last transaction, historical spend pattern
- Output: fraud probability (0-1) and a decision (approve/review/decline)

**Feature computation:**
- Pre-computed: customer spend last 7/30/90 days, typical transaction amount, usual merchant categories
- Real-time: velocity (transactions in last hour), location consistency (IP vs billing address vs shipping), device trust score

**Decision thresholds:**
- Score < 0.1: auto-approve (95% of transactions)
- Score 0.1-0.7: approve but flag for async review
- Score > 0.7: decline immediately, notify customer

**3D Secure challenge:** For suspicious transactions in the "review" range, trigger 3DS authentication (customer verifies via bank app). This shifts liability from merchant to bank.

**Feedback loop:** Actual fraud reports (chargebacks filed 30-90 days later) are fed back as training labels. Model is retrained weekly. False positive rate is tracked and optimized (too many declines = lost revenue).

**Velocity rules (hard rules, no ML):**
- >5 transactions in 1 minute from same card -> block
- >$10,000 in single transaction on new card -> block
- Card used in 2 countries within 1 hour -> block`,
        },
        {
          title: 'PCI-DSS Compliance and Tokenization',
          content: `Card data is the most sensitive data in the system — strict security controls:

**Tokenization architecture:**
- The merchant's frontend uses our JavaScript SDK to collect card data
- Card number is sent directly to our Tokenization Service (separate, hardened infrastructure)
- Tokenization Service returns a token (e.g., "tok_abc123") to the frontend
- The merchant's backend uses this token for API calls — NEVER sees the raw card number
- Our core payment system also uses tokens — only the Tokenization Service has access to raw PANs

**Tokenization Service security:**
- Runs in an isolated VPC with no internet access (only whitelisted internal services)
- HSM (Hardware Security Module) for encryption keys — keys never leave the hardware
- Encrypted at rest (AES-256) and in transit (TLS 1.3)
- Full audit logging of every access (who, when, why)

**PCI-DSS scope reduction:**
- Only the Tokenization Service is in PCI scope (expensive audits)
- The rest of the system handles tokens, not cards — out of PCI scope
- This is the #1 reason companies use services like Stripe — avoid PCI audit burden

**Key rotation:** Encryption keys are rotated every 90 days. Old keys are retained for decryption of existing tokens but new encryptions use the new key. Batch re-encryption runs in background.

**Data retention:** Card tokens are valid indefinitely (for subscriptions). Raw card data is purged after tokenization — only encrypted reference exists in the vault.`,
        },
      ],
    },
    tradeoffs: {
      decisions: [
        {
          decision: 'Consistency model',
          option1: 'Eventual consistency (faster, more available)',
          option2: 'Strong consistency with serializable transactions',
          chosen: 'Strong consistency for ledger, eventual for non-financial operations',
          why: 'Financial records must never be inconsistent — a debit without its corresponding credit means lost money. The ledger uses serializable isolation. Non-critical paths (webhooks, analytics) use eventual consistency.',
        },
        {
          decision: 'Payment orchestration',
          option1: 'Choreography (events, loosely coupled)',
          option2: 'Orchestration (central coordinator, explicit flow)',
          chosen: 'Orchestration (saga coordinator)',
          why: 'Payment flows have strict ordering requirements and complex compensation logic. A central orchestrator makes the flow explicit, debuggable, and auditable. Choreography would scatter payment logic across services.',
        },
        {
          decision: 'Fraud detection timing',
          option1: 'Pre-authorization (blocks bad transactions before they reach the network)',
          option2: 'Post-authorization (never adds latency, catches fraud after the fact)',
          chosen: 'Pre-authorization',
          why: 'Post-authorization fraud detection means we must issue refunds for caught fraud (expensive, damages merchant relationship). Pre-auth blocking adds ~100ms but prevents the charge entirely.',
        },
        {
          decision: 'Settlement frequency',
          option1: 'Real-time settlement (immediate transfer to merchant)',
          option2: 'Batch settlement (daily/T+2 transfer)',
          chosen: 'Batch settlement (T+2 for standard, T+0 for premium merchants)',
          why: 'Real-time settlement increases chargeback risk (money already sent). T+2 gives time to catch fraud and handle disputes before funds leave our control. Offer instant payouts as a premium feature.',
        },
      ],
    },
    scalability: {
      bottlenecks: [
        'Ledger database write throughput (serializable transactions are expensive)',
        'Payment processor rate limits (Visa limits TPS per acquiring bank)',
        'Fraud model inference latency under load (must stay <100ms)',
        'Webhook delivery at scale (30K deliveries/sec with retry guarantees)',
        'Reconciliation job runtime as transaction volume grows (currently 2 hours for daily)',
      ],
      solutions: [
        'Ledger scaling: shard by merchant_id (each shard handles one merchant\'s entries independently). Cross-merchant operations (our revenue account) use async aggregation.',
        'Processor limits: maintain relationships with multiple acquiring banks. Route traffic across processors based on available capacity and success rates (intelligent routing).',
        'Fraud model: batch inference (score 100 transactions per GPU call instead of 1). Model distillation for smaller, faster model. Feature store pre-computation eliminates real-time feature engineering.',
        'Webhooks: dedicated delivery fleet with per-merchant queuing. Failed deliveries retry with exponential backoff (up to 72 hours). Dead-letter for persistent failures.',
        'Reconciliation: incremental reconciliation (process only new transactions since last run). Partition by date range. Run in parallel across merchant shards.',
      ],
    },
  },
  externalLinks: [
    { title: 'Stripe Payment Intents Documentation', url: 'https://stripe.com/docs/payments/payment-intents', type: 'documentation' },
    { title: 'Designing Payment Systems', url: 'https://www.youtube.com/watch?v=olfaBgJrUBI', type: 'video' },
    { title: 'Double-Entry Accounting for Developers', url: 'https://martin.kleppmann.com/2011/03/07/accounting-for-computer-scientists.html', type: 'article' },
  ],
}
