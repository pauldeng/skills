"use strict";
// One closed set of error codes. Every code has exactly one entry in docs/TROUBLESHOOTING.md.
const CODES = Object.freeze({
  MISSING_SERVER: "no server configuration selected",
  NOT_CONNECTED: "not connected to the server",
  INVALID_MESSAGE: "message failed validation",
  TIMEOUT: "operation exceeded its deadline",
  CLOSING: "node is closing",
});

function coded(code, detail) {
  if (!(code in CODES)) throw new Error(`unknown error code ${code}`);
  const err = new Error(detail ? `${CODES[code]}: ${detail}` : CODES[code]);
  err.code = code;
  return err;
}

module.exports = { CODES, coded };
