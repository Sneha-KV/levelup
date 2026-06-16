import { UseCase } from '@/types/domain'

export const designVideoPlayerFe: UseCase = {
  slug: 'design-video-player-fe',
  name: 'Design Video Player (Frontend)',
  description: 'Design the frontend of a production video player — covering adaptive streaming (HLS/DASH), custom controls, accessibility, and quality-of-experience optimization.',
  difficulty: 'intermediate',
  estimatedMinutes: 45,
  company: ['YouTube', 'Netflix', 'Twitch'],
  relatedTopics: ['streaming', 'media-apis', 'accessibility', 'performance'],
  tags: ['hls', 'adaptive-bitrate', 'media-source-extensions', 'accessibility', 'video-controls', 'buffering'],
  flow: {
    requirements: {
      functional: [
        'Adaptive bitrate streaming (HLS/DASH) with quality selection',
        'Custom controls: play/pause, seek, volume, fullscreen, speed, captions',
        'Keyboard shortcuts and full screen reader accessibility',
        'Picture-in-Picture and mini-player mode',
        'Chapter markers and video preview thumbnails on hover',
        'Subtitle/caption rendering with style customization',
      ],
      nonFunctional: [
        'Time to first frame < 2s on broadband, < 5s on 3G',
        'Rebuffering ratio < 1% under normal network conditions',
        'Seek to any position loads new segment within 500ms',
        'Smooth quality transitions — no visible artifacts during ABR switch',
        'Accessible: all controls operable via keyboard, captions always available',
        'Memory usage stable during multi-hour playback (no leaks)',
      ],
      clarifyingQuestions: [
        'Streaming protocol? (Answer: HLS primary, DASH fallback)',
        'DRM required? (Answer: Yes, Widevine/FairPlay via EME)',
        'Live streaming support? (Answer: Yes, live + VOD)',
        'Ad integration? (Answer: Pre-roll/mid-roll via VAST/VPAID)',
        'Target platforms? (Answer: Web (desktop + mobile browsers))',
      ],
    },
    estimation: {
      assumptions: [
        'HLS segment duration: 6 seconds',
        'Buffer target: 30 seconds ahead',
        'Quality tiers: 360p (800kbps), 720p (2.5Mbps), 1080p (5Mbps), 4K (15Mbps)',
        'Thumbnail sprites: 160x90 every 10 seconds',
      ],
      calculations: [
        { label: 'Buffer memory (1080p, 30s)', value: '5Mbps * 30s = 18.75MB' },
        { label: 'Segments in buffer', value: '30s / 6s = 5 segments ahead' },
        { label: 'Thumbnail sprite sheet', value: '1hr video / 10s * 14KB = ~500KB total' },
        { label: 'Startup segments needed', value: '2 segments (12s) for safe playback start' },
      ],
    },
    highLevel: {
      components: [
        'HLS/DASH Parser (manifest + segment loading)',
        'Adaptive Bitrate (ABR) Controller',
        'Media Source Extensions (MSE) Buffer Manager',
        'Custom Controls UI (React overlay)',
        'Subtitle Renderer (WebVTT/TTML parser)',
        'Thumbnail Preview Generator',
        'Analytics / QoE Reporter',
        'DRM Handler (EME integration)',
      ],
      description: 'The player uses hls.js (or shaka-player) to parse HLS manifests and manage segment fetching. The ABR controller monitors bandwidth and buffer health to select quality levels. Segments are fed to the browser via Media Source Extensions (MSE). Custom controls overlay the <video> element, providing consistent UX across browsers. Subtitles are parsed from WebVTT and rendered as styled HTML overlays (not native <track>) for full customization.',
      diagram: `HLS Manifest -> hls.js (parser + loader) -> ABR Controller (bandwidth estimation)
                                                                |
                                              Segment Fetcher -> MSE SourceBuffer -> <video> element
                                                                |
                                              Controls UI (React overlay) <- Keyboard/A11y Manager
                                                                |
                                              Subtitle Renderer (WebVTT -> styled overlay)
                                                                |
                                              QoE Analytics (buffering, bitrate, errors)`,
    },
    deepDive: {
      sections: [
        {
          title: 'Adaptive Bitrate Algorithm',
          content: `The ABR controller decides which quality level to request for each segment. I would implement a hybrid approach: (1) Bandwidth estimation — EWMA (exponentially weighted moving average) of recent segment download speeds. (2) Buffer-based — if buffer drops below 10s, step down quality immediately; if buffer exceeds 25s, consider stepping up. (3) Startup optimization — begin at lowest quality for fast first frame, then ramp up aggressively. Quality switches happen only at segment boundaries to avoid mid-segment artifacts. A hysteresis mechanism prevents oscillation (must sustain higher bandwidth for 3 segments before upgrading).`,
        },
        {
          title: 'Custom Controls and Accessibility',
          content: `Native browser controls are inconsistent and limited. Custom controls are a React overlay with: play/pause button, seek bar (range input with progress fill), volume slider, quality selector, speed selector, fullscreen toggle, and caption toggle. Accessibility: all controls are buttons/inputs with aria-labels; keyboard shortcuts (space=play, f=fullscreen, m=mute, arrows=seek); focus management traps focus within the player in fullscreen; a visually-hidden aria-live region announces state changes (e.g., "Playing", "Paused", "Quality changed to 1080p").`,
        },
        {
          title: 'Seek and Thumbnail Preview',
          content: `On seek bar hover, a thumbnail preview shows the frame at that timestamp. Implementation: the server generates thumbnail sprite sheets (grid of 160x90 frames every 10s). The player downloads the sprite metadata (timestamp -> sprite position) and on hover calculates which sprite to show via background-position offset on a div. On actual seek, the player: (1) Flushes the MSE buffer from the seek point forward. (2) Requests the segment containing the target timestamp. (3) Appends the segment and resumes playback. For fast seeking, we can preload I-frame-only tracks (low-res keyframe stream).`,
        },
        {
          title: 'Subtitle Rendering',
          content: `I would avoid native <track> elements because they offer limited styling control. Instead, parse WebVTT cues into structured data (start, end, text, positioning) and render as absolutely-positioned HTML divs over the video. This enables: custom fonts/colors matching brand, background opacity control, position adjustments for bottom-of-screen overlays, and animation (fade in/out). The renderer syncs with video.currentTime via requestAnimationFrame, showing/hiding cues efficiently using a binary search on sorted cue start times.`,
        },
      ],
    },
    tradeoffs: {
      decisions: [
        {
          decision: 'Streaming library',
          option1: 'hls.js (HLS-focused, lightweight, widely adopted)',
          option2: 'shaka-player (HLS + DASH, DASH-native DRM, heavier)',
          chosen: 'hls.js',
          why: 'HLS is our primary protocol; hls.js is smaller (60KB vs 150KB) and has excellent ABR; add shaka only if DASH/DRM is needed',
        },
        {
          decision: 'Subtitle rendering',
          option1: 'Custom HTML overlay (full styling control)',
          option2: 'Native <track> element (simpler, browser-rendered)',
          chosen: 'Custom HTML overlay',
          why: 'Native tracks have inconsistent styling across browsers; custom rendering ensures brand consistency and advanced positioning',
        },
        {
          decision: 'Buffer strategy',
          option1: 'Aggressive buffering (60s ahead, smooth but high data use)',
          option2: 'Conservative buffering (15s ahead, lower data but more risk)',
          chosen: '30s buffer with adaptive adjustment',
          why: 'Balances rebuffer risk vs data usage; reduce to 15s on mobile data, increase to 60s on stable broadband',
        },
      ],
    },
    scalability: {
      bottlenecks: [
        'Memory growth during long playback sessions (unreleased source buffers)',
        'Bandwidth waste from buffering ahead then user seeks away',
        'CPU usage from subtitle parsing and overlay rendering',
        'Multiple player instances on a page (infinite scroll with videos)',
      ],
      solutions: [
        'Implement eviction — remove source buffer data more than 30s behind current time via SourceBuffer.remove()',
        'Limit forward buffer to 30s; cancel pending segment requests on seek',
        'Batch subtitle cue updates — only recompute visible cues on timeupdate (4Hz, not every frame)',
        'Share a single MSE/hls.js instance pool; only one player actively buffers, others show poster until interaction',
      ],
    },
  },
  externalLinks: [
    { title: 'hls.js Documentation', url: 'https://github.com/video-dev/hls.js/blob/master/docs/API.md', type: 'documentation' },
    { title: 'Building a Video Player (YouTube Engineering)', url: 'https://www.youtube.com/watch?v=jLcPG_P5yME', type: 'video' },
    { title: 'Media Source Extensions (MDN)', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Media_Source_Extensions_API', type: 'documentation' },
  ],
}
