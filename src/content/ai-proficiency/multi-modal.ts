import { Topic } from '@/types/domain'

export const multiModal: Topic = {
  slug: 'multi-modal',
  name: 'Multi-Modal AI Systems',
  description: 'Design AI systems that process and combine vision, language, audio, and document modalities for richer understanding',
  domainSlug: 'ai-proficiency',
  category: 'production',
  difficulty: 'intermediate',
  estimatedMinutes: 35,
  prerequisites: ['model-selection', 'prompt-engineering'],
  relatedTopics: ['agent-architecture', 'ai-cost-optimization'],
  tags: ['multi-modal', 'vision-language', 'document-understanding', 'audio-ai', 'video-analysis', 'ocr'],
  learn: {
    sections: [
      {
        id: 'vision-language-models',
        title: 'Vision-Language Models: Architecture and Capabilities',
        type: 'text',
        content: {
          body: 'Vision-language models (VLMs) accept both images and text as input, enabling tasks from image description to visual reasoning. Modern VLMs like GPT-4o, Claude vision, and Gemini Pro Vision use a vision encoder (typically ViT) that converts images into token-like representations processed alongside text tokens in a unified transformer.',
          keyPoints: [
            'Architecture: image → vision encoder (ViT/SigLIP) → projection layer → interleaved with text tokens in the language model decoder. The projection layer aligns visual features to the text embedding space',
            'GPT-4o processes images at multiple resolutions: low-res (512×512, fixed 85 tokens) for quick understanding, high-res (up to 2048×2048, tiled into 512px patches, 170 tokens each) for detail. Cost and latency scale with resolution choice',
            'Claude vision supports up to 20 images per request with strong performance on charts, diagrams, handwriting, and spatial reasoning. Excels at structured extraction from complex visual layouts',
            'Key capabilities: OCR and text extraction, chart/graph interpretation, UI element identification, spatial relationship reasoning, visual question answering, and image comparison/difference detection',
          ],
          realWorld: 'Stripe uses GPT-4V to extract structured data from uploaded identity documents for KYC verification. Notion AI uses vision models to understand and describe images within documents. GitHub Copilot uses vision capabilities to understand UI mockups and generate corresponding code.',
        },
      },
      {
        id: 'document-understanding',
        title: 'Document Understanding: OCR + LLM Pipelines',
        type: 'interactive-comparison',
        content: {
          strategies: [
            {
              name: 'Direct Vision Model Processing',
              description: 'Send document images directly to a VLM (GPT-4o, Claude) and extract information via prompting. No separate OCR step — the model handles text recognition and understanding in one pass.',
              pros: ['Simplest architecture (single model call)', 'Handles complex layouts (tables, forms, mixed content) holistically', 'Understands context and relationships between document elements', 'No OCR preprocessing pipeline to maintain'],
              cons: ['Expensive for high-volume processing (vision tokens cost more)', 'Page limit per request (typically 20 pages max)', 'May miss fine text or low-resolution content', 'Not deterministic — same document may extract slightly differently'],
              bestFor: 'Low-to-medium volume document processing where layout understanding matters more than pixel-perfect OCR accuracy',
            },
            {
              name: 'OCR + LLM Pipeline',
              description: 'First extract text using specialized OCR (Tesseract, Azure Document Intelligence, AWS Textract) with layout preservation, then feed structured text to an LLM for understanding, classification, or information extraction.',
              pros: ['Higher text accuracy than vision-only (dedicated OCR models)', 'Cheaper at scale (OCR is much cheaper per page than vision model calls)', 'Deterministic text extraction (same input → same text)', 'Can process hundreds of pages efficiently'],
              cons: ['Loses visual context (images, formatting, spatial relationships)', 'Two-step pipeline adds complexity', 'OCR errors cascade into LLM understanding errors', 'Layout reconstruction from OCR output is imperfect'],
              bestFor: 'High-volume document processing where text accuracy is critical: legal documents, financial statements, medical records',
            },
            {
              name: 'Hybrid: OCR + Vision + LLM',
              description: 'Use OCR for text extraction AND send the document image to a VLM. Combine OCR text (accurate character recognition) with vision understanding (layout, tables, images) in a single LLM prompt for best-of-both-worlds extraction.',
              pros: ['Best accuracy: OCR text + visual context combined', 'Handles tables (vision understands structure, OCR provides exact text)', 'Robust to OCR errors (vision model can correct based on context)', 'Works across document types (forms, receipts, contracts, handwritten)'],
              cons: ['Most expensive approach (OCR + vision + LLM costs)', 'Higher latency (multiple processing stages)', 'Complex pipeline with multiple failure points', 'May be overkill for simple documents'],
              bestFor: 'High-stakes document processing where accuracy justifies cost: financial auditing, insurance claims, regulatory compliance documents',
            },
            {
              name: 'Specialized Document AI Models',
              description: 'Purpose-built models trained specifically for document understanding: LayoutLM, Donut, Azure Document Intelligence custom models. These models understand document structure natively without general-purpose LLM overhead.',
              pros: ['Highly accurate for specific document types', 'Much faster and cheaper than VLM approaches', 'Can be fine-tuned on domain-specific documents', 'Deterministic outputs with confidence scores'],
              cons: ['Limited to trained document types (invoices, receipts, forms)', 'Cannot handle novel document formats without retraining', 'No general reasoning capability (just extraction)', 'Requires labeled training data for custom document types'],
              bestFor: 'High-volume, standardized document processing: invoice extraction, receipt parsing, form processing where document format is consistent',
            },
          ],
        },
      },
      {
        id: 'audio-pipelines',
        title: 'Audio AI Pipelines: Speech and Sound Understanding',
        type: 'text',
        content: {
          body: 'Audio AI pipelines convert speech and sound into actionable information by chaining specialized models: speech-to-text (ASR), speaker identification, sentiment detection, and language understanding. Modern architectures combine Whisper-class ASR with LLMs for end-to-end audio understanding.',
          keyPoints: [
            'Whisper (OpenAI): state-of-the-art ASR supporting 99 languages with automatic language detection. Large-v3 achieves 1-3% WER on English. Can run locally (whisper.cpp) or via API. Handles accents, background noise, and code-switching',
            'Pipeline architecture: audio → VAD (voice activity detection) → ASR (Whisper) → diarization (who spoke when, pyannote) → LLM analysis (summarization, action items, sentiment). Each stage can fail independently — design for graceful degradation',
            'Real-time vs batch: real-time transcription requires streaming ASR with chunked processing (Whisper not ideal — use Deepgram, AssemblyAI, or streaming models). Batch processing (recorded calls, podcasts) can use higher-accuracy models without latency constraints',
            'Audio-native models: GPT-4o audio mode and Gemini 2.0 accept raw audio directly, understanding tone, emotion, and non-verbal cues without intermediate transcription. Enables voice agents that respond naturally to conversation dynamics',
          ],
          realWorld: 'Zoom AI Companion uses ASR + LLM to generate meeting summaries and action items in real-time. Call centers use Whisper + LLM pipelines to analyze 100% of calls for quality assurance and compliance (previously only 2-5% were human-reviewed). Spotify uses Whisper to transcribe podcasts for search indexing.',
        },
      },
      {
        id: 'video-analysis',
        title: 'Video Analysis and Understanding',
        type: 'text',
        content: {
          body: 'Video understanding combines temporal reasoning over frame sequences with audio understanding and spatial analysis. The challenge is efficiently processing minutes-to-hours of video (potentially millions of frames) while capturing both fine-grained actions and high-level narrative.',
          keyPoints: [
            'Frame sampling strategies: uniform sampling (1 frame per N seconds), scene-change detection (sample at transitions), keyframe extraction (I-frames from video codec), or adaptive sampling (more frames during action, fewer during static scenes)',
            'Gemini 2.0 Flash natively processes up to 1 hour of video (as interleaved frames + audio) in a single context window. GPT-4o processes video as a sequence of image frames with audio transcript. Both enable temporal reasoning ("what happened before the accident?")',
            'Video RAG: for long videos, create a searchable index: extract frames + transcripts + scene descriptions → embed into vector store → retrieve relevant segments for specific questions. Avoids processing entire video for each query',
            'Multi-stream analysis: process video (visual), audio (speech + sounds), and text (subtitles, on-screen text) as parallel streams, then fuse understanding in the LLM. Critical for content like lectures (slides + speech) or surveillance (visual + audio events)',
          ],
          realWorld: 'YouTube uses multi-modal AI to automatically generate chapters, descriptions, and content warnings from video content. Security companies use video AI to analyze surveillance feeds for anomaly detection. Loom and similar tools use video understanding to generate summaries and searchable transcripts from screen recordings.',
        },
      },
      {
        id: 'modality-routing',
        title: 'Routing by Modality and Combining Modalities',
        type: 'text',
        content: {
          body: 'Production multi-modal systems must efficiently route inputs to appropriate processing pipelines based on content type, combine information across modalities for holistic understanding, and handle gracefully when some modalities are missing or low-quality.',
          keyPoints: [
            'Modality detection and routing: classify input type (text, image, audio, video, document) → route to specialized preprocessing → normalize into text/embedding representation → unified reasoning in LLM. Use MIME type detection + content analysis for accurate routing',
            'Late fusion (recommended for most cases): process each modality independently with specialized models, combine extracted information in a final LLM reasoning step. Simpler to debug, modular, and each component can be optimized independently',
            'Early fusion: feed raw multi-modal inputs directly to a single model (GPT-4o, Gemini) that processes all modalities simultaneously. Better for tasks requiring cross-modal attention (describing what someone is saying while showing an image) but requires expensive multi-modal models',
            'Missing modality handling: design systems that degrade gracefully when a modality is unavailable or low-quality. Example: if audio is noisy, fall back to video-only analysis with on-screen text extraction. Confidence scoring per modality enables weighted fusion',
          ],
          realWorld: 'Google Lens combines camera input (image) with optional text queries for multi-modal search. Accessibility tools combine audio description (for visually impaired) with visual description (for hearing impaired) from the same content. Customer support AI routes tickets with screenshots to vision-capable models while text-only tickets go to text models.',
        },
      },
    ],
  },
  visualize: {
    type: 'multi-modal-viz',
    description: 'Explore how different modality combinations and processing strategies affect system capabilities, cost, and accuracy for various use cases',
    controls: [
      {
        id: 'input-modalities',
        type: 'select',
        label: 'Input Modalities',
        options: ['text-only', 'text-image', 'text-audio', 'text-image-audio', 'video-full'],
        defaultValue: 'text-image',
      },
      {
        id: 'fusion-strategy',
        type: 'select',
        label: 'Fusion Strategy',
        options: ['early-fusion', 'late-fusion', 'hybrid'],
        defaultValue: 'late-fusion',
      },
      {
        id: 'processing-budget',
        type: 'select',
        label: 'Processing Budget',
        options: ['economy', 'balanced', 'premium'],
        defaultValue: 'balanced',
      },
    ],
    scenarios: [
      {
        name: 'Document Processing Pipeline',
        description: 'Extract and understand information from mixed documents with text, images, and tables',
        config: { inputModalities: 'text-image', fusionStrategy: 'hybrid', processingBudget: 'balanced' },
      },
      {
        name: 'Meeting Intelligence',
        description: 'Process meeting recordings with video (screen shares), audio (speech), and chat text',
        config: { inputModalities: 'text-image-audio', fusionStrategy: 'late-fusion', processingBudget: 'premium' },
      },
      {
        name: 'Content Moderation',
        description: 'Analyze user-generated content across all modalities for policy violations',
        config: { inputModalities: 'video-full', fusionStrategy: 'early-fusion', processingBudget: 'economy' },
      },
    ],
  },
  practice: {
    exercises: [
      {
        id: 'design-document-ai-platform',
        type: 'canvas',
        difficulty: 'intermediate',
        prompt: 'Design a multi-modal document understanding platform for an insurance company. The platform processes insurance claims that include: scanned paper forms (handwritten and typed), photos of damage (vehicle accidents, property damage, medical images), audio recordings of phone claims, and digital PDFs with attached evidence. The system must extract structured claim information, assess damage severity from photos, transcribe and summarize phone claims, and route claims to appropriate adjusters based on complexity. Process 10,000 claims per day with 95% extraction accuracy on structured fields.',
        requirements: [
          'Design the modality detection and routing layer: how to identify input types, route to appropriate processing pipelines, and handle mixed-modality claims (form + photos + audio in one submission)',
          'Architect the document processing pipeline: OCR strategy for handwritten forms, table extraction for typed forms, and how to handle poor scan quality gracefully',
          'Design the image analysis component: damage severity assessment from photos, fraud detection signals (metadata analysis, image manipulation detection), and multi-image reasoning (before/after comparison)',
          'Specify the audio processing pipeline: transcription of phone claims, speaker separation (adjuster vs claimant), key information extraction (dates, amounts, descriptions), and sentiment analysis',
          'Define the fusion and decision layer: how to combine information from all modalities into a unified claim record, resolve conflicts between modalities (phone says $5000, form says $3000), and route to human review when confidence is low',
        ],
        hints: [
          'For handwritten form OCR, use a hybrid approach: specialized handwriting recognition (Azure Document Intelligence / Google Document AI) for field extraction, with VLM as fallback for fields where OCR confidence is low. Validate extracted values against expected formats (dates, policy numbers).',
          'Damage assessment from photos should use a combination of classification (damage type: collision, fire, water, theft) and severity scoring (minor/moderate/severe/total loss). Train on historical claims with known outcomes for calibrated severity scores.',
          'When modalities conflict, create a confidence-weighted resolution: if phone transcript says "$5,000 damage" with high ASR confidence and the form says "$3,000" with low OCR confidence (handwritten, smudged), prefer the phone transcript. Flag significant discrepancies for human review.',
        ],
      },
    ],
  },
  assess: {
    prompts: [
      {
        id: 'multi-modal-platform-assessment',
        difficulty: 'advanced',
        question: 'You are designing a multi-modal AI platform for a large e-learning company. The platform must: (1) automatically generate searchable transcripts and summaries from 50,000 video lectures (ranging from 5 minutes to 3 hours), (2) understand and index slide content, code demonstrations, whiteboard drawings, and instructor annotations within videos, (3) enable students to ask questions about specific video moments ("What did the instructor mean at 23:45 when they drew that diagram?"), (4) support 15 languages with automatic translation of content, and (5) detect and flag accessibility issues (missing captions, low audio quality, text too small to read). Design the complete multi-modal architecture handling video, audio, visual content, and text at scale.',
        rubric: [
          { dimension: 'Video Processing Pipeline', criteria: 'Designs scalable video ingestion: frame sampling strategy for different content types (slides vs whiteboard vs code), parallel audio/video processing streams, handling of 3-hour videos within model context limits (segmentation strategy), and batch processing architecture for 50K videos.' },
          { dimension: 'Multi-Modal Understanding', criteria: 'Combines visual (slides, diagrams, code), audio (speech, emphasis), and temporal (sequence of events, transitions) understanding. Addresses how to maintain context across long videos and index content for moment-level retrieval.' },
          { dimension: 'Search and Q&A Architecture', criteria: 'Designs the indexing strategy for moment-level search: embedding segments with timestamp metadata, multi-modal retrieval (student asks about a visual concept → retrieve the video moment showing it), and RAG over video content.' },
          { dimension: 'Multilingual and Accessibility', criteria: 'Handles 15-language content: ASR model selection per language, translation pipeline (audio → transcript → translated transcript → translated captions), and accessibility analysis (caption quality scoring, audio clarity metrics, visual legibility checks).' },
          { dimension: 'Scale and Cost Management', criteria: 'Addresses processing 50K videos cost-efficiently: prioritization (popular videos processed first), incremental processing (only re-process changed segments on video updates), tiered quality (premium courses get more detailed analysis), and storage/compute architecture.' },
        ],
        referenceSolution: `**Video Processing Pipeline:**
- Ingestion: videos uploaded → queue (SQS/Kafka) → parallel processing workers
- Audio stream: extract audio → Whisper large-v3 for transcription (batch mode, handles all 15 languages with auto-detection) → sentence-level timestamps → speaker diarization for multi-instructor courses
- Video stream: scene-change detection splits video into segments (avg 30-60s each). Frame sampling strategy per segment type:
  - Slide presentations: sample at slide transitions only (1 frame per slide, detected via high frame-difference score)
  - Code demonstrations: sample every 5 seconds (code changes frequently)
  - Whiteboard/drawing: sample every 3 seconds (capturing progressive drawing)
  - Talking head (no visual content): sample every 30 seconds (minimal visual information)
- For 3-hour videos: process in 10-minute segments, maintain running context summary passed to next segment. Final summary aggregates segment summaries
- Scale: 50K videos × avg 45 min = 37,500 hours of content. Process with 100 workers → complete initial processing in ~2 weeks. Incremental updates processed within 24 hours

**Multi-Modal Understanding:**
- Per-segment extraction:
  - Visual: OCR text from slides/code, diagram description (VLM), key visual elements identified and described
  - Audio: transcript with timestamps, key terms extraction, instructor emphasis detection (louder/repeated = important)
  - Temporal: transition type (new topic, example, recap), progressive concept building tracked across segments
- Segment metadata object: { timestamp_range, transcript, visual_description, slide_text, code_snippets[], diagram_descriptions[], key_concepts[], topic_labels[] }
- Long-video context: hierarchical summarization — segment summaries (30-60s) → section summaries (5-10 min) → chapter summaries (30-60 min) → video summary. Each level links to child segments for drill-down
- Cross-reference detection: "As we discussed in Lecture 3..." → link to the referenced moment in another video

**Search and Q&A Architecture:**
- Indexing: each segment gets a multi-modal embedding combining transcript text + visual description + extracted code/formulas into a single rich text representation, embedded with text-embedding-3-large
- Moment-level retrieval: student query → embed → vector search over segment embeddings → return top-5 segments with timestamps and preview thumbnails
- Visual concept search: student uploads/describes a diagram → VLM generates description → search for segments with similar visual descriptions
- RAG for Q&A: retrieve relevant segments + their context (previous/next segments for continuity) → assemble context with timestamps → LLM generates answer citing specific moments [Video: "Intro to Recursion", 23:45-24:30]
- Follow-up capability: maintain conversation state so students can ask clarifying questions about retrieved segments without re-specifying the moment

**Multilingual and Accessibility:**
- ASR: Whisper large-v3 handles all 15 languages with automatic detection. For languages with >5% WER, add language-specific post-processing (proper noun correction, domain terminology)
- Translation pipeline: original transcript → machine translation (DeepL/Google Translate) → LLM post-editing for technical accuracy → human review for top-10 courses. Translated captions synchronized to original audio timestamps
- Subtitle generation: transcript → segmentation into subtitle-length chunks (max 2 lines, 42 chars per line) → timing alignment with speech → rendered as WebVTT
- Accessibility analysis:
  - Caption completeness: flag segments where ASR confidence < 0.8 (mumbling, technical jargon) for human captioning
  - Audio quality scoring: SNR (signal-to-noise ratio) analysis, flag videos with background noise > threshold
  - Visual legibility: analyze slide text size, contrast ratio, and color accessibility. Flag slides failing WCAG AA standards
  - Missing alt-text: identify diagrams/images in slides without verbal description (instructor doesn't explain what's shown)

**Scale and Cost Management:**
- Tiered processing:
  - Premium courses (top 1000 by enrollment): full multi-modal analysis, human-reviewed translations, highest quality embeddings
  - Standard courses (next 10,000): automated full pipeline, machine translation, standard embeddings
  - Long-tail (remaining 39,000): transcript + basic visual extraction only, processed on spot instances
- Cost optimization:
  - Whisper runs on self-hosted GPU cluster (much cheaper than API for 37K hours of audio): ~$0.50/hour of audio
  - VLM calls (frame analysis): batch API at 50% discount, only process keyframes (not every frame). ~$0.02/frame × 500 frames/hour-video = $10/video average
  - Embeddings: batch generation, one-time cost per video (~$0.50/video)
  - Total estimated cost: ~$500K for initial processing, ~$50K/month for new content
- Incremental updates: hash each segment, only re-process when content changes. Video edits (trimming, re-ordering) trigger partial re-processing, not full re-indexing
- Storage: segment metadata in PostgreSQL (structured search), embeddings in pgvector (similarity search), video frames in S3 (retrieval for display), transcripts in Elasticsearch (full-text search)`,
        keyPoints: [
          'Video AI at scale requires content-aware frame sampling — different visual content types (slides, code, whiteboard, talking head) have vastly different information density and should be sampled accordingly',
          'Multi-modal indexing for video combines transcript embeddings, visual descriptions, and extracted content into unified segment representations that enable moment-level retrieval',
          'Long video processing must use hierarchical segmentation (segments → sections → chapters → video) to stay within model context limits while maintaining coherent understanding',
          'Multilingual support starts with Whisper (99 languages) but requires per-language quality monitoring, domain-specific post-processing, and graceful fallback when ASR confidence is low',
          'Cost management at 50K videos requires aggressive tiering: process popular content at highest quality, use batch APIs and spot instances for long-tail content, and implement incremental processing for updates',
        ],
      },
    ],
  },
  externalLinks: [
    { title: 'OpenAI Vision Guide: GPT-4o with Vision', url: 'https://platform.openai.com/docs/guides/vision', type: 'documentation' },
    { title: 'Anthropic: Vision with Claude', url: 'https://docs.anthropic.com/en/docs/build-with-claude/vision', type: 'documentation' },
    { title: 'OpenAI Whisper: Robust Speech Recognition', url: 'https://github.com/openai/whisper', type: 'documentation' },
    { title: 'Google Gemini Multi-Modal Capabilities', url: 'https://ai.google.dev/gemini-api/docs/vision', type: 'documentation' },
    { title: 'LLaVA: Large Language and Vision Assistant', url: 'https://arxiv.org/abs/2304.08485', type: 'article' },
  ],
}
