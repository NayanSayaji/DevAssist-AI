# Quick Start Guide - Windows (Cross-User Setup)

## If Ollama is installed in a different user account

If Ollama is installed in `Coditas-Admin` but you're using `nayan.sayaji_coditas`:

## For Windows CMD (Command Prompt)

### Option 1: Use Full Path Directly (Quickest)

```cmd
C:\Users\Coditas-Admin\AppData\Local\Programs\Ollama\ollama.exe pull llama3
C:\Users\Coditas-Admin\AppData\Local\Programs\Ollama\ollama.exe pull nomic-embed-text
```

### Option 2: Add to PATH for Current Session

```cmd
set PATH=%PATH%;C:\Users\Coditas-Admin\AppData\Local\Programs\Ollama
ollama pull llama3
ollama pull nomic-embed-text
```

### Option 3: Add to System PATH Permanently

1. Press `Win + R`, type `sysdm.cpl`, press Enter
2. Go to "Advanced" tab → Click "Environment Variables"
3. Under "System variables", find "Path" and click "Edit"
4. Click "New" and add: `C:\Users\Coditas-Admin\AppData\Local\Programs\Ollama`
5. Click OK on all dialogs
6. **Restart your CMD/PowerShell** for changes to take effect
7. Now you can use: `ollama pull llama3`

### Option 4: Create a Batch File (Easiest for repeated use)

Create a file `ollama.bat` in a folder that's in your PATH (like `C:\Windows\System32` or your project folder):

```batch
@echo off
C:\Users\Coditas-Admin\AppData\Local\Programs\Ollama\ollama.exe %*
```

Then you can use `ollama` command normally.

## For Git Bash

### Step 1: Add alias to your ~/.bashrc

```bash
# Open ~/.bashrc
nano ~/.bashrc
# or
code ~/.bashrc
```

Add this line:

```bash
alias ollama='/c/Users/Coditas-Admin/AppData/Local/Programs/Ollama/ollama.exe'
```

### Step 2: Reload your bash config

```bash
source ~/.bashrc
```

### Step 3: Verify it works

```bash
ollama --version
```

## Verify Ollama Service is Running

The Ollama service needs to be running. Check if it's accessible:

```cmd
curl http://localhost:11434/api/tags
```

Or in Git Bash:

```bash
curl http://localhost:11434/api/tags
```

If you get a connection error, the Ollama service might need to be started from the `Coditas-Admin` account, or you may need to install Ollama in your current account.

## Quick Commands Reference

```cmd
# Check Ollama version (using full path)
C:\Users\Coditas-Admin\AppData\Local\Programs\Ollama\ollama.exe --version

# List installed models
C:\Users\Coditas-Admin\AppData\Local\Programs\Ollama\ollama.exe list

# Pull models
C:\Users\Coditas-Admin\AppData\Local\Programs\Ollama\ollama.exe pull llama3
C:\Users\Coditas-Admin\AppData\Local\Programs\Ollama\ollama.exe pull nomic-embed-text

# Test Ollama API
curl http://localhost:11434/api/tags

# Test embedding generation
curl http://localhost:11434/api/embeddings -d "{\"model\": \"nomic-embed-text\", \"prompt\": \"test\"}"
```

## Alternative: Install Ollama in Your Current Account

For better isolation and easier access, consider installing Ollama in your current user account:

1. Download from: https://ollama.ai/download
2. Install while logged in as `nayan.sayaji_coditas`
3. Ollama will be available at: `C:\Users\nayan.sayaji_coditas\AppData\Local\Programs\Ollama`
4. It will automatically be added to your PATH
