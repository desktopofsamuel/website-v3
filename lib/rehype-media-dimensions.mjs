import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const PUBLIC_DIR = path.join(process.cwd(), "public");
const CONTENT_DIR = path.join(process.cwd(), "content");
const dimensionCache = new Map();

function walk(node, visit) {
  if (!node || typeof node !== "object") return;
  visit(node);
  if (Array.isArray(node.children)) {
    for (const child of node.children) walk(child, visit);
  }
}

function attributeValue(value) {
  if (value && typeof value === "object" && "value" in value) return value.value;
  return value;
}

function numericDimension(value) {
  const raw = attributeValue(value);
  const number = typeof raw === "number" ? raw : Number.parseFloat(String(raw ?? ""));
  return Number.isFinite(number) && number > 0 ? Math.round(number) : undefined;
}

function isJsxNode(node) {
  return node?.type === "mdxJsxFlowElement" || node?.type === "mdxJsxTextElement";
}

function nodeName(node) {
  if (node?.type === "element") return node.tagName;
  if (isJsxNode(node)) return node.name;
  return undefined;
}

function getNodeProp(node, name) {
  if (node?.type === "element") return node.properties?.[name];
  if (!isJsxNode(node) || !Array.isArray(node.attributes)) return undefined;
  const attribute = node.attributes.find(
    (item) => item?.type === "mdxJsxAttribute" && item.name === name,
  );
  return attribute ? attributeValue(attribute.value) ?? true : undefined;
}

function setNodeProp(node, name, value) {
  if (node?.type === "element") {
    node.properties ||= {};
    node.properties[name] = value;
    return;
  }
  if (!isJsxNode(node)) return;
  node.attributes ||= [];
  const existing = node.attributes.find(
    (item) => item?.type === "mdxJsxAttribute" && item.name === name,
  );
  if (existing) {
    existing.value = value;
    return;
  }
  node.attributes.push({ type: "mdxJsxAttribute", name, value });
}

function promoteVideoNode(node) {
  if (node?.type === "element" && node.tagName === "video") {
    const attributes = Object.entries(node.properties || {}).flatMap(([name, value]) => {
      if (value == null || value === false) return [];
      const jsxName = name === "className" ? "class" : name;
      if (value === true) return [{ type: "mdxJsxAttribute", name: jsxName, value: null }];
      return [{ type: "mdxJsxAttribute", name: jsxName, value }];
    });
    node.type = "mdxJsxFlowElement";
    node.name = "BlogVideo";
    node.attributes = attributes;
    node.children ||= [];
    delete node.tagName;
    delete node.properties;
    return;
  }

  if (isJsxNode(node) && node.name === "video") {
    node.name = "BlogVideo";
  }
}

function localCandidates(src, filePath) {
  const decoded = decodeURIComponent(src.split("?")[0].split("#")[0]);
  const candidates = [];

  if (decoded.startsWith("/")) {
    candidates.push(path.join(PUBLIC_DIR, decoded));
  } else {
    candidates.push(path.join(PUBLIC_DIR, decoded));
    candidates.push(path.join(PUBLIC_DIR, "static", decoded));
    if (filePath) {
      candidates.push(path.join(CONTENT_DIR, path.dirname(filePath), decoded));
    }
  }

  return candidates;
}

async function imageSizeFromBuffer(buffer) {
  const metadata = await sharp(buffer, { failOn: "none", animated: true }).metadata();
  const width = metadata.width;
  const height = metadata.pageHeight || metadata.height;
  if (!width || !height) return undefined;
  return { width, height };
}

function readMp4Dimensions(buffer) {
  const view = Buffer.isBuffer(buffer) ? buffer : Buffer.from(buffer);

  function walkBoxes(start, end) {
    let offset = start;
    while (offset + 8 <= end) {
      let size = view.readUInt32BE(offset);
      const type = view.toString("ascii", offset + 4, offset + 8);
      let header = 8;
      if (size === 1) {
        if (offset + 16 > end) break;
        size = Number(view.readBigUInt64BE(offset + 8));
        header = 16;
      } else if (size === 0) {
        size = end - offset;
      }
      if (size < header || offset + size > end) break;

      if (type === "moov" || type === "trak" || type === "mdia") {
        const nested = walkBoxes(offset + header, offset + size);
        if (nested) return nested;
      }

      if (type === "tkhd" && size >= header + 84) {
        const version = view.readUInt8(offset + header);
        const widthOffset = offset + size - 8;
        const width = view.readUInt32BE(widthOffset) / 65536;
        const height = view.readUInt32BE(widthOffset + 4) / 65536;
        if (width >= 1 && height >= 1) {
          return { width: Math.round(width), height: Math.round(height) };
        }
        void version;
      }

      offset += size;
    }
    return undefined;
  }

  return walkBoxes(0, view.length);
}

async function loadSourceBuffer(src, filePath) {
  if (/^https?:\/\//i.test(src)) {
    const response = await fetch(src);
    if (!response.ok) return undefined;
    return Buffer.from(await response.arrayBuffer());
  }

  for (const candidate of localCandidates(src, filePath)) {
    if (existsSync(candidate)) return readFile(candidate);
  }
  return undefined;
}

async function resolveDimensions(src, kind, filePath) {
  const cacheKey = `${kind}:${src}:${filePath || ""}`;
  if (dimensionCache.has(cacheKey)) return dimensionCache.get(cacheKey);

  let dimensions;
  try {
    const buffer = await loadSourceBuffer(src, filePath);
    if (buffer) {
      dimensions = kind === "video" ? readMp4Dimensions(buffer) : await imageSizeFromBuffer(buffer);
    }
  } catch {
    dimensions = undefined;
  }

  dimensionCache.set(cacheKey, dimensions);
  return dimensions;
}

function mediaSrc(node) {
  const src = getNodeProp(node, "src");
  return typeof src === "string" ? src : undefined;
}

export function rehypeMediaDimensions() {
  return async function transformer(tree, file) {
    const jobs = [];
    const filePath = file?.history?.[0] || file?.path;

    walk(tree, (node) => {
      const name = nodeName(node);
      if (name !== "img" && name !== "video" && name !== "BlogVideo") return;

      const width = numericDimension(getNodeProp(node, "width"));
      const height = numericDimension(getNodeProp(node, "height"));
      if (width && height) {
        setNodeProp(node, "width", width);
        setNodeProp(node, "height", height);
        return;
      }

      const src = mediaSrc(node);
      if (!src) return;

      jobs.push(
        resolveDimensions(src, name === "img" ? "image" : "video", filePath).then(
          (dimensions) => {
            if (!dimensions) return;
            setNodeProp(node, "width", dimensions.width);
            setNodeProp(node, "height", dimensions.height);
          },
        ),
      );
    });

    await Promise.all(jobs);

    walk(tree, (node) => {
      const name = nodeName(node);
      if (name === "video" || name === "BlogVideo") promoteVideoNode(node);
    });
  };
}
