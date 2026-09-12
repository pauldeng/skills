# Acme Node-RED connection demonstration

A starter for a shared connection node and an output node. The bundled client is a local loopback stub: it sends no network traffic and implements no TLS, authentication, or reconnects. Replace it with the selected client adapter and verify its real behavior before publishing.

The output node sends `msg.payload` to the configured topic. `msg.topic` overrides that topic; `msg.timeout` overrides the integer timeout in seconds. `0` disables the input deadline; connection startup remains bounded. Successful inputs preserve message fields and add `msg.acme` with `topic` and `bytes`. Invalid input fails through Catch with `msg.error.code`.

Import `examples/01-send-a-message.json` for the loopback demonstration. See each node's editor help for the complete contract.

After adapting the package identity and metadata, install development dependencies with `npm install`. Run `npm test`, `npm run lint`, and `npm run format:check`. For editor checks, install Chromium with `npx playwright install chromium` and run `npm run test:e2e`; inspect the screenshots. Support ranges are declared in package.json.

Before publishing, run `npm run check:release`, test the actual transport, and install the packed tarball into clean Node-RED. The offline package test does not prove a clean install. Include only the repository documentation and workflows the resulting project needs.
