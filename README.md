# SignBridge Voice · 1.1.0

 
The Conversation view displays a scrolling audio level meter from the latest nine seconds of system output. The meter and live transcription use the same local audio stream. Hold keeps the words still while the meter continues. Stop captions clears the live display.
Turn a signed ASL clip into an editable English draft in the Chrome tab where you’re writing.

For people who prefer signing in ASL, writing an email, post or search query in English can mean translating their thoughts before they even start typing. SignBridge lets them sign first, check the translation and choose where to insert it. The user decides when to send, post or search.

## Linux Mint quick start · 1.0

Extract into a permanent folder. With Node.js 22 or newer installed, run these once from that folder.

```bash
sudo apt install python3-venv curl unzip ffmpeg pulseaudio-utils
bash install.sh
```

This installs the Kokoro and Vosk models locally and adds SignBridge to the application menu. Older models in other directories are not automatically reused. Keep this folder in place. Stop older servers and mic.sh first. Disable older extensions and load the new extension folder once in Chrome developer mode. Refresh the page.

Open SignBridge from the Mint menu. The launcher attempts to create a temporary meeting microphone automatically. It asks for a hidden Sign-Speak key each time. Press Enter for practice. Keep the terminal open. Use Alt+Shift+S, enter the pairing code in Write, then choose Conversation. Select the microphone in the call and choose Meeting mic under Voice settings. The output shown above Speak is the current destination. Stop with Ctrl+C after your call. If the menu shortcut is unavailable use bash launch.sh instead. The manual start.sh and mic.sh commands below are alternatives.

Session history is optional and off initially. With permission, enable it to keep the last 100 completed local captions, manually held Meet captions and successfully played replies in the current panel. Speaker playback can appear twice through system audio. Unchecking pauses collection. Clear removes the panel history, while Stop captions clears the live view. Closing the extension panel discards both. Exported text files remain on disk until you delete them. Only export with consent.

## What we tested

| Site | Task |
| --- | --- |
| Gmail | Insert an edited draft into a message and confirm recipient addresses separately |
| X | Insert text into the post composer |
| Google Search | Add text to an existing query |

Choose **Expand draft** for longer translations. Choose **Restore video** to return to the clip.

[Try the interactive walkthrough](https://signbridge-studio-ng.placidbluebell1024.chatgpt.site) · The same walkthrough is included as walkthrough.html. It uses sample text without a camera or API. The Chrome extension below is the working prototype.

## Try the extension for free

Use desktop Chrome, Node.js 22 or later, and Bash. These steps are for Linux Mint. Run commands in the extracted project folder. Stop older SignBridge servers with Ctrl+C first.

1. Run `bash start.sh --demo`. Keep the terminal open.
2. Open `chrome://extensions`. Disable previous versions, enable Developer mode, select Load unpacked and choose the extension folder.
3. Open http://127.0.0.1:8796/ in a fresh tab. Click Message. Use the extension toolbar button or Alt+Shift+S.
4. Enter the terminal pairing code in the panel. Check that the badge says Practice. Record a clip or upload an MP4 or WebM under 20 MB. Tick the permission box and choose Translate clip. Practice mode keeps the clip on the computer and returns a fixed example.
5. Change a word. Click the destination field and choose Insert. Verify the page contains your edited draft. You can also type directly in the panel without a camera.
6. Optional Gmail test: open an unsent message. Try Subject, then the body. If prompted, click the same editor within 12 seconds. Escape cancels. For To, Cc or Bcc, focus an empty recipient field, enter alex@example.com and review the address before inserting it. Check Gmail's selected address and discard the email.

## Translate real ASL

Stop practice mode. Run `bash start.sh` and enter your own Sign-Speak server key at the hidden terminal prompt. Paste only the new pairing code into the panel. The Live server badge indicates local server mode. Sign-Speak access and credits are required for real recognition.

- Recorded mode sends an authorized video through localhost. The server uploads the file, waits for validation, requests IRIS 5 Glance translation, then polls until the draft is ready.
- Live beta uses a one-call secret from the backend. The panel connects directly to Sign-Speak over WebRTC. Tick permission, choose Live and wait for “Sign now”. Interim text may change. Finish requests the final transcript. Sessions request finalization after 60 seconds. Use recorded mode if the continuous recognition preview is unavailable.
- Use the arrows to move the panel. Closing it or reloading discards the draft. Stop the server with Ctrl+C.

## Privacy and limits

The backend listens on 127.0.0.1:8796. Keep both the pairing code and API key private. Camera recordings omit the microphone. Uploaded videos can include audio. The backend does not save clips to disk or delete provider-side files. Use consented clips only and avoid sensitive content. The target site can read inserted text immediately. SignBridge does not send emails.

Designed for ASL into English. Review names, numbers and intended meaning. Recognition can repeat words. Top-level standard fields and basic editable elements are supported. Embedded editors, localized Gmail controls, restricted pages and some camera policies may require Copy or Upload instead.

## Technical review

- extension/worker.js injects the panel on user action.
- extension/panel.js tracks the active field, checks for changes and inserts reviewed text.
- extension/studio.js manages video, editable drafts, address confirmation and WebRTC.
- server.mjs handles pairing, file translation and short-lived live credentials. No external npm dependencies.

Stop the server and run `node test.mjs`. Tests exercise the local practice server with simulated browser controls and WebRTC responses. They do not establish translation accuracy, Chrome permission behavior or compatibility with every website.

## Speak a reviewed answer on Linux Mint

Install FFmpeg with Flite and PulseAudio utilities if missing using `sudo apt install ffmpeg pulseaudio-utils`. Check `ffmpeg -filters 2>/dev/null | grep flite`. PipeWire users need PulseAudio compatibility. Stop older servers and disable older extensions. Load this extension and reload your tab.

1. Start with `bash start.sh --demo` and pair as above. Type an answer or choose a quick phrase with an empty draft. Practice translations are fixed examples. For actual ASL restart with `bash start.sh`, pair again, sign, translate and check the result.
2. Open Voice beneath the draft. Use headphones, select Speakers and click Speak. Listen for names and numbers. Choose a different voice or speed as needed. Stop or Escape inside the panel interrupts playback. Each click reads a snapshot of the whole reviewed draft, up to 600 characters. Edits during playback only affect the next click.
3. For a private test call, run `bash mic.sh` in another terminal before joining. Keep headphones selected as system output. Choose SignBridge_Mic as the meeting microphone, unmute, then choose Meeting mic in SignBridge. Select Speak. Check with a second device. Turn off meeting noise suppression if speech is clipped. Meeting mode replaces the physical mic and does not intentionally play through your headphones. Other apps listening to this virtual device can hear it.
4. After the call, switch the meeting back to your normal microphone and press Enter in the mic terminal to remove the temporary audio devices. If the script fails, use Speakers for local practice only.

Voice synthesis runs locally via FFmpeg Flite. The paired server briefly writes draft text into a private /dev/shm folder and removes it after synthesis. Sign translation in live server mode still uses Sign-Speak. No automatic speech or incoming captions. A meeting can retain or record transmitted audio. Verify routing before interviews.

With the server stopped run `node test-voice.mjs` for real synthesis tests with simulated playback devices.

## Amy neural speech on Linux Mint
Before first use, run `sudo apt install python3-venv curl ffmpeg pulseaudio-utils`, then `bash setup-voice.sh` in this folder. The script installs Piper in a private Python environment and downloads the Amy medium English model and config from https://huggingface.co/rhasspy/piper-voices/tree/main/en/en_US/amy/medium. Check the model card for usage terms. Keep .voice in this folder. Run bash start.sh as usual. Select Amy from the voice list. For a faster fallback select SLT, AWB or Kal. Each Amy playback loads the model, so expect a short pause. Both text and intermediate audio use a temporary private /dev/shm folder. No speech API key is needed.

## Kokoro · default voices in 0.6.0

On Linux Mint, install dependencies with `sudo apt install python3-venv curl ffmpeg pulseaudio-utils` and run `bash setup-kokoro.sh` in the extracted folder. Allow space for Python packages plus a 311 MiB model. This uses Kokoro ONNX 1.0.0 with the Kokoro v1.0 model and voice files from onnx-community/Kokoro-82M-v1.0-ONNX. Downloads are checked against the tested file hashes. Keep .kokoro in this folder. No need to install Amy unless you want it.

Restart with `bash start.sh --demo`, pair, type a short sentence, and select Speak. Michael is the default. Speed 1 uses the preview pacing for each voice. Choose 0.85 or 1.15 to adjust. Kokoro stays loaded for five minutes after a reply. Allow time for the first reply. Use short answers and check names and numbers. Run `bash start.sh` for actual signing. For calls follow the mic.sh instructions above.

## Conversation view (experimental)
Use the extension from the Google Meet tab, enable Meet captions (CC) with the English interface and choose Conversation → Show captions here. The panel looks for a visible caption region in Meet. All visible speakers can appear, including your own words. Hold freezes the displayed text while Resume jumps to current captions. Aa changes text size. Stop captions clears this view. Unless session history is enabled, SignBridge keeps only the current display and latest update in panel memory. It does not capture incoming audio, save captions, send them to a server or generate interview answers. Follow the meeting's consent rules. Meet interface changes, language settings or missing caption labels may prevent mirroring. Use Meet's own caption tray if the panel stays blank.

Choose Sign a reply for video controls, review your English draft and select Meeting mic in Voice settings before pressing Speak. Use the matching 1.0.0 backend. Reload Meet before joining.

## Independent English captions · Linux Mint 0.7
Extract this release into its own folder. To reuse Kokoro in the new folder, copy the previous hidden .kokoro directory into it or run bash setup-kokoro.sh. Install python3-venv, curl, unzip and pulseaudio-utils. Run bash setup-captions.sh once. It downloads the Vosk small US English 0.15 model from https://alphacephei.com/vosk/models (Apache 2.0). Stop older servers. Run bash start.sh --demo for real offline captions with simulated ASL or bash start.sh for live ASL. Load the updated extension and pair.

From Conversation choose SignBridge · System audio and Start captions. Use the same output for the call and system default. For a desktop app keep the extension visible in a Chrome window alongside it. Use headphones. Restart captions after changing output. All sound on that output is included, even other tabs and notifications. Obtain consent before starting. The default microphone is not used. Use Meeting mic for generated replies to avoid transcribing speaker playback. Hold freezes the display, not listening. Stop captions clears the display and ends capture. This feature does not store recordings or transcripts on disk or upload incoming audio. It is separate from outgoing ASL processing. Accuracy varies by accent, audio quality and overlapping speech. No speaker identification. Google Meet CC remains an optional second source.
