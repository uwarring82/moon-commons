# First Signal

[Moon Commons](../README.md) · Proposed first playable release

**Can you get a signal over the ridge?** A rover is waiting beside a low rise. You have a folding antenna and a crew on the other side. You can try the equipment, change where you park and tell the people building the game what happened, all in one short visit.

## What visitors should be able to feel

Open the browser directly into a small lunar test area near Apollo 11. Label the local relay and practice course as simulated. Let the visitor act immediately. Offer a guided route and free exploration of the same patch.

| Action | What changes on screen | What to listen or feel for |
| --- | --- | --- |
| Fit the mast to the rover | The hinge lines up, the mast locks into its socket and the folded outline changes. | A short click and optional controller pulse confirm the fit. |
| Drive below the ridge | The wheels follow the slope. The ridge blocks the path to the practice relay. | The rover's response to steering and braking changes with the slope. A signal indicator and a caption explain the loss of contact. |
| Raise the mast or drive higher | A visible line to the relay clears the terrain. Send a test pulse and see the reply. | A tone inside the headset and a matching visual pulse confirm reception. |
| Park and return | The rover and antenna retain their last confirmed positions and configuration. | The log shows what the visitor achieved and any reply from Command Center. |

Build the course so both solutions can be discovered. Test the line between antenna tips against the same terrain the visitor sees. Explain that this exercise models a clear path between two radios. A clear path alone cannot establish that real equipment would connect.

Keep all essential feedback readable with sound and vibration off. Provide equivalent controls for touch, keyboard and gamepad. Show a short build identifier, **What's new** and **Known issues**. Keep earlier milestones available for comparison with separate practice saves. Visitors should be able to try a change that they suggested.

## Let visitors try every milestone

Give the exhibition one stable browser link and a matching QR code. Open the latest playable build there. Alongside it, keep a dated list of earlier trials with short descriptions of what changed, following the [Game Labs example](https://github.com/uwarring82/game-labs/tree/6834592d83d5a12498ca84cae8500457cbbf78d1#every-development-stage-stays-playable).

Start with the practice rover, one ridge and a working feedback channel. Invite visitors as soon as they can finish this small task and file a report. Let later builds add the workshop, flights and shared supply missions. Each release should name one change visitors can feel and one question the team wants them to test.

## Command Center is always within reach

Keep a labelled **Command Center** control in the workshop, driving view and pause menu. Also make it available on a simple page if the 3D view fails. Opening it parks the practice rover, releases driving inputs and remembers the current view. Closing it returns focus to the same control.

| Choose | Who receives it? | What happens? |
| --- | --- | --- |
| **Send a test signal** | The simulated relay | Terrain, equipment and mission timing affect the result. |
| **Report a problem** | The private game support team | Filing creates a trackable issue. This channel works even when the simulated radio is out. |
| **Suggest an improvement** | The same team | A design suggestion enters the review queue with a link back to the build. |

The distinction matters most when the radio itself breaks. A visitor should always be able to report a broken antenna from the valley.

## Send a written or spoken report

> **Visitor · Voice message**
>
> “Command Center, I can see the mast switch, but I can't reach it with my controller. I can still steer.”
>
> **Receipt · Automatic**
>
> “Report 42 received. You can continue driving. Find replies in your log.”
>
> **Command Center · Staff reply**
>
> “We reproduced this with the map open. Closing the map lets you reach the switch. Could you try again in the new build?”

1. **Write, record or combine both.** Keep a text field and a microphone button together. Offer a few selectable prompts such as **Control does nothing**, **I am stuck** and **Something looks wrong**. A controller user can file a useful report without a keyboard or microphone.
2. **Record intentionally.** Ask for microphone access after the visitor chooses **Record**. Show a clear recording light, elapsed time, **Stop** and **Cancel**. Try a 30-second limit. Let visitors listen back, discard, re-record or add a note. Keep the draft on the device until they choose **Send**. No ambient listening or automatic transcription.
3. **Review what goes with it.** Show the recipient and a short, editable context card with the build, practice area, selected part, attempted action and input method. A visitor can remove the card. Leave out personal details, return credentials, exact travel history and other visitors' messages. Omit screenshots by default.
4. **Send and resume.** Show **Received** and a report number only after the support service saves the issue. If the connection drops, show **Unsent** or **Delivery unconfirmed** and offer retry. Reuse the same submission identifier so a lost acknowledgement cannot create a duplicate. Return to driving without losing the build.
5. **Follow up privately.** In **My reports**, show the receipt, replies and status. Let the visitor respond by text or voice, try the named build and choose **Fixed for me** or **Still happening**. Include a written version of every staff voice reply. A receipt number alone never grants access to the conversation.

## From the radio desk to development

The first visitor release needs a staffed private inbox. A reviewer can listen or read, ask for more detail, reproduce the issue and link duplicates. Show visitors **Received**, **Under review**, **Ready to retry** or **Closed**, with the reason for closure. A versioned link should take the visitor to the relevant practice task.

Keep the original report private. If a public issue would help, the reviewer prepares a short example with invented data and shows the exact wording to the visitor for approval. Follow the [contribution process](contributions.md) for publication. Keep the recording and private conversation out of GitHub. Visitors can receive help without a GitHub account or public sharing.

Before the first public test, name the inbox owner and set the retention and deletion rules. Display who can hear the clip, when it expires and how to ask for removal **before recording**. A kiosk should suggest a headset, warn about nearby voices and leave playback off until requested. On exit or timeout, release the microphone, clear local drafts and remove access to the previous visitor's reports. Preserve confirmed reports privately for the returning visitor under the [return pass proposal](visits.md).

## First release checks

| Try this | Pass condition |
| --- | --- |
| Walk up to a kiosk for the first time | Within a minute the visitor can fit a part or move the rover and tell what changed. No registration or microphone prompt interrupts the first action. |
| Lose the simulated link and file a report | The staff inbox receives the message. The visitor returns to the same rover and can still recover the signal. |
| Deny the microphone, leave the permission prompt unanswered or disconnect the headset | Writing stays available and any typed draft survives. A late permission grant cannot start recording after cancellation. |
| Record, cancel, then switch kiosk users | No discarded clip reaches the service. The next visitor cannot read, hear or send the previous visitor's draft. |
| Lose the network after sending, then retry | One issue appears in the inbox. The visitor sees a confirmed receipt or an honest pending state. |
| Return after a fix | The visitor can read a staff reply, open the changed build, retry the same task and report the result. |

For browser testing, use HTTPS and check [microphone permissions](https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia) and [recording format support](https://developer.mozilla.org/en-US/docs/Web/API/MediaRecorder/isTypeSupported_static) on each target device. [Finish the recording](https://developer.mozilla.org/en-US/docs/Web/API/MediaRecorder/stop) and [release the microphone tracks](https://developer.mozilla.org/en-US/docs/Web/API/MediaStreamTrack/stop) when done. Test capture and playback on the actual kiosk and phones before inviting the public.
