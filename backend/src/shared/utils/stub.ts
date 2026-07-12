import type { Request, Response } from "express";

/** Standard stub so teammates know exact contract while implementing */
export function todo(res: Response, method: string, path: string, contract: Record<string, unknown> = {}) {
  return res.status(501).json({
    success: false,
    implemented: false,
    message: `${method} ${path} — not implemented yet. Assign this endpoint to a teammate.`,
    contract,
  });
}

export function stubHandler(
  method: string,
  path: string,
  contract: Record<string, unknown> = {},
) {
  return (_req: Request, res: Response) => todo(res, method, path, contract);
}
