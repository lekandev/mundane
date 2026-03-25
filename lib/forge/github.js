import { Octokit } from "@octokit/rest";
import { createAppAuth } from "@octokit/auth-app";

/** Octokit instance authenticated as the GitHub App installation */
function getInstallationOctokit(installationId) {
  return new Octokit({
    authStrategy: createAppAuth,
    auth: {
      appId: process.env.GITHUB_APP_ID,
      privateKey: process.env.GITHUB_APP_PRIVATE_KEY.replace(/\\n/g, "\n"),
      installationId,
    },
  });
}

export async function getIssue({ installationId, owner, repo, issueNumber }) {
  const octokit = getInstallationOctokit(installationId);
  const { data } = await octokit.issues.get({ owner, repo, issue_number: issueNumber });
  return data;
}

export async function getIssueComments({ installationId, owner, repo, issueNumber }) {
  const octokit = getInstallationOctokit(installationId);
  const { data } = await octokit.issues.listComments({
    owner,
    repo,
    issue_number: issueNumber,
    per_page: 20,
  });
  return data;
}

export async function getRepoContents({ installationId, owner, repo, path = "" }) {
  const octokit = getInstallationOctokit(installationId);
  const { data } = await octokit.repos.getContent({ owner, repo, path });
  return data;
}

export async function getFileContent({ installationId, owner, repo, path }) {
  const octokit = getInstallationOctokit(installationId);
  const { data } = await octokit.repos.getContent({ owner, repo, path });
  if (data.encoding === "base64") {
    return Buffer.from(data.content, "base64").toString("utf8");
  }
  return data.content;
}

export async function createBranch({ installationId, owner, repo, branch, fromSha }) {
  const octokit = getInstallationOctokit(installationId);
  await octokit.git.createRef({
    owner,
    repo,
    ref: `refs/heads/${branch}`,
    sha: fromSha,
  });
}

export async function getDefaultBranchSha({ installationId, owner, repo }) {
  const octokit = getInstallationOctokit(installationId);
  const { data: repoData } = await octokit.repos.get({ owner, repo });
  const { data: branchData } = await octokit.repos.getBranch({
    owner,
    repo,
    branch: repoData.default_branch,
  });
  return { sha: branchData.commit.sha, defaultBranch: repoData.default_branch };
}

export async function commitFiles({ installationId, owner, repo, branch, message, files }) {
  const octokit = getInstallationOctokit(installationId);

  // Get current tree SHA
  const { data: ref } = await octokit.git.getRef({ owner, repo, ref: `heads/${branch}` });
  const { data: commit } = await octokit.git.getCommit({ owner, repo, commit_sha: ref.object.sha });

  // Create blobs for each file
  const treeItems = await Promise.all(
    files.map(async ({ path, content }) => {
      const { data: blob } = await octokit.git.createBlob({
        owner,
        repo,
        content: Buffer.from(content).toString("base64"),
        encoding: "base64",
      });
      return { path, mode: "100644", type: "blob", sha: blob.sha };
    })
  );

  // Create tree
  const { data: tree } = await octokit.git.createTree({
    owner,
    repo,
    base_tree: commit.tree.sha,
    tree: treeItems,
  });

  // Create commit
  const { data: newCommit } = await octokit.git.createCommit({
    owner,
    repo,
    message,
    tree: tree.sha,
    parents: [ref.object.sha],
  });

  // Update branch ref
  await octokit.git.updateRef({
    owner,
    repo,
    ref: `heads/${branch}`,
    sha: newCommit.sha,
  });

  return newCommit;
}

export async function openPullRequest({
  installationId,
  owner,
  repo,
  title,
  body,
  head,
  base,
}) {
  const octokit = getInstallationOctokit(installationId);
  const { data } = await octokit.pulls.create({
    owner,
    repo,
    title,
    body,
    head,
    base,
  });
  return data;
}

export async function exchangeCodeForToken(code) {
  const res = await fetch("https://github.com/login/oauth/access_token", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({
      client_id: process.env.GITHUB_CLIENT_ID,
      client_secret: process.env.GITHUB_CLIENT_SECRET,
      code,
    }),
  });
  return res.json();
}
