# Medical Test App (DLCT)

## Current State
App expired and needs a full rebuild with all previously implemented features.

## Requested Changes (Diff)

### Add
- Full rebuild of all features

### Modify
- N/A (rebuild from scratch)

### Remove
- N/A

## Implementation Plan
1. Multi-step workflow: Patient Details → Language Selection → Instructions → Confirmation → Ready to Begin → Test → Results
2. Patient details form: name, age, gender, address, emergency contact; reliable Save & Continue button
3. Language selection: English, Hindi, Kannada
4. Instructions page with DLCT steps and amber therapist note box with admin script in all three languages
5. Confirmation ("I Understand") → "Ready to Begin" screen → "Start Timer" button
6. Test page: 8.5×11 grid, 6×52 letters, 105 C/E targets, practice trial row at top (gray), click-to-mark with red strikethrough, live MM:SS timer, zoom disabled
7. Results page: score, time, omission/commission errors, left/right comparison, hemi-neglect flag, Diller et al. (1974) norms, Alzheimer's Stage Assessment card (color-coded), printable report, New Test button
