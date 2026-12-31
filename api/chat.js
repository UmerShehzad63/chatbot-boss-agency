// Vercel entry point for the AI handler. The key comes from the AI_KEY environment variable.
import { handleChat } from "../server/handler.js";

const run = (request) => handleChat(request, process.env);
export { run as POST, run as OPTIONS };
