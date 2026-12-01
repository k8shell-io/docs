---
sidebar_position: 4
title: Environment Variables
see_also:
  - label: Blueprint
    href: /architecture/overview/blueprint
  - label: Init and Bootstrap
    href: /architecture/workspace/init-bootstrap
---

# Environment Variables

The environment of your workspace's shells, apps and init scripts comes from three places: the blueprint, your organization and your own account. k8shell puts them into the workspace when it's created.

## Your variables

Open the user menu under your name at the bottom of the sidebar, select **Profile**, then the **Env** tab. The list shows each variable's **Key**, **Value**, **Type** and **Source**, with **Created** and **Updated**.

![The Env tab](./img/env-vars.light.webp "The Env tab of your profile")

- **Source** is **Personal** for your own variables and **Organization** for those your organization's administrators set for everyone; see [Env](/user-guide/administration/organizations#env).
- **Type** is **Secret** or **Plain**. A secret's value shows as dots.

To add a variable, select **Add environment variable**, fill in **Key** and **Value**, check **Secret** if the value should be hidden, and select **Add**. The key may contain letters, digits and `_`, doesn't start with a digit, and is stored in upper case: `my_token` becomes `MY_TOKEN`.

Select a variable to edit it. Leave **Value** empty to keep the current one. Selecting an **Organization** variable opens a form titled **Override** and the key: the value you save becomes a personal variable with the same key, which wins over the organization's in your workspaces. Select the checkboxes of personal variables for **Delete environment variables**; deleting an override brings back the organization's value.

## When changes apply

k8shell reads the variables when a workspace is created. A workspace keeps them through stop and start, so a change applies only to workspaces you create afterwards. There are no variables per workspace.

## Precedence

When the same key comes from several places, the later one in this list wins:

1. The blueprint's `env`, including a repository's `.k8shell` file; see [Blueprint](/architecture/overview/blueprint#the-k8shell-file).
2. Your organization's variables.
3. Your personal variables.
4. Variables k8shell sets itself: `PROVISIONER_VERSION`, `PROVISION_MODE`, the `GIT_` variables of a workspace from a repository, such as `GIT_REPONAME`, and the `WORKLOAD_` variables of an injected workspace.

k8shell also sets `WORKSPACE`, `BLUEPRINT`, `USERNAME` and `USEREMAIL`. Don't use these names for your own variables.

In a shell, a few more apply on top: `HOME`, `SHELL`, `USER` and `LOGNAME` are always your own, and variables your SSH client sends with `SendEnv` or `SetEnv` override the workspace's for that session. Your shell's startup files, such as `~/.bashrc`, run last.

```bash
# show the workspace's variables
env | sort

# send a variable for one SSH session
ssh -o SetEnv=APP_ENV=dev hbenes~jupyter@k8shell.example.com
```

## Secrets

**Secret** hides the value in the Console once it's saved: you can replace it, but not see it again. In the workspace, a secret is an ordinary environment variable. Every program in the workspace can read it, and anyone who may read the workspace's pod in Kubernetes can too.

For git, registry and Kubernetes access, use credentials instead: tools get them only when they need them. See [Git and Credentials](/user-guide/workspaces/working/git-and-credentials).
