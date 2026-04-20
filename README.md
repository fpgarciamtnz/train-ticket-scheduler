# Train Ticket Scheduler

## Local Development (Windows ARM64)

This project requires **Node x64** on Windows for local development.
`libsql` native bindings used by the SQLite local driver are not published for `win32 arm64`.

### 1) Install nvm-windows

```powershell
winget install --id CoreyButler.NVMforWindows -e --accept-package-agreements --accept-source-agreements
```

If `nvm` is still not found, close and reopen your terminal (or sign out/in).

### 2) Install and use Node x64

```powershell
nvm install 24.15.0 64
nvm use 24.15.0 64
node -p "process.platform + ' ' + process.arch"
```

Expected output:

```text
win32 x64
```

### 3) Rebuild dependencies after switching architecture

```powershell
Remove-Item -Recurse -Force node_modules
corepack pnpm install
```

### 4) Run the app

```powershell
corepack pnpm run dev
```

Then open: `http://localhost:3000`

