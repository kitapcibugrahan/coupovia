import OpenAI from "openai";
import {
  GatewayError,
  type LLMCompletionRequest,
  type LLMCompletionResponse,
  type LLMProvider,
} from "@/lib/ai/types";

const DEFAULT_MODEL = "gpt-4o-mini";

type ResponsesInputItem = {
  role: "user" | "assistant" | "developer";
  content: string;
};

function buildResponsesInput(request: LLMCompletionRequest): ResponsesInputItem[] {
  const history = request.messages
    .filter((message) => message.role === "user" || message.role === "assistant")
    .map((message) => ({
      role: message.role as "user" | "assistant",
      content: message.content,
    }));

  return [
    ...history,
    {
      role: "developer",
      content: request.contextPrompt,
    },
  ];
}

function getOpenAIClient(): OpenAI {
  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    throw new GatewayError("OPENAI_API_KEY is not configured.");
  }

  return new OpenAI({ apiKey });
}

function getModel(): string {
  return process.env.OPENAI_MODEL ?? DEFAULT_MODEL;
}

function mapResponse(response: OpenAI.Responses.Response): LLMCompletionResponse {
  return {
    content: response.output_text?.trim() ?? "",
    finishReason: "stop",
  };
}

async function createResponse(request: LLMCompletionRequest): Promise<OpenAI.Responses.Response> {
  const client = getOpenAIClient();

  if (request.tools?.length) {
    throw new GatewayError("Tool calling is not enabled yet.");
  }

  return client.responses.create({
    model: getModel(),
    instructions: request.systemPrompt,
    input: buildResponsesInput(request),
    store: false,
    ...(request.jsonSchema
      ? {
          text: {
            format: {
              type: "json_schema",
              name: request.jsonSchema.name,
              schema: request.jsonSchema.schema,
              strict: true,
            },
          },
        }
      : {}),
  });
}

async function createStreamingResponse(
  request: LLMCompletionRequest,
): Promise<AsyncIterable<OpenAI.Responses.ResponseStreamEvent>> {
  const client = getOpenAIClient();

  if (request.tools?.length) {
    throw new GatewayError("Tool calling is not enabled yet.");
  }

  const stream = await client.responses.create({
    model: getModel(),
    instructions: request.systemPrompt,
    input: buildResponsesInput(request),
    store: false,
    stream: true,
    ...(request.jsonSchema
      ? {
          text: {
            format: {
              type: "json_schema",
              name: request.jsonSchema.name,
              schema: request.jsonSchema.schema,
              strict: true,
            },
          },
        }
      : {}),
  });

  return stream;
}

export function createOpenAIProvider(): LLMProvider {
  return {
    async complete(request: LLMCompletionRequest): Promise<LLMCompletionResponse> {
      try {
        const response = await createResponse(request);

        const mapped = mapResponse(response);

        if (!mapped.content) {
          throw new GatewayError("OpenAI returned an empty assistant message.");
        }

        return mapped;
      } catch (error) {
        if (error instanceof GatewayError) {
          throw error;
        }

        throw new GatewayError("Failed to generate an assistant response.", { cause: error });
      }
    },

    async *completeStream(request: LLMCompletionRequest): AsyncGenerator<string, LLMCompletionResponse> {
      try {
        const stream = await createStreamingResponse(request);

        let content = "";

        for await (const event of stream) {
          if (event.type === "response.output_text.delta") {
            content += event.delta;
            yield event.delta;
          }
        }

        const result: LLMCompletionResponse = {
          content: content.trim(),
          finishReason: "stop",
        };

        if (!result.content) {
          throw new GatewayError("OpenAI returned an empty streamed assistant message.");
        }

        return result;
      } catch (error) {
        if (error instanceof GatewayError) {
          throw error;
        }

        throw new GatewayError("Failed to stream an assistant response.", { cause: error });
      }
    },
  };
}
