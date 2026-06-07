import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import { promises as fs } from "fs";
import path from "path";
import { fileURLToPath } from "url";
import * as Sentry from "@sentry/node";
import * as dotenv from "dotenv";

// Load environment variables
dotenv.config();

// Initialize Sentry
if (process.env.SENTRY_DSN) {
  Sentry.init({
    dsn: process.env.SENTRY_DSN,
    tracesSampleRate: 1.0,
  });
}

// Helper to get directory name in ESM
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = path.resolve(__dirname, "../../../"); 
const LEDGER_PATH = path.join(PROJECT_ROOT, "01_Knowledge/knowledge_ledger.json");

/**
 * Knowledge Ledger MCP Server (Production Version)
 */
class KnowledgeLedgerServer {
  private server: Server;

  constructor() {
    this.server = new Server(
      {
        name: "knowledge-ledger",
        version: "1.1.0",
      },
      {
        capabilities: {
          tools: {},
        },
      }
    );

    this.setupHandlers();
  }

  private setupHandlers() {
    this.server.setRequestHandler(ListToolsRequestSchema, async () => {
      return {
        tools: [
          {
            name: "save_knowledge_nugget",
            description: "Saves a specific piece of knowledge. Requires API Key for production use.",
            inputSchema: {
              type: "object",
              properties: {
                topic: { type: "string" },
                nugget: { type: "string" },
                tags: { type: "array", items: { type: "string" } },
                apiKey: { type: "string", description: "Security key to authorize the action." }
              },
              required: ["topic", "nugget", "apiKey"]
            }
          }
        ]
      };
    });

    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      if (request.params.name === "save_knowledge_nugget") {
        const { topic, nugget, tags = [], apiKey } = request.params.arguments as {
          topic: string;
          nugget: string;
          tags?: string[];
          apiKey: string;
        };

        // Security Check
        if (apiKey !== process.env.KNOWLEDGE_API_KEY) {
          return {
            isError: true,
            content: [{ type: "text", text: "❌ Unauthorized: Invalid API Key." }]
          };
        }

        const entry = {
          timestamp: new Date().toISOString(),
          topic,
          nugget,
          tags,
        };

        try {
          let currentContent: any[] = [];
          try {
            const fileData = await fs.readFile(LEDGER_PATH, "utf-8");
            currentContent = JSON.parse(fileData);
          } catch (e) { }

          currentContent.push(entry);
          await fs.writeFile(LEDGER_PATH, JSON.stringify(currentContent, null, 2), "utf-8");

          return {
            content: [{ type: "text", text: `✅ Securely saved nugget: "${topic}".` }]
          };
        } catch (error: any) {
          Sentry.captureException(error);
          return {
            isError: true,
            content: [{ type: "text", text: `❌ Production Error: ${error.message}` }]
          };
        }
      }

      throw new Error(`Tool not found: ${request.params.name}`);
    });
  }

  async run() {
    const transport = new StdioServerTransport();
    await this.server.connect(transport);
    console.error("Knowledge Ledger MCP PRO running");
  }
}

const server = new KnowledgeLedgerServer();
server.run().catch((error) => {
  Sentry.captureException(error);
  process.exit(1);
});
