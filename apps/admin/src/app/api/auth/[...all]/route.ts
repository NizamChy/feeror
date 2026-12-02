import { auth, toNextJsHandler } from "@feeror/auth";

export const { GET, POST } = toNextJsHandler(auth);
