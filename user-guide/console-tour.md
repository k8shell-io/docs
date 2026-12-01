---
sidebar_position: 3
title: A Tour of the Console
---

# A Tour of the Console

The Console has a header at the top, a sidebar on the left and the page in the middle. The header holds the k8shell logo, which leads home, the breadcrumbs of the current page and the search button. The footer shows the k8shell release.

## The home page

After you sign in, the Console opens your home page. It greets you by your first name and shows a **Tip of the day**, a short hint about a Console feature. You get a new tip each time you load the page.

![The home page](./img/home.light.webp "The home page with the greeting, the tip of the day and the three cards")

The three cards below sum up your activity:

- **Your workspaces:** how many workspaces you have, running or stopped.
- **Active sessions:** how many of your sessions are open right now, over SSH or in the browser.
- **Last sign-in:** when your most recent session started, and the IP address it came from.

## The sidebar

The sidebar leads to the Console's pages, grouped in sections. The **User** section is there for everyone:

- **Home:** the home page.
- **Workspaces:** your workspaces; see [Your First Workspace](/user-guide/first-workspace).
- **Sessions:** your SSH and browser sessions, open and past.

The **Administration**, **Security** and **Performance** sections appear only if your roles allow them, for example for organization administrators; see [Where things are in the Console](/user-guide/administration/overview#where-things-are-in-the-console).

Your name sits at the bottom of the sidebar and opens the [user menu](#the-user-menu).

Select **Collapse sidebar**, the small button next to the **User** heading, to shrink the sidebar to its icons; select **Expand sidebar** to bring the labels back. You can also drag the sidebar's right edge to make it wider or narrower, and double-click the edge to restore its width. The Console remembers the sidebar until you close the browser tab.

![The collapsed sidebar](./img/sidebar-collapsed.light.webp "The sidebar collapsed to its icons")

## Search

Search finds pages, commands and your workspaces from anywhere in the Console. Select the magnifying glass in the header, or press **Alt+S** (**⌥S** on a Mac).

Type part of a name. Search matches workspace names and, for workspaces, also their owner, organization and blueprint, so `jupyter` finds the workspaces created from the `jupyter` blueprint. Use the arrow keys to move through the results, **Enter** to open one and **Esc** to close search.

![Search](./img/search.light.webp "Searching for jupyter finds a workspace by its blueprint")

Before you type, search shows the commands and the results you opened recently in this browser. The commands are **Create workspace**, **Open my profile**, **Show keyboard shortcuts** and **About k8shell**.

To search one kind of result only, start with a prefix:

<StandardInlineTable data={`
columns:
  - header: Prefix
    width: 120px
  - header: Finds
rows:
  - - "\`>\`"
    - "Commands"
  - - "\`page:\`"
    - "Pages of the sidebar"
  - - "\`ws:\`"
    - "Workspaces"
  - - "\`user:\`, \`org:\`, \`bp:\`, \`ann:\`"
    - "Users, organizations, blueprints and announcements, for administrators who can see them"
`} />

## Keyboard shortcuts

Press **?** to see the shortcuts of the current page, or select **Show keyboard shortcuts** in search. The list changes with the page: list pages, such as **Workspaces** and **Sessions**, add the filtering and paging shortcuts.

![Keyboard shortcuts](./img/shortcuts.light.webp "The keyboard shortcuts of the Workspaces page")

<StandardInlineTable data={`
columns:
  - header: Windows and Linux
    width: 190px
  - header: Mac
    width: 110px
  - header: Action
  - header: Where
    width: 130px
rows:
  - - "Alt+S"
    - "⌥S"
    - "Open search"
    - "Everywhere"
  - - "?"
    - "?"
    - "Show keyboard shortcuts"
    - "Everywhere"
  - - "Ctrl+Alt+Q"
    - "⌘⌥Q"
    - "Focus the filter input"
    - "Lists"
  - - "Ctrl+Alt+C"
    - "⌘⌥C"
    - "Clear all filters"
    - "Lists"
  - - "Ctrl+Alt+S"
    - "⌘⌥S"
    - "Save the current filter"
    - "Lists"
  - - "Ctrl+Alt+F"
    - "⌘⌥F"
    - "Go to the first page"
    - "Lists"
  - - "Ctrl+Alt+N"
    - "⌘⌥N"
    - "Go to the next page"
    - "Lists"
  - - "Ctrl+Alt+P"
    - "⌘⌥P"
    - "Go to the previous page"
    - "Lists"
  - - "Hold Ctrl, hover a cell"
    - "Hold ⌘"
    - "Add the cell's value as a filter"
    - "Lists"
  - - "Drag a saved filter"
    - "Drag"
    - "Move the saved filter to a new position"
    - "Lists"
  - - "Ctrl+click a link"
    - "⌘+click"
    - "Open a URL in a new browser tab"
    - "Web terminal"
`} />

:::note
On Windows and Linux, the AltGr key counts as Ctrl+Alt, so with keyboard layouts that type characters with AltGr, such as Czech, typing those characters in a filter can trigger these shortcuts ([k8shell#42](https://github.com/k8shell-io/k8shell/issues/42)).
:::

**?** does nothing while you type in a field. The blueprint and announcement editors, which administrators use, have shortcuts of their own.

## The user menu

Select your name at the bottom of the sidebar to open the user menu.

![The user menu](./img/user-menu.light.webp "The user menu")

- **Profile** and the other pages of your account: **Git repositories**, **SSH keys**, **Credentials** and **Access tokens**. You see the ones your roles allow.
- **Switch to dark mode** or **Switch to light mode**. Until you choose, the Console follows your system's setting.
- **Language:** English or Czech.
- **Announcements:** shows again the announcements you have already read.
- **Feedback:** opens k8shell's issue tracker on GitHub in a new tab.
- **About:** the k8shell release and the versions of its services.
- **Sign out**; see [Signing In](/user-guide/sign-in#signing-out).

The Console saves your theme and language with your account, so they follow you to other browsers.

![Choosing the language](./img/language-menu.light.webp "The Language menu, with English and Czech")

## Announcements

Your administrators can publish announcements, for example about planned maintenance; see [Announcements](/user-guide/administration/platform/announcements). Announcements you haven't read open in a dialog when you load the Console. Select **Next** to go to the next one and **Got it** after the last one. Each announcement you move past counts as read and doesn't open again.

To read them again, select **Announcements** in the user menu. It lists the active announcements you have read, also after their end date. The menu item is disabled when there is nothing to show.
