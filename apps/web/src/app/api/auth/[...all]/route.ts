import { auth, toNextJsHandler } from "@ferror/auth";

export const { GET, POST } = toNextJsHandler(auth);
