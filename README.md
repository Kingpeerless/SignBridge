# SignBridge

Turn a signed ASL clip into an editable English draft in the Chrome tab where you’re writing.

For people who prefer signing in ASL, writing an email, post or search query in English can mean translating their thoughts before they even start typing. SignBridge lets them sign first, check the translation and choose where to insert it. The user decides when to send, post or search.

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
