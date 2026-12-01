---
sidebar_position: 1
title: Working in a Workspace
see_also:
  - label: "Workspace Storage"
    href: /architecture/workspace/storage
  - label: "Podman Sidecar"
    href: /architecture/workspace/podman-sidecar
  - label: "Credential Helpers"
    href: /architecture/identity/credential-helpers
  - label: "Blueprint"
    href: /architecture/overview/blueprint
---

# Working in a Workspace

What your workspace has besides a shell: where your files are kept, what you can run in it, and what it gets from k8shell. What exactly depends on the blueprint the workspace was created from.

<StandardInlineTable data={`
columns:
  - header: Page
    width: 200px
  - header: For
rows:
  - - "[Files and Storage](/user-guide/workspaces/working/storage)"
    - "Which paths keep their data when the workspace stops, your home directory, and volumes shared with others."
  - - "[Containers](/user-guide/workspaces/working/containers)"
    - "Building images and running containers with a client such as \`docker\`, when the blueprint turns on the Podman sidecar."
  - - "[Git and Credentials](/user-guide/workspaces/working/git-and-credentials)"
    - "How \`git\`, \`docker\` and \`kubectl\` get their passwords and tokens from k8shell, without secrets in your files."
  - - "[Environment Variables](/user-guide/workspaces/working/environment)"
    - "The variables your shells, apps and init scripts get from the blueprint, your organization and your own account."
  - - "[GPUs](/user-guide/workspaces/working/gpus)"
    - "Whole GPUs and GPU slices, when the blueprint asks for them, and how to check what you got."
`} />

The workspace's own page, with its terminal, files, apps and settings, is described in [Workspace Home](/user-guide/workspaces/workspace-home).
