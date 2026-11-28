# Building and Releasing

## Setup (One-time)

1. **Create a GitHub Personal Access Token:**
   - Go to: https://github.com/settings/tokens
   - Click "Generate new token" → "Generate new token (classic)"
   - Give it a name like "Shopping List Maker Release"
   - Select scopes:
     - ✅ `repo` (Full control of private repositories)
   - Click "Generate token"
   - Copy the token (you won't see it again)

2. **Add token to .env file:**
   - Copy `.env.example` to `.env` (already done)
   - Edit `.env` and paste your token:
     ```
     GH_TOKEN=ghp_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
     ```
   - **Never commit this file** - it's in .gitignore

3. **Install dependencies:**
   ```bash
   npm install
   ```

## Building a Release

### Step 1: Update Version
Edit `package.json` and increment the version:
```json
"version": "1.0.5"
```

### Step 2: Commit Changes
```bash
git add .
git commit -m "v1.0.5 - Feature description"
git tag -a v1.0.5 -m "v1.0.5 - Feature description"
git push origin main v1.0.5
```

### Step 3: Build and Publish
```bash
npm run dist
```

This will:
1. Load the `GH_TOKEN` from `.env`
2. Build the Windows installer
3. Auto-sign with signtool
4. Create a GitHub release
5. Upload the installer as an asset

The release will be automatically created on GitHub and users will be notified of the update via auto-updater.

## Troubleshooting

### "GH_TOKEN is not set"
- Ensure `.env` file exists in the project root
- Verify the token is in the `.env` file: `GH_TOKEN=ghp_...`
- The file should NOT be committed to git

### Build succeeds but doesn't publish
- Check that your GitHub token has `repo` scope
- Verify the token hasn't expired
- Check GitHub rate limits: https://github.com/settings/tokens

### Token security
- Never commit `.env` to git (it's in .gitignore)
- If a token is accidentally committed, regenerate it immediately
- Tokens can be managed at: https://github.com/settings/tokens

## Files Reference

- `.env` - Your GitHub token (NOT tracked by git)
- `.env.example` - Template showing what goes in .env
- `build.js` - Script that loads .env and runs electron-builder
- `package.json` - Version number and build script
