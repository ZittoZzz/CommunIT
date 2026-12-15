# Hyperframes composition brief: CommunIT

Build the 22-second, 1920×1080, 30fps polished launch film defined in brag-plan.md. Keep the four scene durations and grounded copy from that plan. The centerpiece is the real event-list → n8n detail interaction, followed by the real course section. Use the captured screen assets and original brand SVG/font. The final CTA is communit-ph.tech.

LOOK: #faf9f6 paper / #dfe1df canvas / #1e252b ink / #596269 secondary / #2454d3 cobalt; Manrope 650/750; 64–110px headlines, 30–36px support, 28px music credit; title-safe 192px horizontal inset; softly shadowed actual screens with 22px corners. Preserve screenshot content and proportions. Use deliberate crossfades and a pointer traveling to real controls. Avoid abstract filler, fake records, new UI, statistics, personal data, and claims about sign-in/email completion.

Root composition declares brand/text variables and mounts one editable sub-composition per scene. Timelines are paused and deterministic. All assets are local. Grounded copy remains DOM text for contrast/layout checks. Screenshot UI text is visually inspected separately.

Music and original logo/font are supplied in assets/. Use the volume/fade and cue plan. Select two quiet UI sounds from the brag skill's assets/sfx/sfx-analysis.md. Use media-use/audio/scripts/extract-audio-data.py for a build-time entrance accent, not looping motion. No narration.

Hyperframes v0.10.27 and matching skills are read from the official release in /tmp/communit-brag-tools/hyperframes. Brag replaces the generic storyline/SPEC/history/usage/feedback workflow. Telemetry is disabled for this run. Use its launcher, format/motion/look contract, registry lookup, and check --json gate. Check must audit real text and have zero errors. Inspect scene and transition snapshots before the delivery render, then inspect decoded MP4 frames and ffprobe metadata. Keep the original duration/frame count while replacing frame zero with the selected poster.

Output: brag-output/brag.mp4, brag.jpg, share-copy.txt, credits.txt; editable project brag-output/composition/.
