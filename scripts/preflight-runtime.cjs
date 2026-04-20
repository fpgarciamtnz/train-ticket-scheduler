#!/usr/bin/env node

const isWindows = process.platform === 'win32'
const isArm64 = process.arch === 'arm64'

if (isWindows && isArm64) {
  console.error(
    [
      '',
      '[preflight] Unsupported local runtime detected: win32 arm64.',
      'This project depends on libsql native bindings that are not published for Windows ARM64.',
      '',
      'Use Node x64 for local development (nvm-windows):',
      '1) nvm install 24.15.0 64',
      '2) nvm use 24.15.0 64',
      '3) node -p "process.platform + \' \' + process.arch"   # should be: win32 x64',
      '',
      'After switching to x64 Node:',
      '- Delete node_modules',
      '- Run: corepack pnpm install',
      '',
      'See README.md for full setup details.',
      '',
    ].join('\n'),
  )
  process.exit(1)
}

