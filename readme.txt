# Steps to Run the Hyperbee + TCP Username Registry (Windows)

1. **Extract the ZIP Downloaded from Github**
   Unzip the project folder.

2. **Open PowerShell** in the extracted directory.

3. **Install dependencies**
   ```bash
   npm install
   ```

4. **Start the registry server**
   ```bash
   node server.js
   ```
   You should see something like:
   ```
   [server] Bee key: <hex>
   [server] listening on tcp://127.0.0.1:7000
   ```

5. **Run client commands** in another PowerShell tab or terminal:

   - Register a username:
     ```bash
     node cli.js register lalit lalit_pubkey_123
     ```

   - Try to register the same username again (it should return an error):
     ```bash
     node cli.js register lalit another_pubkey
     ```

   - Lookup an existing username:
     ```bash
     node cli.js lookup lalit
     ```

   - List all usernames:
     ```bash
     node cli.js list
     ```

   - Delete a username (must match the same pubkey used during registration):
     ```bash
     node cli.js delete lalit lalit_pubkey_123
     ```

6. **Registry storage**
   All usernames are stored inside `data/registry-core` managed by Hyperbee + Hypercore.

7. **Notes**
   - This version uses a pure TCP RPC interface (no HyperDHT).
   - It is 100% JavaScript and runs on Windows without native modules.
   - TCP can be swapped with HyperDHT if used docker or linux was facing issue in windows.

------------------------------------------------------------
