import { initializeGatewayProvider } from "@/lib/ai/gateway";
import { processUserTurn } from "@/lib/ai/orchestrator";
import type { ChatTurnRequest, ChatTurnResponse } from "@/lib/ai/types";

export const maxDuration = 60;
export const dynamic = "force-dynamic";

initializeGatewayProvider();

export async function POST(request: Request): Promise<Response> {
  try {
    const body = (await request.json()) as ChatTurnRequest;

    if (!body?.message?.trim()) {
      return Response.json({ error: "Message is required." } satisfies ChatTurnResponse, { status: 400 });
    }

    if (!body?.conversation) {
      return Response.json({ error: "Conversation state is required." } satisfies ChatTurnResponse, {
        status: 400,
      });
    }

    const result = await processUserTurn(body.conversation, body.message.trim());

    const response: ChatTurnResponse = {
      conversation: result.conversation,
      assistantMessage: result.assistantMessage,
      systemMessage: result.systemMessage,
      productOffers: result.productOffers,
    };

    return Response.json(response);
  } catch (error) {
    console.error("[POST /api/chat]", error);

    return Response.json(
      {
        error: "Something went wrong while processing your message.",
      } satisfies ChatTurnResponse,
      { status: 500 },
    );
  }
}
