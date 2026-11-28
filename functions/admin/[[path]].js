import { handle } from "../../dashboard-app/handler.mjs";

export const onRequest = (context) => handle(context.request, context.env);
