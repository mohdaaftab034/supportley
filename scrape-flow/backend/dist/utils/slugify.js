"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.slugify = slugify;
exports.generateUniqueSlug = generateUniqueSlug;
function slugify(text) {
    return text
        .toLowerCase()
        .trim()
        .replace(/[^\w\s-]/g, "")
        .replace(/[\s_]+/g, "-")
        .replace(/-+/g, "-")
        .replace(/^-+|-+$/g, "");
}
function generateUniqueSlug(base) {
    const suffix = Math.random().toString(36).substring(2, 8);
    return `${slugify(base)}-${suffix}`;
}
//# sourceMappingURL=slugify.js.map