"use client";
import { createAuthClient } from "better-auth/react";

/** Browser auth client. Talks to the current origin's /api/auth. */
export const authClient = createAuthClient();
export const { signIn, signUp, signOut, useSession } = authClient;
