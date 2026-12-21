---
sidebar_position: 2
see_also:
  - label: "Blueprints (Administration)"
    href: /user-guide/administration/workspaces/blueprints
---

# Blueprint Manager

The blueprint manager loads, resolves, evaluates and validates blueprints for the Provisioner. For what blueprints are and where they come from, see [Blueprint](/architecture/overview/blueprint) in the overview. The two sources are stored as follows:

- **Global blueprints** are YAML files in the Provisioner's blueprint directory, available to every organization. The Helm chart fills the directory from ConfigMaps: the default blueprints (`provisioner.blueprintsConfigMap` replaces them, `provisioner.includeBlueprintSamples` adds samples) and the extra ConfigMaps in `provisioner.blueprintFilesConfigMaps`. File names must be unique across all of them, and blueprint names across all files. The blueprint manager watches the directory: when a file is added, changed or removed, it reloads and validates the whole set at once, and keeps the previous set if the new one fails.
- **Organization blueprints** are stored in PostgreSQL. Organization administrators create, change and delete them in the Console or through the API; global blueprints can't be changed that way. A new organization blueprint can't take the name of a global one; if a global blueprint of the same name is added later, the organization's blueprint takes precedence for users of that organization only. It may extend templates of its own organization or global ones, never those of another organization.

## Inheritance resolution

After loading, the Provisioner resolves the inheritance chain for every blueprint by walking `template` references recursively from child to root. Circular references are detected and rejected with an error.

Resolution produces a single merged YAML node for each blueprint. The merge is depth-first: the root template is resolved first, then each child layer is merged on top of the result. The `isTemplate` key is stripped from the parent before merging so it is not propagated to concrete blueprints.

### YAML merge rules

The merge operates at the YAML AST level using these rules:

<StandardInlineTable data={`
columns:
  - header: Node type
    width: 150px
  - header: Rule
rows:
  - - Scalar
    - Child value wins
  - - Mapping
    - Keys are merged recursively; keys present only in the parent are kept, keys present only in the child are added
  - - Sequence
    - "Configurable per path (see below); default is **append** — parent items followed by child items"
`} />

### Sequence merge strategies

For sequence fields the default behaviour is to append the child's items to the parent's items. This is appropriate for additive fields such as `initScripts`, where a concrete blueprint extends the parent's list rather than replacing it.

When appending is not the desired behaviour, the `BlueprintManager` accepts registered merge strategies keyed by dotted field path. A strategy is a function `(parent []any, child []any) []any` and can implement replace, union-by-key, or any other logic. Strategy lookup checks, in order:

1. Exact full path (e.g. `storages.home.claimSpec.accessModes`)
2. Suffix match (e.g. `claimSpec.accessModes` matches any path ending with that suffix)
3. Bare key name (e.g. `initScripts`)

## Revisions

Each resolved blueprint has a **revision**: a short hash of its fully merged content. Because it covers everything inherited, the revision changes when the blueprint or any of its templates changes. Each workspace records the revision it was provisioned from in the label `k8shell.io/blueprint-revision`, so the Console can show which workspaces run an outdated blueprint and what changed since.

## Custom blueprint composition

When a workspace is provisioned from a repository that contains a k8shell file (`.k8shell`), the Provisioner performs an additional composition step on top of inheritance resolution.

The `ComposeWithScope` function:

1. Takes the custom blueprint read from the k8shell file, which names a [platform blueprint](blueprint.md) in its `template` field
2. Looks up that platform blueprint; a template of the user's organization takes precedence over a global one
3. Merges the custom blueprint's YAML node on top of the platform blueprint using the same rules as inheritance resolution
4. Evaluates all CEL expressions in the merged result (see below)
5. Decodes the evaluated YAML into a concrete `Blueprint` struct and validates it

The result is a single fully-merged blueprint that combines platform defaults with the repository-specific overrides.

## CEL evaluation

CEL expressions are not evaluated during loading or inheritance resolution — they are evaluated at provisioning time, once the workspace request is known. This deferred evaluation is what allows fields like `hostname` or storage paths to incorporate per-user or per-workspace values.

At evaluation time, the Provisioner constructs a `BlueprintScope` containing:

<StandardInlineTable data={`
columns:
  - header: Variable
    width: 150px
  - header: Type
    width: 100px
  - header: Contents
rows:
  - - "\`user\`"
    - object
    - "The user: \`username\`, \`organization\`, \`uid\`, \`gid\`, \`fullname\`, \`email\`, \`roles\`, \`blueprints\`, \`source\`, \`shell\`, \`sudo\`, and, when set, \`gitAddress\` and \`manageRepos\`."
  - - "\`workspaceName\`"
    - string
    - "The workspace [canonical ID](/architecture/overview/user-string#canonical-id)."
  - - "\`metadata\`"
    - object
    - "\`name\` (the blueprint instance name, as a DNS label), and for a git repository \`repoName\`, \`repoOwner\`, \`repoRef\` and \`repoAddress\`."
  - - "\`blueprint\`"
    - string
    - "The blueprint name as requested."
`} />

Reading a field that is not set, such as `user.gitAddress` for a local user, is an error; check it first with `has(user.gitAddress)`. Besides the CEL standard library, expressions can use these functions:

- `env(name)`: an environment variable of the Provisioner, for example a storage class name.
- `distinct(list)`: the list without duplicates.
- `normalizeDNS(s)`: the string as a valid DNS label.

Any scalar value can be an expression, but map keys and lists can't.

The merged YAML node is decoded into a `CELTemplate`, which traverses the tree and evaluates every `!cel`-tagged scalar against this scope. The result is re-serialised as plain YAML and decoded into the final `Blueprint` struct.

Example: setting a workspace-specific hostname and per-user home path:

```yaml
hostname: !cel "normalizeDNS(user.username + '-' + metadata.name)"
storages:
  home:
    path: !cel "'/home/' + user.username"
```

## Validation

After the final blueprint is produced, the Provisioner validates it before rendering any Kubernetes resources. Validation checks:

- **Field constraints**: required fields present, string lengths within bounds, enum values valid, CPU and memory valid Kubernetes quantities, and environment variable names valid.
- **Storage**: each `claimSpec` is decoded as a Kubernetes `PersistentVolumeClaimSpec` to catch structural errors early; `sizeLimit` is only allowed on `emptyDir` and `memory` storages.
- **Security context**: `runAsUser` and `runAsGroup` must be `0`, `runAsNonRoot` and `readOnlyRootFilesystem` can't be `true`, `allowPrivilegeEscalation` can't be `false`, and the capabilities `CHOWN`, `SETUID`, and `SETGID` that `k8shelld` needs must not be dropped.
- **GPUs**: only on the workspace container, never on the Podman sidecar, never with a Kata runtime class, and only when the Provisioner is configured for GPUs. This is checked again at every start, in case the configuration has changed.
- **Podman**: the `kata` profile needs a `runtimeClassName`.
- **Other fields**: `k8shelld.ignoreOrphans` entries must be valid regular expressions, the web proxy port can't be the workspace's API port, and the schedule needs a known time zone, valid times with `from` before `to`, and non-negative grace periods.

At startup, all loaded blueprints are validated against a test scope to catch configuration errors before any real workspace request arrives. Organization blueprints are validated when they are stored; the Console can also validate a blueprint without storing it, with errors pointing to the line and column.
