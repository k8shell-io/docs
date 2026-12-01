---
sidebar_position: 5
title: Applications
see_also:
  - label: App Manager
    href: /architecture/workspace/apps
  - label: Workspace Access
    href: /architecture/workspace/access
---

# Applications

The **Applications** tab shows the apps the workspace's blueprint defines, such as VS Code or Jupyter, and connects you to any other web server in the workspace. An app is a long-running program that `k8shelld` starts and watches over; see [App Manager](/architecture/workspace/apps).

![The Applications tab](../img/applications.light.webp "The Applications tab with the blueprint's apps and Connect to app")

## The app cards

Each app has a card with its name, its status, and:

- **Protocol:** how the Console talks to the app, for example `http`.
- **Age:** how long the app has been running.
- **Restarts:** how often `k8shelld` has restarted it.

<StandardInlineTable data={`
columns:
  - header: Status
    width: 150px
  - header: Meaning
rows:
  - - "**Not installed**"
    - "The app's program isn't in the workspace yet."
  - - "**Installing**"
    - "The blueprint's install script is running."
  - - "**Stopped**"
    - "The app is installed but doesn't run."
  - - "**Pending**"
    - "k8shelld manages the app, but its process isn't running at the moment, for example while it waits to be restarted."
  - - "**Running**"
    - "The app runs; select its card to open it."
  - - "**Invalid**"
    - "Another program, not started by k8shelld, already listens on the app's port."
  - - "**Unknown**"
    - "k8shelld doesn't report a status."
`} />

The buttons at the bottom of a card:

<StandardInlineTable data={`
columns:
  - header: Button
    width: 240px
  - header: What it does
rows:
  - - "**Install the application**"
    - "Runs the blueprint's install script. Only while the app isn't installed."
  - - "**Start the application**"
    - "Starts a stopped app."
  - - "**Restart the application**"
    - "Stops and starts a running app."
  - - "**Stop the application**"
    - "Stops a running app."
  - - "**View logs**"
    - "Shows the app's output."
  - - "**Copy app URL**"
    - "Copies the address of a running app."
`} />

Owners may manage the apps of their workspaces; your installation's policy can allow less. See [workspace:connect, workspace:files, workspace:app](/architecture/authz/domain-workspace#workspaceconnect-workspacefiles-workspaceapp). Inside the workspace, `kbox apps` does the same.

The **Add application** tile only says *Adding applications is not available yet.* Apps come from the blueprint.

## Opening an app

Select a running app's card to open it in a new browser tab. The Console reaches the app through the web proxy, at an address made of the app's port and the workspace's name, for example `https://8888--hbenes-1ebebb2.k8shell.example.com`. The proxy checks that you may connect, and nothing has to be exposed outside the workspace. See [Web proxy](/architecture/api-server/access#web-proxy).

The VS Code app, named `vscode`, also opens with **Open web IDE** on the [Home tab](/user-guide/workspaces/workspace-home#connection-details).

## App logs

**View logs** opens the **Application Logs** pane with the app's output as it arrives, up to the last 1,000 lines. Type in **Search** to show only the lines that contain the text.

![Application logs](../img/app-logs.light.webp "The Application Logs pane of an app")

## Connect to app

**Connect to app**, below the cards, opens any web server in the workspace that isn't an app of the blueprint, for example a development server you started in the terminal. Enter its **Port**, 1 to 65535, and select **Connect**. The server opens in a new browser tab, through the web proxy like an app.

The server must speak HTTP. It may listen on `localhost`. As the workspace's owner, you can reach any port.

## Sharing an app

Other people can reach one port of your workspace, its published port, if they have one of the roles allowed for it. The blueprint sets the port and the roles, and may give it an alias, a memorable address such as `https://docs--brightline-logistics.k8shell.example.com`. The [Network tab](/user-guide/workspaces/workspace-home/settings#web-proxy) shows the published port and its address. See [Web proxy](/architecture/workspace/access#web-proxy).

## When an app can't be reached

If the web proxy can't connect to the app, the browser tab shows *Couldn't connect to the app*, with the reason below it. *The application couldn't be reached on the specified port. Check that it is up and running in the workspace.* means that nothing answers on the port.

![The connection error page](../img/app-connection-error.light.webp "The page shown when nothing answers on the port")

- **Retry** loads the app's address again, for example after you started the app. It's disabled when the page doesn't know the address.
- **Close window** closes the browser tab.

Check the app's status and its logs on the **Applications** tab, or that your server listens on the port you entered.
