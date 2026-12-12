---
title: "18. Linux Isolation & Containers Intro"
order: 18
readTime: "4 min"
level: "Advanced"
---

# Linux Isolation & Containers Intro

How can two Node.js apps on the exact same Linux server each believe they own port `3000`, have completely separate `/` filesystems, and never steal each other's RAM?

## The Mental Model: Containers Are Just Isolated Linux Processes

A Docker container is **not** a miniature virtual machine with its own OS kernel. Inside Linux, containers share the **host kernel** and rely on two built-in kernel features:
- **Namespaces** (visibility): Isolate what a process can *see*—its own PID tree, network interfaces, hostname, and root filesystem (`/`).
- **cgroups** (Control Groups, limits): Enforce how much CPU, RAM, and disk I/O a process can *consume*.

```diagram
{
  "type": "layers",
  "variant": "nested",
  "title": "Container Isolation: Host Kernel, cgroups & Namespaces",
  "caption": "Containers share the host Linux kernel while cgroups cap CPU/RAM and namespaces isolate PIDs, networking, and mounts.",
  "items": [
    { "label": "Host Linux Kernel", "sub": "Shared syscalls & hardware", "tone": "default" },
    { "label": "cgroups (Resource Caps)", "sub": "--memory, CPU quota", "tone": "amber" },
    { "label": "Namespaces (Visibility)", "sub": "PID 1, net, mount /", "tone": "accent" },
    { "label": "Container Process", "sub": "App + -v mounts", "tone": "emerald" }
  ]
}
```

```bash
# Run an isolated Nginx container in detached mode (-d)
# Map host port 8080 -> container port 80 (-p)
docker run -d --name web -p 8080:80 --memory="256m" nginx:alpine

# Inspect running containers and stream logs
docker ps
docker logs -f web
```

## Persisting Data With Bind Mounts (`-v`) & Stepping Inside (`exec`)

Everything written inside a container's writable layer disappears when the container is removed (`docker rm`). Mount a host directory with **`-v host_path:container_path`** so configs and databases survive restarts:

```bash
# Serve local ./html directory live inside Nginx (read-only ':ro')
docker run -d --name site -p 8081:80 -v "$(pwd)/html:/usr/share/nginx/html:ro" nginx:alpine

# Open an interactive shell inside the running container namespace
docker exec -it site sh
```

| Flag | Meaning | Example |
| :--- | :--- | :--- |
| `-d` | Run detached in background | `docker run -d nginx` |
| `-p` | Publish `hostPort:containerPort` | `-p 8080:80` |
| `-v` | Mount host path or named volume | `-v "$(pwd)/data:/data"` |
| `--rm` | Auto-delete container when it exits | `docker run --rm alpine ls` |
| `--memory` | cgroup RAM cap | `--memory="512m"` |

## Watch Out: Ephemeral Container Data & Root UID Mismatch

Never store PostgreSQL data or user uploads inside a container without a `-v` volume—one `docker rm` wipes everything permanently. Also remember: because containers share the host kernel, **`root` inside a container maps to UID `0` on host bind mounts** unless remapped, creating host files owned by `root`! Pass `--user "$(id -u):$(id -g)"` for local build containers.

## Key Takeaways

- **Shared kernel, isolated processes:** Containers use Linux **namespaces** for visibility (PID, network, filesystem) and **cgroups** for CPU/memory caps.
- **Publish ports explicitly:** Map `-p hostPort:containerPort` so external traffic reaches services listening inside the container's network namespace.
- **Persist state with `-v`:** Container writable layers vanish on `docker rm`; mount host folders or named volumes for persistent data.
- **Watch bind-mount UIDs:** Container `root` (`UID 0`) maps to host `root` on bind mounts unless you pass `--user "$(id -u):$(id -g)"`.

## Related Chapters

- [Processes, Signals & Job Control](/book/linux/09-processes-signals-jobs)
- [Networking & Port Diagnostics](/book/linux/10-networking-ports-diagnostics)
- [Containers & Deployment (REST APIs)](/book/rest-apis/19-containers-deployment)

## Practice

1. Run a one-off isolated container with `docker run --rm alpine uname -a` and compare its kernel version to `uname -a` on your host.
2. Start a detached Nginx container mapping `-p 8080:80` with a local `index.html` bind-mounted into `/usr/share/nginx/html:ro`, and fetch it with `curl -i http://localhost:8080`.
3. Step inside the container with `docker exec -it <name> sh`, run `ps aux` to observe its isolated PID 1 namespace, then clean up with `docker rm -f <name>`.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

```bash
uname -a
docker run --rm alpine uname -a
```

Both commands print the **exact same Linux kernel release** because Alpine inside the container shares the host's kernel rather than booting its own virtualized kernel, while `--rm` deletes the container immediately on exit.

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

```bash
mkdir -p ~/web-demo
echo "<h1>Hello from bind mount</h1>" > ~/web-demo/index.html
docker run -d --name demo-nginx -p 8080:80 -v "$HOME/web-demo:/usr/share/nginx/html:ro" nginx:alpine
curl -i http://localhost:8080
```

`-p 8080:80` forwards host port `8080` into container port `80`, `:ro` mounts `~/web-demo` read-only so the container cannot alter host files, and `curl` returns `HTTP/1.1 200 OK` with your HTML.

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

```bash
docker exec -it demo-nginx sh
# Inside container shell:
ps aux
exit

# Back on host:
docker rm -f demo-nginx
```

Inside the container, `ps aux` shows only `nginx` (with `PID 1` master process) and your `sh` session—host processes are invisible due to the container's PID namespace. `docker rm -f` stops and removes the container cleanly.

</details>
