# Zone New Verify V1.0.0

A modern, fast, and secure web-based IPTV Account Authentication Verifier deployed on Cloudflare Pages. This tool allows users to verify Xtream Codes credentials in real-time.

## Features

- **Real-time Verification**: Instant credential checking via Xtream Codes API
- **Account Status**: Display authentication status, expiration date, and connection limits
- **Serverless Backend**: Cloudflare Pages Functions for zero-cost deployment
- **Modern UI**: Dark green theme with high contrast for excellent readability
- **CORS Handling**: Built-in proxy to bypass browser security restrictions
- **Responsive Design**: Works seamlessly on desktop and mobile devices

## Tech Stack

- **Frontend**: Vanilla HTML5 + Tailwind CSS
- **Backend**: Cloudflare Pages Functions (V8 Serverless Runtime)
- **Hosting**: Cloudflare Pages Free Tier
- **Protocol**: Xtream Codes Player API

## Project Structure

```
zone-new-verify/
├── functions/
│   └── verify.js      # Serverless proxy endpoint
├── index.html         # Main dashboard and UI
└── README.md          # This file
```

## Deployment Instructions

### Option 1: Cloudflare Pages (Recommended)

1. **Push to GitHub**:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/yourusername/zone-new-verify.git
   git push -u origin main
   ```

2. **Connect to Cloudflare Pages**:
   - Go to Cloudflare Dashboard → Pages
   - Click "Create a project"
   - Select "Connect to Git"
   - Choose your repository

3. **Configure Build Settings**:
   - Build command: (leave empty)
   - Build output directory: (leave empty)
   - Root directory: (leave empty)

4. **Deploy**: Click "Save and Deploy"

### Option 2: Local Development

1. **Install dependencies**:
   - Node.js (for local testing)
   - wrangler CLI: `npm install -g wrangler`

2. **Run locally**:
   ```bash
   npx wrangler pages dev
   ```

## Usage

1. Enter your IPTV server URL (e.g., `http://your-iptv-server.com:8080`)
2. Input your username and password
3. Click "Verify Account" or press `Ctrl+Enter`
4. View account status, expiration date, and connection limits

## API Endpoint

### POST /api/verify

Verifies IPTV credentials against Xtream Codes API.

**Request Body**:
```json
{
  "host": "http://your-iptv-server.com:8080",
  "username": "your_username",
  "password": "your_password"
}
```

**Response** (Success):
```json
{
  "success": true,
  "data": {
    "auth": 1,
    "status": "Active",
    "exp_date": 1234567890,
    "max_connections": 1,
    "active_cons": 0,
    "created_at": 1234567890,
    "is_trial": false
  }
}
```

**Response** (Error):
```json
{
  "success": false,
  "error": "Authentication failed - invalid credentials"
}
```

## Security Features

- **No Credential Storage**: All credentials are processed in memory only
- **CORS Protection**: Proper CORS headers for secure cross-origin requests
- **Input Validation**: Server-side validation to prevent injection attacks
- **Timeout Protection**: 10-second timeout to prevent hanging requests
- **User-Agent Spoofing**: Standard browser user agent to prevent bot detection

## Keyboard Shortcuts

- `Ctrl+Enter`: Verify credentials
- `Esc`: Clear form

## Color Scheme

The application uses a modern dark green theme with high contrast:

- **Primary**: Green (#22c55e)
- **Background**: Dark green (#0a0f0d)
- **Card**: Forest green (#0f1a14)
- **Border**: Emerald green (#1a2f20)
- **Text**: Light green (#f0fdf4)

## Troubleshooting

### "Request timeout" Error
- The IPTV server may be offline or blocking requests
- Try again or check if the server URL is correct

### "Authentication failed" Error
- Invalid username or password
- Account may be expired or suspended

### "Network error" Error
- Check your internet connection
- Verify the IPTV server URL is accessible

## Version History

- **V1.0.0** (2026-07-18): Initial release with Cloudflare Pages deployment

## License

MIT License - Free to use and modify

## Support

For issues or questions, please open an issue on GitHub.
