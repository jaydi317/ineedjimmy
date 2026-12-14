# On-Hold Photo Slots (Waiting for Dr. Marcus McCray's Own Photos)

Dr. McCray noted in his Dec 12 walkthrough (and confirmed via Dr. McCray's Claude) that the photo swaps below are **ON HOLD** until he emails his own real clinic/patient-consented photos.

The moment Dr. McCray emails any of these photos, convert to `800px` wide `.jpg` (quality 84) + `.webp` (quality 84), drop into `01-site-production/images/photos/` using the exact target filename below, and update the single HTML path listed. **Keep zero location labels inside picture frames.**

| # | Page / Section | Current Image File | Target Filename When Doc Sends Photo | Notes / Orientation |
| :--- | :--- | :--- | :--- | :--- |
| 1 | `/services/dry-needling/` (hero + mobile `.pp-phone`) | `doc-portrait-560.jpg` | `doc-dry-needling-800.jpg` + `.webp` | 4:3 or 4:5 portrait, Dr. McCray performing dry needling |
| 2 | `/services/cupping/` (hero + mobile `.pp-phone`) + `/services/index.html` (`CP` badge) | `dr-mccray.jpg` | `doc-cupping-800.jpg` + `.webp` | 4:3 or 4:5, Dr. McCray performing cupping |
| 3 | `/first-visit/` (Step 2 + lower Step 4 X-ray room) | `room-xray-720.jpg` | `room-xray-clear-800.jpg` + `.webp` | 4:3 landscape, clearer X-ray room photo from Doc |
| 4 | `/conditions/neck-pain/` ("Where It Hurts": Neck pain & headaches) | `room-adjust-800.jpg` | `doc-neck-megan-800.jpg` + `.webp` | Photo of Dr. McCray adjusting Megan's neck/cervical spine (verify written photo consent before publishing!) |
| 5 | `/conditions/knee-pain/` ("Where It Hurts": Knee pain) | `doc-exam-640.jpg` | `doc-knee-exam-800.jpg` + `.webp` | Photo of Dr. McCray examining a knee (current `doc-exam-640.jpg` stays until Doc sends one) |
| 6 | `/conditions/sports-injuries/` ("Where It Hurts": Sports & running injuries) | `rehab-wall-800.jpg` | `cond-sports-running-800.jpg` + `.webp` | 4:3 landscape (Doc wants to change from the wall photo) |
| 7 | `/conditions/shoulder-pain/` ("Where It Hurts": Shoulder) | `doc-rehab-640.jpg` | `cond-shoulder-800.jpg` + `.webp` | 4:3 landscape |
| 8 | `/conditions/elbow-pain/` ("Where It Hurts": Elbow) | `doc-softtissue-800.jpg` | `cond-elbow-800.jpg` + `.webp` | 4:3 landscape |
| 9 | `/conditions/foot-ankle-pain/` ("Where It Hurts": Foot & ankle) | `room-rehab-720.jpg` | `cond-foot-ankle-800.jpg` + `.webp` | 4:3 landscape |

**Photos Doc Explicitly Asked to KEEP Untouched:**
- `/about-us/` Dr. McCray hero portrait (`doc-portrait-1000.jpg`): **KEEP**
- Dr. McCray + Debby front-desk photo (`doc-debby-desk-800.jpg`): **KEEP** (now also placed in `/first-visit/` Step 1!)
- Protec vertical spinal decompression chair photo & framing (`decomp-unit-720.jpg`): **KEEP**
- `/services/exercise-rehabilitation/` Dr. McCray rehab mat photo (`doc-mat-640.jpg`): **KEEP** (only removed the `"Dr. McCray in the rehab room."` frame label)
