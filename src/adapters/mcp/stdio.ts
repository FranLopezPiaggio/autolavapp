import 'dotenv/config';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';
import { createMcpContext } from './context';
import { createMcpServer } from './server';
import { MCP_SCOPES } from './scopes';

const scope = z.enum(MCP_SCOPES).parse(process.env.MCP_SCOPE ?? 'read_only');
const server = createMcpServer(createMcpContext(scope));
const transport = new StdioServerTransport();

await server.connect(transport);
console.error(`autolavapp-mcp corriendo en stdio con scope=${scope}`);
