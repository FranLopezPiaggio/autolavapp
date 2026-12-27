import { McpServer, ResourceTemplate } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { MCP_RESOURCES, MCP_TOOLS, executeMcpTool, readMcpResource } from './catalog';
import type { McpContext } from './scopes';

function toToolResult(data: unknown) {
  return { content: [{ type: 'text' as const, text: JSON.stringify(data, null, 2) }] };
}

function toErrorResult(error: unknown) {
  return {
    content: [{ type: 'text' as const, text: error instanceof Error ? error.message : String(error) }],
    isError: true,
  };
}

export function createMcpServer(ctx: McpContext): McpServer {
  const server = new McpServer({ name: 'autolavapp-mcp', version: '0.1.0' });

  for (const resource of MCP_RESOURCES) {
    const config = { title: resource.name, mimeType: resource.mimeType };
    if (resource.uri.includes('{')) {
      const template = new ResourceTemplate(resource.uri, { list: undefined });
      server.registerResource(resource.name, template, config, async (_uri, variables) => {
        const resolved = resource.uri.replace(/\{([^}]+)\}/g, (_match, key: string) =>
          encodeURIComponent(String(variables[key] ?? '')),
        );
        const { data } = await readMcpResource(ctx, resolved);
        return { contents: [{ uri: resolved, mimeType: resource.mimeType, text: JSON.stringify(data, null, 2) }] };
      });
    } else {
      server.registerResource(resource.name, resource.uri, config, async (uri) => {
        const { data } = await readMcpResource(ctx, uri.href);
        return { contents: [{ uri: uri.href, mimeType: resource.mimeType, text: JSON.stringify(data, null, 2) }] };
      });
    }
  }

  for (const tool of MCP_TOOLS) {
    const inputSchema = tool.mutating
      ? (tool.inputSchema as z.ZodObject<z.ZodRawShape>).extend({ dryRun: z.boolean().optional() })
      : tool.inputSchema;

    server.registerTool(tool.name, { description: tool.description, inputSchema }, async (args) => {
      try {
        const result = await executeMcpTool(ctx, tool.name, args);
        return toToolResult(result.dryRun ? result.data : { success: true, data: result.data });
      } catch (error) {
        return toErrorResult(error);
      }
    });
  }

  return server;
}
