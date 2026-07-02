import { docs, meta } from "../../.source";
import { loader } from "fumadocs-core/source";

const rawDocs = docs as unknown as {
  _file: { absolutePath: string; path: string };
}[];
const rawMeta = meta as unknown as {
  _file: { absolutePath: string; path: string };
}[];

const files = [
  ...rawDocs.map((doc) => ({
    type: "page" as const,
    absolutePath: doc._file.absolutePath,
    path: doc._file.path,
    data: doc,
  })),
  ...rawMeta.map((m) => ({
    type: "meta" as const,
    absolutePath: m._file.absolutePath,
    path: m._file.path,
    data: m,
  })),
] as unknown as never[];

export const source = loader({
  baseUrl: "/docs",
  source: { files },
});
