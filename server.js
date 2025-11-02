import net from "net";
import Hypercore from "hypercore";
import Hyperbee from "hyperbee";
import path from "path";
import { promises as fs } from "fs";

const DATA_DIR = path.join(process.cwd(), "data");
await fs.mkdir(DATA_DIR, { recursive: true });

const core = new Hypercore(path.join(DATA_DIR, "registry-core"));
await core.ready();
const bee = new Hyperbee(core, { keyEncoding: "utf-8", valueEncoding: "utf-8" });
await bee.ready();

console.log(`[server] Bee key: ${core.key.toString("hex")}`);

const PORT = 7000;
const server = net.createServer((socket) => {
  socket.on("data", async (chunk) => {
    try {
      const req = JSON.parse(chunk.toString());
      let res = { ok: false };

      switch (req.cmd) {
        case "register": {
          const { username, pubkey } = req;
          if (!username || !pubkey)
            res = { ok: false, error: "username/pubkey required" };
          else {
            const node = await bee.get(username);
            if (node)
              res = { ok: false, error: "username already registered" };
            else {
              await bee.put(username, pubkey);
              res = { ok: true, created: true };
            }
          }
          break;
        }

        case "delete": {
          const { username, pubkey } = req;
          const node = await bee.get(username);
          if (!node)
            res = { ok: false, error: "not found" };
          else if (node.value !== pubkey)
            res = { ok: false, error: "not owner" };
          else {
            await bee.del(username);
            res = { ok: true, deleted: true };
          }
          break;
        }

        case "lookup": {
          const node = await bee.get(req.username);
          res = node
            ? { ok: true, username: req.username, pubkey: node.value }
            : { ok: false, error: "not found" };
          break;
        }

        case "list": {
          const list = [];
          for await (const { key, value } of bee.createReadStream())
            list.push({ username: key, pubkey: value });
          res = list;
          break;
        }

        default:
          res = { ok: false, error: "unknown command" };
      }

      socket.end(JSON.stringify(res));
    } catch (err) {
      socket.end(JSON.stringify({ ok: false, error: err.message }));
    }
  });
});

server.listen(PORT, "127.0.0.1", () => {
  console.log(`[server] listening on tcp://127.0.0.1:${PORT}`);
});
