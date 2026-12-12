const form = document.querySelector("#search");
const status = document.querySelector("#status");
const button = form.querySelector("button");
status.textContent = "Enter a GitHub username.";

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const username = document.querySelector("#username").value.trim();
  if (!username) {
    status.textContent = "Enter a GitHub username.";
    return;
  }

  button.disabled = true;
  status.textContent = "Looking up the profile…";
  try {
    const response = await fetch(
      "https://api.github.com/users/" + encodeURIComponent(username), { signal: AbortSignal.timeout(12000) }
    );
    if (response.status === 404) {
      status.textContent = "Profile not found. Check the username.";
      return;
    }
    if (response.status === 429 || (response.status === 403 && response.headers.get("X-RateLimit-Remaining") === "0")) {
      status.textContent = "GitHub’s request limit was reached. Try again later.";
      return;
    }
    if (!response.ok) {
      status.textContent = "GitHub couldn’t complete the lookup. Try again later.";
      return;
    }
    const profile = await response.json();
    const link = document.createElement("a");
    link.href = "https://github.com/" + encodeURIComponent(profile.login);
    link.textContent = profile.name || profile.login;
    const identity = document.createElement("div");
    identity.className = "identity";

    const avatar = document.createElement("img");
    avatar.src = profile.avatar_url;
    avatar.alt = "";
    avatar.width = 48;
    avatar.height = 48;

    const handle = document.createElement("small");
    handle.textContent = "@" + profile.login;
    identity.append(link, handle);

    const count = document.createElement("div");
    count.className = "repo-count";
    const total = document.createElement("strong");
    total.textContent = profile.public_repos.toLocaleString();
    const label = document.createElement("small");
    label.textContent = "Public repos";
    count.append(total, label);

    const result = document.createElement("div");
    result.className = "profile";
    result.append(avatar, identity, count);
    const highlights = document.createElement("p");
    highlights.className = "highlights";
    const joined = new Date(profile.created_at).getUTCFullYear();
    highlights.textContent = "Joined " + joined + " · " +
      profile.followers.toLocaleString() + " followers · " + profile.following.toLocaleString() + " following";

    const projects = document.createElement("section");
    projects.className = "projects";
    projects.textContent = "Loading repositories…";
    status.replaceChildren(result, highlights, projects);

    try {
      const repos = await getOriginalRepos(profile.login);
      const stars = repos.reduce((sum, repo) => sum + repo.stargazers_count, 0);
      highlights.append(" · " + stars.toLocaleString() + " stars on original repos");
      showTopRepos(projects, repos);
    } catch {
      projects.textContent = "Couldn’t load repositories. Try again in a moment.";
    }
  } catch {
    status.textContent = "Couldn’t reach GitHub. Check your connection and retry.";
  } finally {
    button.disabled = false;
  }
});

async function getOriginalRepos(username) {
  const repos = [];
  const baseUrl = "https://api.github.com/users/" + encodeURIComponent(username) + "/repos";
  let next = baseUrl + "?per_page=100";

  while (next) {
    const response = await fetch(next, { signal: AbortSignal.timeout(12000) });
    if (!response.ok) throw new Error("Repository lookup failed");
    const page = await response.json();
    repos.push(...page.filter(repo => !repo.fork));
    const links = response.headers.get("Link") || "";
    next = links.match(/<([^>]+)>; rel="next"/)?.[1];
  }

  return repos.sort((a, b) =>
    b.stargazers_count - a.stargazers_count || a.name.localeCompare(b.name)
  );
}

function showTopRepos(section, repos) {
  const title = document.createElement("h2");
  title.textContent = "Top repositories";
  section.replaceChildren(title);

  if (!repos.length) {
    section.append("No original public repositories yet.");
    return;
  }

  const list = document.createElement("ul");
  for (const repo of repos.slice(0, 3)) {
    const item = document.createElement("li");
    const link = document.createElement("a");
    link.href = repo.html_url;
    link.textContent = repo.name;
    const stats = document.createElement("small");
    stats.textContent = [repo.language, repo.stargazers_count.toLocaleString() + " stars"]
      .filter(Boolean).join(" · ");
    item.append(link, stats);
    if (repo.description) {
      const description = document.createElement("p");
      description.textContent = repo.description;
      item.append(description);
    }
    list.append(item);
  }
  section.append(list);
}


