import { Response, NextFunction } from "express";
import { AuthRequest } from "../types";
export declare function getKnowledgeSources(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function addUrlSource(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function uploadFile(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function addArticle(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function addNotionSource(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function addGoogleDocSource(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function addApiEndpointSource(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function getKnowledgeSource(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function updateKnowledgeSource(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function deleteKnowledgeSource(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function syncKnowledgeSource(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
export declare function testKnowledge(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
//# sourceMappingURL=knowledge.controller.d.ts.map