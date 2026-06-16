import { Topic } from '@/types/domain'

export const mlPipeline: Topic = {
  slug: 'ml-pipeline',
  name: 'ML Pipeline Architecture',
  description: 'Design end-to-end machine learning pipelines from data ingestion through deployment and monitoring',
  domainSlug: 'ai-proficiency',
  category: 'ml-systems',
  difficulty: 'advanced',
  estimatedMinutes: 45,
  prerequisites: ['model-selection', 'fine-tuning-decision'],
  relatedTopics: ['model-serving', 'llm-evaluation'],
  tags: ['mlops', 'feature-stores', 'experiment-tracking', 'model-registry', 'training-pipelines'],
  learn: {
    sections: [
      {
        id: 'pipeline-overview',
        title: 'End-to-End ML Pipeline Architecture',
        type: 'text',
        content: {
          body: 'A production ML pipeline is far more than model.fit(). It encompasses data ingestion, validation, feature engineering, training, evaluation, deployment, and continuous monitoring — each stage with its own failure modes and operational concerns. The pipeline must be reproducible, auditable, and capable of running at scale with minimal human intervention. Modern ML platforms (Kubeflow, SageMaker Pipelines, Vertex AI Pipelines) orchestrate these stages as DAGs, enabling automated retraining, A/B testing, and rollback.',
          keyPoints: [
            'The ML pipeline stages form a DAG: data ingestion → validation → feature engineering → training → evaluation → model registry → deployment → monitoring → (loop back to retraining)',
            'Data validation (Great Expectations, TFX Data Validation) catches schema drift, distribution shifts, and data quality issues before they corrupt model training',
            'Feature engineering must be consistent between training and serving — training-serving skew is the #1 silent killer of ML system performance',
            'Pipeline orchestrators (Kubeflow Pipelines, Airflow, Prefect, Dagster) manage dependencies, retries, caching, and lineage tracking across stages',
          ],
          realWorld: 'Uber built Michelangelo, an end-to-end ML platform that standardizes the pipeline from feature computation through deployment. Spotify uses Kubeflow Pipelines to train and deploy hundreds of recommendation models daily. Netflix uses Metaflow (open-sourced) to manage their ML pipeline DAGs.',
        },
      },
      {
        id: 'feature-stores',
        title: 'Feature Stores: Online vs Offline',
        type: 'interactive-comparison',
        content: {
          strategies: [
            {
              name: 'Offline Feature Store',
              description: 'Batch-computed features stored in a data warehouse (BigQuery, Redshift, S3/Parquet) for training. Supports time-travel queries to reconstruct point-in-time feature values for any historical training example.',
              pros: ['Handles massive feature tables (billions of rows)', 'Supports point-in-time joins to avoid data leakage', 'Cost-effective storage (columnar formats)', 'Enables feature reuse across teams and models'],
              cons: ['High latency (minutes to hours for feature computation)', 'Not suitable for real-time inference', 'Requires careful timestamp management to avoid future data leakage'],
              bestFor: 'Model training, batch inference, feature exploration, and historical analysis',
            },
            {
              name: 'Online Feature Store',
              description: 'Low-latency key-value store (Redis, DynamoDB, Bigtable) serving pre-computed features for real-time inference. Features are materialized from the offline store or computed via streaming pipelines.',
              pros: ['Sub-millisecond read latency for serving', 'Consistent features between training and serving', 'Supports real-time feature updates via streaming'],
              cons: ['Expensive for large feature sets (memory-bound)', 'Limited to key-value access patterns', 'Requires materialization pipeline from offline store'],
              bestFor: 'Real-time model serving where features must be fetched at prediction time (fraud detection, recommendations)',
            },
            {
              name: 'Streaming Feature Store',
              description: 'Real-time feature computation from event streams (Kafka, Kinesis) using Flink or Spark Structured Streaming. Features are computed on-the-fly and written to both online and offline stores.',
              pros: ['Near-real-time feature freshness (seconds)', 'Handles event-driven features (count of clicks in last 5 minutes)', 'Dual-write ensures training/serving consistency'],
              cons: ['Complex to build and debug', 'Exactly-once semantics are hard', 'Backfilling historical features requires separate batch pipeline'],
              bestFor: 'Features that depend on recent user behavior or rapidly changing signals (session features, trending scores)',
            },
            {
              name: 'Unified Feature Platform (Feast, Tecton, SageMaker Feature Store)',
              description: 'Managed platforms that abstract online/offline/streaming into a single API. Define features once as transformations, platform handles materialization, versioning, and serving.',
              pros: ['Single feature definition serves training and inference', 'Built-in point-in-time correctness', 'Feature registry with discovery and governance', 'Handles online/offline sync automatically'],
              cons: ['Platform lock-in', 'Less flexibility for custom compute patterns', 'Cost at scale (especially managed services like Tecton)'],
              bestFor: 'Organizations scaling ML with multiple teams needing feature reuse, governance, and operational simplicity',
            },
          ],
        },
      },
      {
        id: 'experiment-tracking',
        title: 'Experiment Tracking and Model Registries',
        type: 'text',
        content: {
          body: 'Experiment tracking records every detail of a training run — hyperparameters, metrics, artifacts, code version, data version, and environment — enabling reproducibility and systematic comparison. Model registries then provide a governed transition from "interesting experiment" to "production-ready model" with versioning, approval workflows, and lineage.',
          keyPoints: [
            'MLflow Tracking logs parameters, metrics, and artifacts for each run; MLflow Model Registry manages model lifecycle stages (Staging → Production → Archived)',
            'Weights & Biases (W&B) excels at visualization: learning curves, hyperparameter sweeps (Bayesian optimization), and collaborative experiment comparison dashboards',
            'Model registries enforce governance: every production model must have an owner, evaluation report, data lineage, and approval sign-off before deployment',
            'Data versioning (DVC, LakeFS, Delta Lake time travel) complements experiment tracking — you must version data alongside code to achieve true reproducibility',
          ],
          realWorld: 'Airbnb uses their internal ML platform (Bighead) with integrated experiment tracking to run thousands of experiments per week. Hugging Face Hub serves as both model registry and experiment tracker for the open-source community. LinkedIn uses a custom model registry that requires A/B test results before promoting models to production.',
        },
      },
      {
        id: 'automated-retraining',
        title: 'Automated Retraining and Continuous Training',
        type: 'text',
        content: {
          body: 'Models degrade over time as the world changes (concept drift, data drift). Automated retraining pipelines detect degradation and trigger retraining without human intervention, while guardrails prevent deploying a worse model than what is currently serving.',
          keyPoints: [
            'Retraining triggers: scheduled (daily/weekly), performance-based (metric drops below threshold), data-drift-based (distribution shift detected via KS test, PSI, or embedding drift)',
            'Champion-challenger pattern: new model (challenger) must beat current model (champion) on holdout set AND shadow traffic before promotion',
            'Guardrails prevent regression: automated evaluation suite runs on golden test sets, checks for bias/fairness metrics, and validates latency/throughput requirements',
            'Continuous training vs continuous deployment: CT retrains automatically but may gate deployment behind human approval for high-stakes models (medical, financial)',
          ],
          realWorld: 'Google describes their continuous training approach in the "ML Test Score" paper — they trigger retraining when serving data distributions diverge from training data by more than a threshold. DoorDash retrains their ETA prediction model daily on the previous day\'s delivery data to capture changing traffic patterns.',
        },
      },
      {
        id: 'pipeline-testing-observability',
        title: 'Pipeline Testing and Observability',
        type: 'text',
        content: {
          body: 'ML pipelines require testing strategies beyond software unit tests. You must validate data quality, model behavior, training stability, and infrastructure correctness. Observability means knowing not just "is the model up?" but "is the model performing well on the traffic it is actually seeing?"',
          keyPoints: [
            'Data tests: schema validation, null rate checks, distribution drift detection, referential integrity, freshness SLAs — tools like Great Expectations, Deequ, or Soda',
            'Model tests: behavioral testing (CheckList methodology), invariance tests (paraphrase should not change prediction), directional tests (increasing feature X should increase prediction Y), and slice-based evaluation on underrepresented groups',
            'Infrastructure tests: training completes within time budget, GPU utilization above threshold, pipeline DAG passes dry-run, serving endpoint meets latency SLA under load',
            'Production monitoring: prediction distribution shift, feature drift dashboards, model confidence calibration, human feedback correlation, and alerting on anomalous patterns',
          ],
          realWorld: 'Netflix monitors model predictions in production using their internal tool Metaflow + custom dashboards, alerting when prediction distributions shift significantly from training distributions. Google published the "ML Test Score" rubric with 28 specific tests every production ML system should pass.',
        },
      },
    ],
  },
  visualize: {
    type: 'ml-pipeline-viz',
    description: 'Explore an end-to-end ML pipeline DAG — configure data sources, feature computation, training infrastructure, and deployment strategy to see how stages interact',
    controls: [
      {
        id: 'feature-store-type',
        type: 'select',
        label: 'Feature Store Architecture',
        options: ['offline-only', 'online-offline', 'streaming-unified'],
        defaultValue: 'online-offline',
      },
      {
        id: 'retraining-trigger',
        type: 'select',
        label: 'Retraining Trigger',
        options: ['scheduled-daily', 'drift-based', 'performance-based'],
        defaultValue: 'drift-based',
      },
      {
        id: 'deployment-strategy',
        type: 'select',
        label: 'Deployment Strategy',
        options: ['blue-green', 'canary', 'shadow-mode'],
        defaultValue: 'canary',
      },
    ],
    scenarios: [
      {
        name: 'Startup ML Pipeline',
        description: 'Minimal viable pipeline with scheduled retraining and basic monitoring',
        config: { featureStoreType: 'offline-only', retrainingTrigger: 'scheduled-daily', deploymentStrategy: 'blue-green' },
      },
      {
        name: 'Production Recommendation System',
        description: 'Full-featured pipeline with streaming features, drift detection, and canary deployment',
        config: { featureStoreType: 'streaming-unified', retrainingTrigger: 'drift-based', deploymentStrategy: 'canary' },
      },
      {
        name: 'High-Stakes Financial Model',
        description: 'Conservative pipeline with extensive validation, shadow mode, and human-gated deployment',
        config: { featureStoreType: 'online-offline', retrainingTrigger: 'performance-based', deploymentStrategy: 'shadow-mode' },
      },
    ],
  },
  practice: {
    exercises: [
      {
        id: 'design-recommendation-pipeline',
        type: 'canvas',
        difficulty: 'advanced',
        prompt: 'Design an end-to-end ML pipeline for a video streaming platform\'s recommendation system. The system processes 500M user events per day (views, pauses, skips, completions), serves 50M daily active users with sub-100ms latency, and must retrain models to incorporate new content within 4 hours of upload. The platform has 10M videos and 200+ model features spanning user history, content metadata, and real-time session signals.',
        requirements: [
          'Design the feature engineering layer with online/offline/streaming feature stores and explain which features go where (user long-term preferences vs session signals vs content features)',
          'Architect the training pipeline including data sampling strategy, distributed training approach, and experiment tracking for comparing model architectures',
          'Define the automated retraining loop with specific triggers, champion-challenger evaluation, and guardrails preventing regression',
          'Specify the serving architecture supporting sub-100ms latency at 50M DAU scale including caching, pre-computation, and graceful degradation',
          'Design the monitoring and observability stack: what metrics to track, how to detect model degradation, and how to handle cold-start for new content and new users',
        ],
        hints: [
          'Feature partitioning: user history features (offline, daily recompute), content embeddings (offline, recompute on new content), session features (streaming, real-time clicks/watches), and contextual features (time of day, device — computed at serving time).',
          'For new content cold-start, consider a two-tower architecture where the content tower can encode new videos from metadata/thumbnails without retraining the full model.',
          'Monitoring should track per-cohort metrics (new users, power users, returning users) separately — aggregate metrics can mask degradation in specific segments.',
        ],
      },
    ],
  },
  assess: {
    prompts: [
      {
        id: 'fraud-detection-pipeline',
        difficulty: 'advanced',
        question: 'You are designing the ML pipeline for a fintech company\'s fraud detection system. The system processes 10M transactions per day, must score each transaction in under 50ms, and operates under strict regulatory requirements (model decisions must be explainable, all training data must be auditable, and model changes require compliance sign-off). The fraud landscape shifts rapidly — new attack patterns emerge weekly. Design the complete ML pipeline addressing: data management, feature engineering with training-serving consistency, model training and evaluation, deployment with regulatory compliance, and continuous adaptation to evolving fraud patterns.',
        rubric: [
          { dimension: 'Data Management', criteria: 'Addresses the extreme class imbalance (fraud < 0.1%), data labeling challenges (delayed labels — fraud confirmed days/weeks later), and regulatory data retention requirements. Proposes strategies for handling delayed ground truth and label correction.' },
          { dimension: 'Feature Engineering', criteria: 'Designs a multi-tier feature architecture (batch historical features, near-real-time aggregations, real-time transaction features) with explicit guarantees for training-serving consistency. Addresses feature freshness requirements for fraud-specific signals.' },
          { dimension: 'Training and Evaluation', criteria: 'Proposes evaluation beyond AUC-ROC: precision at specific recall thresholds, cost-weighted metrics (false negatives vs false positives), temporal evaluation (test on future data, not random splits), and robustness to adversarial distribution shifts.' },
          { dimension: 'Compliant Deployment', criteria: 'Designs deployment with model explainability (SHAP, feature importance), audit trails for every model decision, compliance gates before production promotion, and rollback capability that maintains decision continuity.' },
          { dimension: 'Continuous Adaptation', criteria: 'Proposes a strategy for rapidly adapting to new fraud patterns without full retraining — online learning, rule-based override layers, or rapid fine-tuning on emerging patterns with appropriate guardrails and human oversight.' },
        ],
        referenceSolution: `**Data Management:**
- Streaming ingestion via Kafka: raw transactions enriched with merchant data, device fingerprints, and historical user behavior
- Delayed label handling: transactions start as "unknown", labels confirmed after chargeback window (30-90 days). Use semi-supervised learning or confident learning to train on partially-labeled data
- Class imbalance: stratified sampling for training (undersample legitimate, oversample fraud), but evaluate on natural distribution. Use focal loss or cost-sensitive learning
- Data lineage: every training example traceable to source transaction, label provenance (was it customer-reported, rule-flagged, or analyst-confirmed?), and timestamp
- Regulatory compliance: all training data stored in immutable audit store with retention policies per jurisdiction (GDPR right-to-erasure handled via cryptographic erasure)

**Feature Engineering:**
- Tier 1 (Batch/Offline): user lifetime statistics (avg transaction amount, typical merchants, usual transaction times), merchant risk scores, device trust scores. Recomputed daily, stored in feature store
- Tier 2 (Near-Real-Time Streaming): transaction velocity (count/sum in last 1min, 5min, 1hr, 24hr), geographic velocity (distance between last two transactions / time), new merchant flags. Computed via Flink, written to online store
- Tier 3 (Real-Time at Serving): transaction amount deviation from user norm, merchant category match, time-of-day anomaly score. Computed at inference time from online features
- Training-serving consistency: all features defined in a shared feature definition layer (Feast/Tecton). Training retrieves features via point-in-time join; serving retrieves same features from online store. Integration tests validate consistency

**Training and Evaluation:**
- Temporal train/test split: train on months 1-6, validate on month 7, test on month 8. Never random splits for time-series fraud data
- Primary metric: precision@95% recall (catch 95% of fraud, minimize false positives). Secondary: dollar-weighted recall (catching high-value fraud matters more)
- Adversarial robustness: test against known fraud pattern mutations, measure performance on synthetically shifted distributions
- Explainability: SHAP values computed for every prediction, top contributing features stored for regulatory audit
- Model comparison: champion model vs challenger evaluated on 2 weeks of shadow traffic before promotion decision

**Compliant Deployment:**
- Model registry with mandatory fields: training data version, evaluation report, explainability report, bias analysis (by demographic), compliance officer sign-off
- Shadow mode for 2 weeks: new model scores live traffic in parallel, decisions logged but not enforced. Compare against champion
- Gradual rollout: 1% → 10% → 50% → 100% with automatic rollback if false positive rate spikes or dollar-weighted recall drops
- Decision audit: every scored transaction stores model version, feature values, prediction, SHAP explanation, and final decision (approve/decline/review)
- Rollback: maintain previous model version warm, can switch traffic in under 60 seconds

**Continuous Adaptation:**
- Rule layer: fraud analysts can deploy rules (regex patterns, velocity thresholds) that override model decisions within minutes of detecting new patterns. Rules are temporary until model catches up
- Rapid fine-tuning: when new fraud pattern confirmed, fine-tune model on augmented dataset including new examples. Accelerated evaluation pipeline (24hr shadow instead of 2 weeks) for targeted updates
- Online learning signal: feedback from manual reviews updates feature importance weights in near-real-time (not full model retraining)
- Adversarial monitoring: track model confidence distribution — sudden cluster of borderline scores suggests adversaries probing decision boundary
- Concept drift detection: monitor daily performance metrics, feature distribution stability, and prediction calibration. Alert when any deviates beyond 2-sigma from 30-day rolling average`,
        keyPoints: [
          'Fraud detection requires temporal evaluation (never random splits) because fraudsters adapt — test on future data to measure real-world performance',
          'Training-serving consistency in feature engineering is non-negotiable — use a unified feature definition that serves both training (point-in-time) and inference (online) identically',
          'Regulatory compliance demands full auditability: every model decision must be explainable, traceable to training data, and reversible',
          'Continuous adaptation uses a layered approach: fast rules for immediate response, rapid fine-tuning for known patterns, full retraining for fundamental shifts',
          'Class imbalance handling must extend beyond sampling — use cost-sensitive metrics (dollar-weighted recall) that reflect business impact of different error types',
        ],
      },
    ],
  },
  externalLinks: [
    { title: 'Hidden Technical Debt in Machine Learning Systems (Sculley et al., Google)', url: 'https://papers.nips.cc/paper/2015/hash/86df7dcfd896fcaf2674f757a2463eba-Abstract.html', type: 'article' },
    { title: 'MLflow: Open Source Platform for the Machine Learning Lifecycle', url: 'https://mlflow.org/docs/latest/index.html', type: 'documentation' },
    { title: 'Feast: Open Source Feature Store', url: 'https://docs.feast.dev/', type: 'documentation' },
    { title: 'Google ML Engineering Best Practices', url: 'https://developers.google.com/machine-learning/guides/rules-of-ml', type: 'article' },
    { title: 'Made With ML: MLOps Course', url: 'https://madewithml.com/', type: 'article' },
  ],
}
