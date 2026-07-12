import { Resend } from "resend";
import { env } from "../../config/env.js";

export const resend = env.resendApiKey ? new Resend(env.resendApiKey) : null;
