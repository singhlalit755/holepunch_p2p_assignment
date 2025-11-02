import net from "net";

const [,, cmd, username, pubkey] = process.argv;
if (!cmd) {
  console.log(`Usage:
  node cli.js register <username> <pubkey>
  node cli.js lookup   <username>
  node cli.js delete   <username> <pubkey>
  node cli.js list`);
  process.exit(0);
}

const socket = net.connect(7000, "127.0.0.1", () => {
  const req = { cmd, username, pubkey };
  socket.write(JSON.stringify(req));
});

socket.on("data", (data) => {
  try {
    console.log(JSON.parse(data.toString()));
  } catch {
    console.log(data.toString());
  }
  socket.end();
});
