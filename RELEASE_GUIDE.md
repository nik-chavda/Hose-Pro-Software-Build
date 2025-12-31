# Hose Pro - Release Update Guide

This guide explains how to release a new version of Hose Pro so your users receive automatic updates.

---

## 📋 Prerequisites

- You have made improvements/changes to the software
- Changes are tested and working in development mode
- You have access to the GitHub repository: https://github.com/nik-chavda/hose-pro

---

## 🚀 Step-by-Step Release Process

### Step 1: Update Version Number

Open `package.json` and bump the version number:

```json
"version": "1.0.1"  // Increment from previous version (e.g., 1.0.0 → 1.0.1)
```

**Version Numbering Convention:**
- **Major** (1.x.x): Breaking changes or major new features
- **Minor** (x.1.x): New features, backward compatible
- **Patch** (x.x.1): Bug fixes, small improvements

---

### Step 2: Build the React Application

Open PowerShell in the project directory and run:

```powershell
npm run build
```

**What this does:** Creates optimized production files in the `build/` folder.

**Wait for:** "Compiled successfully!" message

---

### Step 3: Package the Windows Installer

Run the electron-builder command:

```powershell
npm run dist:win
```

**What this does:** 
- Packages your app into a Windows installer
- Creates update metadata files

**Wait for:** Process to complete (may take 3-5 minutes)

**Output files in `dist/` folder:**
- `Hose Pro Setup 1.0.1.exe` (the installer)
- `latest.yml` (update metadata - IMPORTANT!)

---

### Step 4: Create GitHub Release

1. **Go to GitHub Releases:**
   - Visit: https://github.com/nik-chavda/hose-pro/releases
   - Click the **"Create a new release"** button

2. **Fill in Release Details:**
   - **Tag version:** `v1.0.1` (must match package.json version with 'v' prefix)
   - **Release title:** `Version 1.0.1` or descriptive title
   - **Description:** List what's new/fixed in this version

   Example:
   ```
   ## What's New
   - Fixed sleeve configuration save issue
   - Improved notification cleanup
   - Enhanced database performance
   
   ## Bug Fixes
   - Resolved cache clear data loss
   ```

3. **Upload Files:**
   - Drag and drop these files from `dist/` folder:
     - ✅ `Hose Pro Setup 1.0.1.exe`
     - ✅ `latest.yml`
   
   **IMPORTANT:** Both files are required for auto-update to work!

4. **Publish Release:**
   - Check "Set as the latest release"
   - Click **"Publish release"**

---

### Step 5: Verify Release

1. Check the release is visible at: https://github.com/nik-chavda/hose-pro/releases

2. Verify both files are attached:
   - The `.exe` installer
   - The `latest.yml` file

---

## 🎯 What Happens Next?

### For Existing Users:

1. **Within 3 seconds** of opening the app, it checks for updates
2. **Update found:** User sees a purple banner:
   ```
   📥 New version found
   Downloading update v1.0.1 in background...
   ```

3. **Download complete:** Banner turns pink:
   ```
   ✓ Update ready!
   Version 1.0.1 is ready to install
   [Restart & Update]
   ```

4. **User clicks button:** App restarts with the new version

### For New Users:

- They install the latest version directly from GitHub Releases
- Download `Hose Pro Setup 1.0.1.exe` and run it

---

## 🔍 Troubleshooting

### Users Not Seeing Updates?

1. **Check internet connection:** Auto-update requires internet
2. **Verify GitHub release:** Make sure it's marked as "latest"
3. **Check version number:** Release tag must match package.json
4. **Verify files:** Both `.exe` and `latest.yml` must be uploaded

### Build Fails?

1. **Clean the dist folder:**
   ```powershell
   Remove-Item -Recurse -Force dist
   ```

2. **Try building again:**
   ```powershell
   npm run build
   npm run dist:win
   ```

3. **Check for errors** in the terminal output

### Need to Stop Running Processes?

If build fails with file lock errors:

1. Close any running instances of the app
2. Stop the React dev server (Ctrl+C in terminal)
3. Stop Electron process if running
4. Try building again

---

## 📝 Best Practices

### Before Each Release:

- ✅ Test all changes thoroughly
- ✅ Update version number appropriately
- ✅ Write clear release notes
- ✅ Keep `latest.yml` with every release

### Version Management:

- Keep a changelog of what changed in each version
- Use semantic versioning (major.minor.patch)
- Don't skip version numbers

### GitHub Releases:

- Always mark latest stable version as "latest release"
- Use pre-release checkbox for beta versions
- Keep old releases available for rollback if needed

---

## 📞 Quick Reference Commands

```powershell
# 1. Build React app
npm run build

# 2. Create Windows installer
npm run dist:win

# 3. Check current version
Get-Content package.json | Select-String '"version"'
```

---

## 🔐 Security Note

The `latest.yml` file is automatically verified by electron-updater to ensure secure updates. Never manually edit this file.

---

**Last Updated:** December 23, 2025  
**Repository:** https://github.com/nik-chavda/hose-pro
