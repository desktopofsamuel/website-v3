#!/usr/bin/env node
// Copied from desktopofsamuel/mainframe/scripts/github/post-lighthouse-comment.mjs
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const MARKER = "<!-- local-lighthouse -->";
const REPORT_DIR = ".lighthouseci";

function latestReportPath() {
  try {
    const reports = readdirSync(REPORT_DIR)
      .filter((name) => name.startsWith("lhr-") && name.endsWith(".json"))
      .map((name) => join(REPORT_DIR, name))
      .sort((a, b) => statSync(b).mtimeMs - statSync(a).mtimeMs);
    return reports[0] ?? null;
  } catch {
    return null;
  }
}

function pct(score) {
  return `${Math.floor((score ?? 0) * 100)}%`;
}

function commentBody(report) {
  const categories = report.categories;
  const url = report.finalDisplayedUrl || report.finalUrl || report.requestedUrl || "";
  const sha = (process.env.GITHUB_SHA || "").slice(0, 7);
  const runUrl =
    process.env.GITHUB_SERVER_URL && process.env.GITHUB_REPOSITORY && process.env.GITHUB_RUN_ID
      ? `${process.env.GITHUB_SERVER_URL}/${process.env.GITHUB_REPOSITORY}/actions/runs/${process.env.GITHUB_RUN_ID}`
      : "";

  const intro = url
    ? `Audited \`${url}\`${sha ? ` at \`${sha}\`` : ""}.`
    : sha
      ? `Commit \`${sha}\`.`
      : "";

  const lines = [
    MARKER,
    "### Local Lighthouse",
    "",
    ...(intro ? [intro, ""] : []),
    "| Category | Score |",
    "| --- | --- |",
    `| Performance | ${pct(categories.performance?.score)} |`,
    `| Accessibility | ${pct(categories.accessibility?.score)} |`,
    `| Best practices | ${pct(categories["best-practices"]?.score)} |`,
    `| SEO | ${pct(categories.seo?.score)} |`,
    "",
    ...(runUrl ? [`[Job run](${runUrl})`, ""] : []),
  ];

  return `${lines.join("\n").trim()}\n`;
}

async function github(path, { method = "GET", body } = {}) {
  const token = process.env.GITHUB_TOKEN;
  if (!token) {
    throw new Error("GITHUB_TOKEN is required to comment on the pull request");
  }

  const response = await fetch(`https://api.github.com${path}`, {
    method,
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${token}`,
      "X-GitHub-Api-Version": "2022-11-28",
      ...(body ? { "Content-Type": "application/json" } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!response.ok) {
    throw new Error(`GitHub API ${method} ${path} failed: ${response.status} ${await response.text()}`);
  }

  return response.status === 204 ? null : response.json();
}

async function listIssueComments(repo, issueNumber) {
  const comments = [];
  for (let page = 1; page <= 10; page += 1) {
    const batch = await github(
      `/repos/${repo}/issues/${issueNumber}/comments?per_page=100&page=${page}`,
    );
    comments.push(...batch);
    if (batch.length < 100) break;
  }
  return comments;
}

async function upsertComment(repo, issueNumber, body) {
  const existing = (await listIssueComments(repo, issueNumber)).find(
    (comment) =>
      comment.user?.login === "github-actions[bot]" && comment.body?.includes(MARKER),
  );

  if (existing) {
    await github(`/repos/${repo}/issues/comments/${existing.id}`, {
      method: "PATCH",
      body: { body },
    });
    return;
  }

  await github(`/repos/${repo}/issues/${issueNumber}/comments`, {
    method: "POST",
    body: { body },
  });
}

const reportPath = latestReportPath();
if (!reportPath) {
  process.exit(0);
}

const body = commentBody(JSON.parse(readFileSync(reportPath, "utf8")));

if (process.argv.includes("--dry-run")) {
  process.stdout.write(body);
  process.exit(0);
}

const repo = process.env.GITHUB_REPOSITORY;
const issueNumber = process.env.PR_NUMBER;
if (!repo || !issueNumber) {
  throw new Error("GITHUB_REPOSITORY and PR_NUMBER are required");
}

await upsertComment(repo, issueNumber, body);
