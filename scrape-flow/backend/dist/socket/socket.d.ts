import { Server as HttpServer } from "http";
import { Server } from "socket.io";
export declare function initSocket(httpServer: HttpServer): Server;
export declare function getIO(): Server;
export declare function emitToWorkspace(workspaceId: string, event: string, data: any): void;
export declare function emitToConversation(conversationId: string, event: string, data: any): void;
export declare function emitToUser(userId: string, event: string, data: any): void;
//# sourceMappingURL=socket.d.ts.map