# MCP SDK2 compatibility

The current development branch uses MCP server and client SDK 2.4.0 with
the Node adapter 2.1.2. It requires Node.js 22 or later. The separate Python
governance package supports Python 3.11+ with no default dependencies.

## Existing clients and scientific contracts

All 17 tool names and 16 fixed resource URIs remain available. Input/output
schemas, annotations, defaults, scientific algorithms, coordinate conventions,
qualification policies and schema/policy versions remain unchanged. Older
clients continue to use stdio and stateless Streamable HTTP. The HTTP endpoint
retains its JSON response format, including the older initialize handshake.
Four older HTTP revisions are tested: 2024-11-05, 2025-03-26, 2025-06-18 and
2025-11-25. SDK2 removes the deprecated `execution.taskSupport: forbidden`
catalog metadata; this server never provided Tasks execution.

The server and SDK share Zod 4.6.7. The native Draft 7 exporter keeps
fields with defaults optional. The tool catalogue refers back to the first
use of a repeated schema. Standalone schema files remain self-contained.

The adapter preserves minute-precision UTC timestamps, UUID-shaped IDs
and sparse mapping counts. Zod 4 rejects unsafe integers and non-finite
numbers. Diagnostic wording or issue codes can change for invalid data.

Modern clients negotiate 2026-07-28 using `server/discover`. Catalog responses
carry private 60-second cache hints. Scientific tool results and resource
contents receive no reusable cache lifetime. Tools continue to return structured
content and their JSON text envelope. The SDK's modern metadata is additive.

## Operators and Python users

The `/mcp` and `/health` paths and all existing configuration variables remain
supported. HTTP still defaults to loopback, accepts bounded POST messages,
validates Host and Origin, and enforces the existing bearer token and rate
limits. Non-loopback bindings still require an explicit Host allowlist and
`EPIMCP_AUTH_TOKEN`. No client is granted additional filesystem access.
Modern requests use fresh server instances, preserving isolation between
clients whose JSON-RPC request IDs collide.

The legacy Python `analysis-compat` extra remains available with its historical
SDK1 bound. It does not implement the active TypeScript MCP server. Upgrading
the Python governance package does not force an MCP Python SDK major upgrade.

## TypeScript embeddings and review

The SDK now exposes separate `@modelcontextprotocol/server`,
`@modelcontextprotocol/client` and `@modelcontextprotocol/node` packages. Direct
embeddings using SDK1 imports need migration. The public `startServer`,
`createEpigenomicsMcpServer` and HTTP entrypoints remain available. Directly
connecting the factory to an old-style transport serves the legacy protocol;
use the shipped entrypoints for modern protocol negotiation.

`npm run test:protocol -- --output-dir /tmp/epimcp-clients` exercises actual
SDK 1.32 and SDK 2.4 clients over stdio and HTTP. CI repeats this against an npm
tarball installed outside the checkout on Node.js 22 and 24. The gate verifies
the released catalog fingerprint and exact application results across all four
combinations, after checking modern envelope metadata. A test-only launcher
controls application clocks and generated IDs; production entrypoints never
import it. Nineteen pre-version-bump application results also exactly matched
the released source server.

The compatibility tests run against local installations. Building or testing
the repository does not deploy the hosted service.
