# DevAssist AI - Backend Setup Guide

## Prerequisites

1. **Node.js** >= 22.10.7
2. **PostgreSQL** with **pgvector** extension
3. **Ollama** installed and running

## Step 1: Install PostgreSQL + pgvector

### On macOS (using Homebrew):

```sh
brew install postgresql
brew install pgvector
```

### On Ubuntu/Debian:

```sh
sudo apt-get install postgresql postgresql-contrib
# Install pgvector from source or use apt repository
```

### On Windows:

Download PostgreSQL from [postgresql.org](https://www.postgresql.org/download/windows/)
Install pgvector extension separately.

### Create Database and Enable Extension:

```sh
# Connect to PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE devassist;

# Connect to the database
\c devassist

# Enable pgvector extension
CREATE EXTENSION IF NOT EXISTS vector;
```

## Step 2: Install Ollama

### On Windows:

1. **Download Ollama:**
   - Visit [https://ollama.ai/download](https://ollama.ai/download)
   - Download the Windows installer (OllamaSetup.exe)
   - Run the installer and follow the setup wizard
   - Ollama will be installed and added to your PATH automatically

2. **Verify Installation:**

   ```sh
   ollama --version
   ```

   If you get "command not found", restart your terminal or add Ollama to PATH manually:
   - Ollama is typically installed at: `C:\Users\<YourUsername>\AppData\Local\Programs\Ollama`
   - Add `C:\Users\<YourUsername>\AppData\Local\Programs\Ollama` to your system PATH

3. **Cross-User Access (Ollama installed in different user account):**

   If Ollama is installed in a different Windows user account (e.g., `Coditas-Admin`) but you're using another account (e.g., `nayan.sayaji_coditas`), you have options:

   **For Windows CMD (Command Prompt):**

   **Option A: Use full path directly (Quickest):**

   ```cmd
   C:\Users\Coditas-Admin\AppData\Local\Programs\Ollama\ollama.exe pull llama3
   C:\Users\Coditas-Admin\AppData\Local\Programs\Ollama\ollama.exe pull nomic-embed-text
   ```

   **Option B: Add to PATH for current session:**

   ```cmd
   set PATH=%PATH%;C:\Users\Coditas-Admin\AppData\Local\Programs\Ollama
   ollama pull llama3
   ```

   **Option C: Add to System PATH permanently:**
   - Press `Win + R`, type `sysdm.cpl`, press Enter
   - Go to "Advanced" tab → Click "Environment Variables"
   - Under "System variables", find "Path" and click "Edit"
   - Click "New" and add: `C:\Users\Coditas-Admin\AppData\Local\Programs\Ollama`
   - Click OK on all dialogs
   - **Restart your CMD/PowerShell** for changes to take effect

   **For Git Bash:**

   **Option D: Use full path:**

   ```sh
   /c/Users/Coditas-Admin/AppData/Local/Programs/Ollama/ollama.exe pull llama3
   ```

   **Option E: Create an alias in your ~/.bashrc:**

   ```sh
   # Add this line to ~/.bashrc
   alias ollama='/c/Users/Coditas-Admin/AppData/Local/Programs/Ollama/ollama.exe'

   # Then reload your bash config
   source ~/.bashrc

   # Now you can use ollama normally
   ollama pull llama3
   ```

   **Option F: Install Ollama in your current user account (Best for isolation):**
   - Install Ollama while logged in as your current user (`nayan.sayaji_coditas`)
   - It will be available at: `C:\Users\nayan.sayaji_coditas\AppData\Local\Programs\Ollama`
   - This ensures proper isolation and easier access

4. **Start Ollama Service:**
   - On Windows, Ollama runs as a service automatically after installation
   - You can verify it's running by checking: `http://localhost:11434` in your browser
   - If not running, start it manually:
     ```sh
     ollama serve
     ```

### On macOS:

1. **Install using Homebrew:**

   ```sh
   brew install ollama
   ```

2. **Or download from:**
   - Visit [https://ollama.ai/download](https://ollama.ai/download)
   - Download the macOS installer
   - Drag Ollama to Applications folder

3. **Start Ollama:**
   ```sh
   ollama serve
   ```

### On Linux (Ubuntu/Debian):

1. **Install using curl:**

   ```sh
   curl -fsSL https://ollama.ai/install.sh | sh
   ```

2. **Or download manually:**
   - Visit [https://ollama.ai/download](https://ollama.ai/download)
   - Download the Linux binary
   - Make it executable: `chmod +x ollama`
   - Move to PATH: `sudo mv ollama /usr/local/bin/`

3. **Start Ollama:**
   ```sh
   ollama serve
   ```

### Pull Required Models:

After Ollama is installed and running, pull the required models:

```sh
# Pull the LLM model (for generating answers)
ollama pull llama3

# Pull the embedding model (for generating embeddings)
ollama pull nomic-embed-text
```

**Note:** These models are large (several GB each). The download may take some time depending on your internet connection.

### Verify Models are Installed:

```sh
ollama list
```

You should see both `llama3` and `nomic-embed-text` in the list.

### Test Ollama API:

```sh
# Test if Ollama is running
curl http://localhost:11434/api/tags

# Test embedding generation
curl http://localhost:11434/api/embeddings -d '{
  "model": "nomic-embed-text",
  "prompt": "test"
}'
```

The server runs on `http://localhost:11434` by default.

## Step 3: Backend Setup

### Install Dependencies:

```sh
cd backend
npm install
```

### Configure Environment:

Copy `.env.example` to `.env`:

```sh
cp .env.example .env
```

Edit `.env` with your database credentials:

```env
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=your_password
DB_NAME=devassist
OLLAMA_URL=http://localhost:11434
```

### Run Database Migrations:

The application will automatically create tables on first run in development mode.

**Note:** For production, you should use TypeORM migrations. To run migrations manually:

```sh
# Using TypeORM CLI (if configured)
npm run typeorm migration:run

# Or manually execute the migration file
# The migration file is at: src/migrations/1699000000000-InitialSchema.ts
```

### Start Development Server:

```sh
npm run start:dev
```

The API will be available at `http://localhost:5000/api`

Swagger documentation: `http://localhost:5000/api`

## Step 4: Test the Setup

1. Check if Ollama is running:

   ```sh
   curl http://localhost:11434/api/tags
   ```

2. Test the backend:
   ```sh
   curl http://localhost:5000/api
   ```

## Troubleshooting

### pgvector not found:

- Ensure pgvector extension is installed
- Check PostgreSQL version compatibility
- Verify extension is enabled: `\dx` in psql

### Ollama connection errors:

- **"command not found" error:**
  - Windows: Restart terminal after installation, or manually add Ollama to PATH
  - Verify installation: `ollama --version`
  - Check installation path: Windows usually installs to `C:\Users\<Username>\AppData\Local\Programs\Ollama`
- **Cross-user access issues (Ollama in different user account):**
  - If Ollama is installed in `Coditas-Admin` but you're using `nayan.sayaji_coditas`:

    ```sh
    # Use full path directly
    /c/Users/Coditas-Admin/AppData/Local/Programs/Ollama/ollama.exe --version

    # Or create alias in ~/.bashrc
    echo 'alias ollama="/c/Users/Coditas-Admin/AppData/Local/Programs/Ollama/ollama.exe"' >> ~/.bashrc
    source ~/.bashrc
    ```

  - **Important:** The Ollama service might need to be running under the `Coditas-Admin` account
  - Check if service is accessible: `curl http://localhost:11434/api/tags`
  - If service is not accessible, you may need to:
    - Start it from the `Coditas-Admin` account, OR
    - Install Ollama in your current account for proper isolation

- **Ollama not running:**
  - Windows: Check if Ollama service is running in Task Manager, or run `ollama serve` manually
  - Linux/macOS: Run `ollama serve` in a terminal
  - Verify it's accessible: `curl http://localhost:11434/api/tags`
- **Models not found:**
  - Verify models are pulled: `ollama list`
  - If missing, pull them: `ollama pull llama3` and `ollama pull nomic-embed-text`
- **Connection refused:**
  - Check OLLAMA_URL in `.env` matches your Ollama instance (default: `http://localhost:11434`)
  - Ensure no firewall is blocking port 11434
  - Try accessing `http://localhost:11434` in your browser

### Database connection errors:

- Verify PostgreSQL is running
- Check database credentials in `.env`
- Ensure database exists: `psql -U postgres -l`
