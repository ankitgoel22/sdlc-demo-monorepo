const http = require("node:http");
const { handle, VERSION } = require("./app");

const PORT = Number(process.env.PORT || 8080);

http
  .createServer(async (req, res) => {
    try {
      const { status, body } = await handle({ method: req.method, url: req.url });
      res.writeHead(status, { "content-type": "application/json" });
      res.end(JSON.stringify(body));
    } catch (err) {
      console.error(err);
      res.writeHead(500).end();
    }
  })
  .listen(PORT, () => console.log(`shipment-api ${VERSION} on :${PORT}`));
