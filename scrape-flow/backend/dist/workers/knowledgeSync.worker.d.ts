import Queue from "bull";
declare const knowledgeSyncQueue: Queue.Queue<any>;
export declare function queueKnowledgeSync(sourceId: string): Promise<void>;
export default knowledgeSyncQueue;
//# sourceMappingURL=knowledgeSync.worker.d.ts.map