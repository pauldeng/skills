# Troubleshooting

| Symptom / error code         | Cause                                                 | Check                                                                               |
| ---------------------------- | ----------------------------------------------------- | ----------------------------------------------------------------------------------- |
| `MISSING_SERVER`             | node has no server configuration selected             | open the node, pick or create a server                                              |
| `NOT_CONNECTED`              | the server is unreachable; producers do not queue     | server status node, host/port, TLS, credentials                                     |
| `INVALID_MESSAGE`            | topic or payload missing                              | `msg.topic` or configured topic; `msg.payload` present (`0`/`false`/`""` are valid) |
| `TIMEOUT`                    | the send exceeded the deadline                        | raise `timeout`, or `0` for no deadline                                             |
| `CLOSING`                    | message arrived during, or was cancelled by, redeploy | expected during deploy; retry upstream                                              |
| Status stuck on `connecting` | server accepts TCP but never completes the handshake  | server logs; TLS mismatch                                                           |
