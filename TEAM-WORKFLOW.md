# 团队定制教程：提交修改、同步官方更新

本仓库是 [mattpocock/skills](https://github.com/mattpocock/skills) 的团队 Fork。团队的定制全部放在 `crmteam` 分支上，不会影响原项目，除非你们主动发 PR。

- `origin`：你们的 Fork，<https://github.com/wschuan/matt-pocock-skills>，团队改动推到这里。
- `upstream`：原项目，<https://github.com/mattpocock/skills>，官方更新从这里拉。
- `crmteam`：团队定制分支，日常修改都在这个分支上进行。

## 准备（每台电脑做一次）

```bash
# 1. 确认两个远程都在：origin 是你们的 Fork，upstream 是原项目
git remote -v

# 2. 切到团队分支（本地还没有这个分支时，会自动创建）
git checkout crmteam

# 3. 让本地 crmteam 跟踪 Fork 上的 crmteam
git branch --set-upstream-to=origin/crmteam crmteam
```

第 1 步如果只看到 `origin`，没有 `upstream`，先补上再继续：

```bash
git remote add upstream https://github.com/mattpocock/skills.git
```

第 3 步做完后运行 `git status`，应该看到带 `origin/crmteam` 的提示，例如 `Your branch is up to date with 'origin/crmteam'`。如果看到的是 `origin/main`，说明第 3 步没生效：这时 `git pull` 拉不到同事的改动，`git push` 会报错。

## 日常修改：修改文件 → 提交 → 推送

用任何编辑器（VS Code、记事本都行）打开仓库里的文件进行修改，比如给某个 skill 改几个字。改完后回到终端，按顺序执行：

```bash
# 1. 查看你改了哪些文件（红色 = 改动过）
git status

# 2. 把改动放进「待提交」区域（. 代表所有改动）
git add .

# 3. 打包提交，-m 后面写这次改动的说明
git commit -m "团队定制：修改了 xxx skill 的说明文字"

# 4. 上传到你们的 GitHub Fork
git push origin crmteam
```

以后每次修改都重复这 4 条命令。说明写清楚一点，方便以后回看。

推送成功后，打开 [Fork 的 crmteam 分支](https://github.com/wschuan/matt-pocock-skills/tree/crmteam)，就能看到你们的修改已经在线上了。

多人一起改时，动手之前先执行 `git pull --no-edit origin crmteam` 拉取同事的最新改动，推送会更顺利（`--no-edit` 表示不弹出编辑器让你填写合并说明）。

## 同步官方更新（原项目有新内容时做）

Matt 更新了他的 skills，你们想把这些更新拉进来，同时保留团队的定制修改。执行：

```bash
# 1. 切换到团队分支
git checkout crmteam

# 2. 拉取原项目的最新代码
git fetch upstream

# 3. 把原项目的更新合并进团队分支
git merge upstream/main
```

第 3 步没有出现 `CONFLICT`：合并已经自动完成，执行 `git push origin crmteam` 即可。

第 3 步出现了 `CONFLICT`：说明官方和你们改了同一个文件的同一处，需要手动决定保留哪边。

1. 运行 `git status`，`Unmerged paths` 下面列出的就是冲突文件。
2. 打开每个冲突文件，搜索 `<<<<<<<`，会看到类似这样的段落：

   ```text
   <<<<<<< HEAD
   团队的写法
   =======
   官方的写法
   >>>>>>> upstream/main
   ```

3. 把这一段改成你们最终想要的内容（保留一边，或者两边都要），并删掉 `<<<<<<<`、`=======`、`>>>>>>>` 这三行标记。一个文件里可能有多处，每一处都要处理。
4. 回到终端，完成合并并推送：

   ```bash
   # 把处理好的文件标记为「已解决」
   git add .

   # 检查有没有漏掉的冲突标记：没有任何输出才可以继续
   git diff --cached --check

   # 提交并推送
   git commit -m "合并官方更新"
   git push origin crmteam
   ```

   `git diff --cached --check` 有输出的话，回到第 2 步继续处理。

想放弃这次合并、回到合并前的状态，在提交之前执行 `git merge --abort`。

合并之后还有三点要知道：

- 如果官方新增或改名了 skill，而你们是用 `scripts/link-skills.sh` 把 skill 链接到本机的，重新运行一次这个脚本，新的 skill 才会出现在本机。
- 官方的文件改得越多，合并时越容易冲突。
- 合并之后运行一次检查，确认没有技能把产物路径改回根目录。没有任何报错才可以继续：

  ```bash
  node scripts/check-crm-paths.mjs
  ```

## 团队定制：技能产物统一放在 `.crm/` 下

这一版和上游开源版的区别只有一个：技能在**业务仓库**（用这些技能干活的项目）里生成的文件，不再散落在仓库根目录，全部放进 `.crm/` 目录。技能的逻辑和安装方式都没有变。

### 路径对照

| 产物 | 上游开源版放在 | 这一版放在 |
| --- | --- | --- |
| 术语表 `GLOSSARY.md` | 仓库根目录 | `.crm/GLOSSARY.md` |
| 架构决策记录（ADR） | `docs/adr/` | `.crm/docs/adr/` |
| 技能配置（issue tracker、术语表位置、triage 标签） | `docs/agents/` | `.crm/docs/agents/` |
| Issue tracker：spec 和 ticket（本地 markdown 模式） | `.scratch/` | `.crm/.scratch/` |
| 已拒绝需求的记录（`triage` 技能使用） | `.out-of-scope/` | `.crm/.out-of-scope/` |
| 调研笔记（`research` 技能使用，仓库没有已有惯例时） | 不固定 | `.crm/docs/research/` |

`AGENTS.md` 仍然在仓库根目录。它是给 Agent 看的入口，里面有一段指针指向 `.crm/docs/agents/` 下的配置。

### 业务仓库长什么样

```text
<仓库>/
├── AGENTS.md                      # 入口，含技能配置的指针
└── .crm/                          # 整个目录提交进仓库
    ├── GLOSSARY.md                # 术语表，用到才建
    ├── .scratch/<feature-slug>/   # Issue tracker：spec.md、issues/
    ├── .out-of-scope/             # 已拒绝需求的记录，用到才建
    └── docs/
        ├── adr/                   # ADR，用到才建
        ├── agents/                # setup 生成的技能配置
        └── research/              # 调研笔记
```

### 新仓库怎么起步

1. 在仓库根目录建一个 `AGENTS.md`。不要再建 `CLAUDE.md` 或 `CLAUDE.local.md`，原因见常见问题。
2. 在 Agent 里运行一次 `/setup-matt-pocock-skills`，Issue tracker 选 **Local markdown**。
3. 其余目录不用提前建，技能用到时会自己创建。

### 为什么把路径直接写进技能

上游把这些文件放在仓库根目录。这一版让技能直接写明 `.crm/` 下的完整路径，没有做成可配置的项，因为技能会派出不带上下文的子代理，子代理唯一可靠拿到的信息就是技能正文。代价是每次合并上游时，这些行可能冲突。解冲突时保留 `.crm/` 前缀，然后运行上面的检查。

### 发布技能包

仓库目录本身就是技能包。不需要 `npm install`，不需要构建，也不能 `npm publish`（`package.json` 里是 `"private": true`）。把 `crmteam` 分支的仓库目录原样拷走即可。

每次交新包之前改一次版本号，否则已经安装的人收不到更新。`package.json` 和 `.claude-plugin/plugin.json` 两处要一致，改完用下面的命令检查：

```bash
node scripts/sync-plugin-version.mjs --check
```

## 常见问题

**推送时提示 `rejected`（`fetch first` 或 `non-fast-forward`）**

同事比你先推送了。先拉取，再推送：

```bash
git pull --no-edit origin crmteam
git push origin crmteam
```

拉取时如果出现 `CONFLICT`，按「同步官方更新」一节的办法解决。如果提示 `Your local changes ... would be overwritten by merge`，说明你手上有没提交的改动，先按「日常修改」一节提交掉，再拉取。

**`git status` 显示的是 `origin/main`，不是 `origin/crmteam`**

回到「准备」一节，执行第 3 条命令。

**`node scripts/check-crm-paths.mjs` 报了 `artifact path(s) outside .crm/`**

合并上游时，有技能正文被改回了根目录路径。报错信息里有文件和行号。给这些路径加上 `.crm/` 前缀，再运行一次。

**技能一直提示去运行 `/setup-matt-pocock-skills`，重跑了也没用**

仓库里有 `CLAUDE.md` 或 `CLAUDE.local.md`，或者仓库的上级目录里有 `CLAUDE.md` 时，Claude Code 不再读 `AGENTS.md`，技能就找不到配置。删掉那个文件。确实需要保留的话，在 Claude Code 设置里把 Project instructions 改成 `claude-md-and-agents-md`。
