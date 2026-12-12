# PostPeer Instagram DM Android App

Android-first Instagram DM inbox built around the uploaded `@postpeer/node` 0.8.5 SDK.

## What the uploaded SDK actually supports
The supplied OpenAPI contract contains:
- Instagram OAuth connection URL generation (`GET /v1/connect/{platform}`)
- Connected integration listing and disconnect
- Instagram DM conversation listing (`GET /v1/messages/`)
- Conversation message history (`GET /v1/messages/{conversationId}`)
- Sending Instagram DM replies (`POST /v1/messages/`)

The conversation endpoints document the permission `instagram_business_manage_messages` and require a connected Instagram Business account. The SDK does not bypass Instagram login, OTP, OAuth, or Meta permission approval.

## Architecture
- `server/`: Node 20 API proxy. Keeps the PostPeer API key on the server; never embed it in the APK.
- `app/`: React + Vite mobile UI.
- Capacitor Android wrapper.
- GitHub Actions builds a debug APK and uploads it as an artifact.

## Setup from Android only
1. Create a new GitHub repository.
2. Upload all files from this project (or upload this ZIP and extract it in the repository).
3. In GitHub: **Settings → Secrets and variables → Actions → New repository secret**:
   - `POSTPEER_API_KEY`: your PostPeer API key.
   - `APP_BASE_URL`: public HTTPS URL of your deployed backend (for example your own Render service URL).
4. Deploy `server/` to a Node 20 hosting service. Set `POSTPEER_API_KEY` in that host's environment. Start command: `npm start`. The server listens on `PORT`.
5. Set the GitHub Actions repository variable `VITE_API_BASE_URL` to the deployed backend URL (Settings → Secrets and variables → Actions → Variables).
6. Push/commit the files. Open **Actions → Build Android APK → Run workflow**.
7. Download `instagram-dm-debug-apk` from the successful workflow run's Artifacts section and install it on Android. Allow installation from that source when Android prompts.

## Local backend
```bash
cd server
npm install
POSTPEER_API_KEY=your_key npm start
```

## Security notes
- The PostPeer key is only read by the backend.
- Add your own HTTPS deployment and restrict CORS before public production use.
- Do not commit API keys, OAuth tokens, or user data.
- This starter does not store Instagram credentials.
