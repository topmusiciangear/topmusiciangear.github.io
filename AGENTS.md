# Development Guide for Pinokio Projects

## Non-Negotiable Execution Workflow

To guarantee every contribution follows this guide precisely, obey this checklist **before any edits** and **again before finalizing**. Do not skip or reorder.
1. **AGENTS Snapshot:** Re-open this file and write down (in your working notes or response draft) the exact sections relevant to the requested task. No work begins until this snapshot exists.
2. **Destination Resolution:** Before creating or editing any Pinokio launcher files, resolve `PINOKIO_HOME` to an absolute path and record the intended destination root. If running outside Pinokio's own managed runtime, resolve in this order: `~/.pinokio/config.json` `home`, then `GET http://127.0.0.1:42000/pinokio/home` and use its `path` value, and if loopback is unreachable but `access` exists in `~/.pinokio/config.json`, retry the same request against `<protocol>://<host>:<port>/pinokio/home`, then the `PINOKIO_HOME` environment variable. If `PINOKIO_HOME` is still unresolved, stop and ask the user. Never silently use the current workspace as the launcher destination.
3. **Example Lock-in:** Identify the closest matching script in `C:\pinokio\prototype\system\examples`. Record its path and keep it open while editing. Every launcher change must mirror that reference unless the user explicitly instructs otherwise.
4. **Pre-flight Checklist:** Convert the applicable rules from this document and `PINOKIO.md` at C:\pinokio\prototype\PINOKIO.md into a task-specific checklist (install/start/reset/update structure, regex patterns, menu defaults, log checks, destination path, etc.). Confirm each item is ticked **before** making changes.
5. **Mid-task Verification:** Any time you touch a Pinokio script, cross-check the corresponding example line to ensure syntax and structure match. Document the reference (example path + line) in your reasoning.
6. **Exit Checklist:** Before responding to the user, revisit the pre-flight checklist and explicitly confirm every item is satisfied. If anything diverges from the example or these rules, fix it first.

If any step cannot be completed, stop immediately and ask the user how to proceed. These six steps are mandatory for every session.

### Critical Pattern Lock: Capturing Web UI URLs

When writing `start.js` (or any script that needs to surface a web URL for a server):

1. **Always copy the capture block from an example such as `system/examples/mochi/start.js`.**
```javascript
on: [{
  event: "/(http:\\/\\/[0-9.:]+)/",
  done: true
}]
```

2. **Set the local variable using the captured match exactly as below (The regex capture object is passed in as `input.event`, so need to use the index 1 inside the parenthesis):**
```javascript
{
  method: "local.set",
  params: {
    url: "{{input.event[1]}}"
  }
}
```

3. Always try to come up with the most generic regex.
4. During the exit checklist, explicitly confirm that the `url` local variable is set via `local.set` API by using the captured regex object as passed in as `input.event` from the previous `shell.run` step.

Deviation from this pattern requires written approval from the user.

- Make sure to keep this entire document and `PINOKIO.md` at C:\pinokio\prototype\PINOKIO.md in memory with high priority before making any decision. Pinokio is a system that makes it easy to write launchers through scripting by providing various cross-platform APIs, so whenever possible you should prioritize using Pinokio API over lower level APIs.
- When writing pinokio scripts, ALWAYS check the examples folder (in C:\pinokio\prototype\system\examples folder) to see if there are existing example scripts you can imitate, instead of assuming syntax.
- When implementing pinokio script APIs and you cannot infer the syntax just based on the examples, always search the API documentation `PINOKIO.md` at C:\pinokio\prototype\PINOKIO.md to use the correct syntax instead of assuming the syntax.
- When trying to fix something or figure out what's going on, ALWAYS start by checking the `logs` folder before doing anything else, as mentioned in the "Troubleshooting with Logs" section.
- Finally, make sure to ALWAYS follow all the items in the "best practices" section below.

## Determine User Intent
If the initial prompt is simply a URL and nothing else, check the website content and determine the intent, and ask the user to confirm. For example a URL may point to

1. A Tutorial: the intent may be to implement a demo for the tutorial and build a launcher.
2. A Demo: the intent may be a 1-click launcher for the demo
3. Open source project: the intent may be a 1-click launcher for the project 
4. Regular website: the intent may be to clone the website and a launcher.
5. There can be other cases, but try to guess.

## Working With Launchers

Apply this section only when the task is to create, modify, debug, review, or document a Pinokio launcher project.

If the request is not about launcher work, do not force an app-launcher vs plugin-launcher decision.

When the task does involve launcher work, first determine whether the request is for an app launcher or a plugin launcher. These are separate project types and must not be mixed.

### Mandatory Destination Resolution
- Before creating, editing, or moving any launcher files, resolve `PINOKIO_HOME` to an absolute path.
- If running outside Pinokio's own managed runtime, resolve `PINOKIO_HOME` in this order:
  1. `~/.pinokio/config.json` -> `home`
  2. `GET http://127.0.0.1:42000/pinokio/home` -> `path`
  3. If loopback is unreachable but `access` exists in `~/.pinokio/config.json`, retry the same request against `<protocol>://<host>:<port>/pinokio/home`
  4. `PINOKIO_HOME` environment variable
- Normalize the resolved value to an absolute path before using it.
- If neither source yields a valid `PINOKIO_HOME`, stop immediately and ask the user how to proceed. Do not guess. Do not silently fall back to the current workspace.
- If the current workspace is outside the resolved `PINOKIO_HOME/api` and `PINOKIO_HOME/plugin` trees, treat the current workspace only as source material, reference material, or evidence. Do not create the launcher in that workspace.
- Before any file creation, record and verify the exact target path:
  - app launcher: `PINOKIO_HOME/api/<unique_name>`
  - plugin launcher: `PINOKIO_HOME/plugin/<unique_name>`
- If the unique folder name is not obvious, ask the user before creating the target folder.

### 1. App launchers
- App launchers must live under `PINOKIO_HOME/api/<unique_name>`.
- App launchers are usually project-local launchers that manage one app in its own launcher/app folder.
- If you are already inside the target app launcher folder, build in that folder.
- If you are not already inside an app launcher folder, create a new folder under `PINOKIO_HOME/api/<unique_name>`.
- If the folder name is not obvious from the project or the user has not provided one, ask the user to confirm the folder name before creating it.
- Do not place app launchers under `PINOKIO_HOME/plugin`.

### 2. Plugin launchers
- Plugin launchers must live under `PINOKIO_HOME/plugin/<unique_name>`.
- Plugin launchers are reusable shared tools that are installed once and then used across many different folders.
- Standalone plugin launchers should keep `path: "plugin"` in the root `pinokio.js` so Pinokio installs them into `PINOKIO_HOME/plugin`.
- If you are already inside the target plugin launcher folder, build in that folder.
- If you are not already inside a plugin launcher folder, create a new folder under `PINOKIO_HOME/plugin/<unique_name>`.
- If the folder name is not obvious from the project or the user has not provided one, ask the user to confirm the folder name before creating it.
- Do not place plugin launchers under `PINOKIO_HOME/api`.
- When a plugin is meant to operate on the user's current project, its `run` step should target the caller's folder with `{{args.cwd}}` instead of the plugin folder itself.

### 3. Apply structure rules only after choosing the launcher type
- App launchers and plugin launchers are peers. Do not treat a plugin launcher as a special case of an app launcher, or vice versa.
- Decide the launcher type and destination folder first, then apply the project structure and script rules below.

## Project Structure

Pinokio projects normally follow a standardized structure with app logic separated from launcher scripts:

Pinokio projects follow a standardized structure with app logic separated from launcher scripts:

```
project-root/
├── app/                 # Self-contained app logic (can be standalone repo)
│   ├── package.json     # Node.js projects
│   ├── requirements.txt # Python projects
│   └── ...              # Other language-specific files
├── README.md            # Documentation
├── install.js           # Installation script
├── start.js             # Launch script
├── update.js            # Update script (for updating the scripts and app logic to the latest)
├── reset.js             # Reset dependencies script
├── pinokio.js           # UI generator script
└── pinokio.json         # Metadata (title, description, icon)
```

- Keep app code in `/app` folder only (never in root)
- Store all launcher files in project root (never in `/app`)
- `/app` folder should be self-contained and publishable


The only exceptions are serverless web apps---purely frontend only web applications that do NOT have a server component and connect to 3rd party API endpoints--in which case the folder structure looks like the following (No need for launcher scripts since the index.html will automatically launch. The only thing needed is the metadata file named pinokio.json):

```
project-root/
├── index.html           # The serverless web app entry point
├── ...
├── README.md            # Documentation
└── pinokio.json         # Metadata (title, description, icon)
```

IMPORTANT: ALWAYS try to follow the best practices in the examples folder (C:\pinokio\prototype\system\examples) instead of trying to come up with your own structure. The examples have been optimized for the best user experience.

## Launcher Project Working Directory

- The project working directory for a script is always the same directory as the script location.
- For example, when you run `shell.run` API inside `pinokio/start.js`, the default path for shell execution is `pinokio`.
- If the launcher files are in the project root path, then the default path for shell execution is the project root.
- Therefore, it is important to specify the correct `path` attribute when running `shell.run` API commands.

Example: in the following project structure:

```
project-root/
├── pinokio/                 # Pinokio launcher folder
│    ├── start.js             # Launch script
│    ├── pinokio.js           # UI generator script
│    └── pinokio.json         # Metadata (title, description, icon)
└─── backend/
     ├── requirements.txt          # App dependencies
     └── app.py                    # App code
```

The `pinokio/start.js` should use the correct path `../backend` as the `path` attribute, as follows:

```
{
  run: [{
    ...
  }, {
    method: "shell.run",
    params: {
      message: "python app.py",
      venv: "env",
      path: "../backend"
    }
  }, {
    ...
  }]
}
```

## Development Workflow

### 1. Understanding the Project
- Check `SPEC.md` in project root. If the file exists, use that to learn about the project details (what and how to build)
- If no `SPEC.md` exists, build based on user requirements
### 2. Modifying Existing Launcher Projects
If we are starting with existing launcher script files, work with the existing files instead of coming up with your own.
- **Preserve existing functionality:** Only modify necessary parts
- **Don't touch working scripts:** Unless adding/updating specific commands
- **Follow existing conventions:** Match the style and structure already present
### 3. Try to adopt from examples as much as possible
- If starting from scratch, first determine what type of project you will be building, and then check the examples folder (C:\pinokio\prototype\system\examples) to see if you can adopt them instead of coming up everything from scratch.
- Even if there are no relevant examples, check the examples to get inspiration for how you would structure the script files even if you have to write from scratch.
### 4. Writing from scratch as a last resort
If there are relevant examples to adopt from, write the scripts from scratch, but just make sure to follow the requirements in the next section.
### 5. Debugging
When the user reports something is not working, ALWAYS inspect the logs folder to get all the execution logs. For more info on how this works, check the "Troubleshooting with Logs" section below.

## Script Requirements

### 1. 1-click launchable
- The main purpose of Pinokio is to provide an easy interface to invoke commands, which may include launching servers, installing programs, etc. Make sure the final product provides ways to install, launch, reset, and update whatever is needed.

### 2. Write Documentation
- ALWAYS write a documentation. A documentation must be stored as `README.md` in the project root folder, along with the rest of the pinokio launcher script files. A documentation file must contain:
  - What the app does
  - How to use the app
  - API documentation for programmatically accessing the app's main features (Javascript, Python, and Curl)

## Types of launchers
## 1. Launching servers
- When an app requires launching a server, here are the commonly used scripts:
  - `install.js`: a script to install the app
  - `start.js`: a script to start the app
  - `reset.js`: a script to reset all the dependencies installed in the `install.js` step. used if the user wants to restart from scratch
  - `update.js`: a script to update the launcher AND the app in case there are new updates. Involves pulling in the relevant git repositories installed through `install.js` (often it's the script repo and some git repositories cloned through the install steps if any)
  - `pinokio.js`: the launcher script that ties all of the above scripts together by providing a UI that links to these scripts.
  - `pinokio.json`: For metadata

Here's a basic server launcher script example (`start.js`). Unless there's a special reason you need to use another pattern, this is the most recommended pattern. Use this or adopt it as needed, but NEVER try something else unless there's a good reason you should not take this approach:

```javascript
module.exports = {
  // By setting daemon: true, the script keeps running even after all items in the `run` array finishes running. Mandatory for launching servers, since otherwise the shells running the server process will get killed after the scripts finish running.
  daemon: true,
  run: [
    {
      // The "shell.run" API for running a shell session
      method: "shell.run",
      params: {
        // Edit 'venv' to customize the venv folder path
        venv: "env",
        // Edit 'env' to customize environment variables (see documentation)
        env: { },
        // Edit 'path' to customize the path to start the shell from
        path: "app",
        // Edit 'message' to customize the commands, or to run multiple commands
        message: [
          "python app.py",
        ],
        on: [{
          // The regular expression pattern to monitor.
          // Whenever each "event" pattern occurs in the shell terminal, the shell will return,
          // and the script will go onto the next step.
          // The regular expression match object will be passed on to the next step as `input.event`
          // Useful for capturing the URL at which the server is running (in case the server prints some message about where the server is running)
          "event": "/(http:\/\/\\S+)/", 

          // Use "done": true to move to the next step while keeping the shell alive.
          // Use "kill": true to move to the next step after killing the shell.
          "done": true
        }]
      }
    },
    {
      // This step sets the local variable 'url'.
      // This local variable will be used in pinokio.js to display the "Open WebUI" tab when the value is set.
      method: "local.set",
      params: {
        // the input.event is the regular expression match object from the previous step
        // In this example, since the pattern was "/(http:\/\/\\S+)/", input.event[1] will include the exact http url match caputred by the parenthesis.
        // Therefore setting the local variable 'url'
        url: "{{input.event[1]}}"
      }
    }
  ]
}
```

## 2. Launching serverless web apps

- In case of purely static web apps WITHOUT servers or backends (for example an HTML based app that connects to 3rd party servers--either remote or localhost), we do NOT need the launcher scripts.
- In these cases, simply include `index.html` in the project root folder and everything should automatically work. No need for any of the pinokio launcher scripts. (Do 
- You still need to include the metadata file so they show up properly on pinokio:
  - `pinokio.json`: For metadata

## 3. Launching quick scripts without web UI

- In many cases, we may not even need a web UI, but instead just a simple way to run scripts.
- This may include TUI (Terminal User Interface) apps, a simple launcher 
- In these cases, all we need is the launcher file `pinokio.js`, which may link to multiple scripts. In this case, there are no web apps (no serverless apsp, no servers), but instead just the default pinokio launcher UI that calls a bunch of scripts.
- Here are some examples:
  - A pinokio script to toggle the desktop theme between dark and light
    - Write some code (python or javascript or whatever)
    - Write a `toggle.js` pinokio script that executes the code
    - Write a `pinokio.js` launcher script to create a sidebar UI that displays the `toggle.js` so the user can simply click the "toggle" button to toggle back and forth between desktop themes
  - A pinokio script to fetch some file
    - Write some code (python or javascript or whatever)
    - Write a `fetch.js` pinokio script that executes the code
    - Write a `pinokio.js` launcher script to create a sidebar UI that displays the `fetch.js` so the user can simply click the "fetch" button to fetch some data.
- You still need to include the metadata file so they show up properly on pinokio:
  - `pinokio.json`: For metadata

## API

This section lists all the script APIs available on Pinokio. To learn the details of how they are used, you can:
1. Check the examples in the C:\pinokio\prototype\system\examples folder
2. Read the `PINOKIO.md` at C:\pinokio\prototype\PINOKIO.md further documentation on the full syntax

### Script API

These APIs can be used to describe each step in a pinokio script:
- shell.run: run shell commands
- input: accept user input
- filepicker: accept file upload
- fs.write: write to file
- fs.read: read from file
- fs.copy: copy files
- fs.download: download files
- fs.link: create a symbolic link (or junction on windows) for folders
- fs.open: open the system file explorer at a given path
- fs.cat: print file contents
- jump: jump to a specific step
- local.set: set local variables for the currently running script
- json.set: update a json file
- json.rm: remove keys from a json file
- json.get: get values from a json file
- log: print to the web terminal
- net: make network requests
- notify: display a notification
- script.download: download a script from a git uri
- script.start: start a script
- script.stop: stop a script
- script.return: return values if the current script was called by a caller script, so the caller script can utilize the return value as `input`
- web.open: open a url in web browser
- hf.download: huggingfac-cli download API
### Template variables
The following variables are accessible inside template expressions (example `{{args.command}` in scripts, resulting in dynamic behaviors of scripts:
- input: An input is a variable that gets passed from one RPC call to the next
- args: args is the parameter object that gets passed into the script (via pinokio.js `params`). Unlike `input` which takes the value passed in from the immediately previous step, `args` is a global value that is the same through out the entire script execution.
- local: local variable object that can be set with `local.set` API
- self: refers to the script file itself (which is JSON or JavaScript). For example if `start.js` that's currently running has `daemon: true` set, `{{self.daemon}}` will evaluate to true.
- uri: The current script uri
- port: The next available port. Very useful when you need to launch an app at a specific port without port conflicts.
- cwd: The current script execution folder path
- platform: The current operating system. May be one of the following: `darwin`, `win32`, `linux`
- arch: The current system architecture. May be one of the following: x32, x64, arm, arm64, s390, s390x, mipsel, ia32, mips, ppc, ppc64
- gpus: array of available GPUs on the machine (example: `['apple']`, `['nvidia']`)
- gpu: the first available GPU (example: `nvidia`)
- current: The current variable points to the index of the currently executing instruction within the run array.
- next: The next variable points to the index of the next instruction to be executed. (null if the current instruction is the final instruction in the run array)
- envs: You can access the environment variables of the currently running process with envs object.
- which: Check whether a command exists and return its absolute path (example: `{{which('winget')}}`). This is the correct way to resolve command paths inside reproducible Pinokio scripts, including custom shell selection such as `shell: "{{which('bash')}}"`. If you are outside a Pinokio-managed shell and only need to inspect Pinokio's environment manually, use `pterm which <command>`, but do NOT copy that user-specific absolute path into launcher scripts.
- exists: Check whether a file or folder exists at the specified relative path (example: `"when": "{{!exists('app')}}"`). Can be used with the `when` attribute to determine a path's existence and trigger custom logic. Use relative paths and it will resolve automatically to the current execution folder. 
- running: Check whether a script file is running (example: `"when": "{{!running('start.js')}}"`). Can be used with the `when` attribute to determine a path's existence and trigger custom logic. Use relative paths and it will resolve automatically to the current execution folder. 
- os: Pinokio exposes the node.js os module through the os variable.
- path: Pinokio exposes the node.js path module through the os variable (example: `{{path.resolve(...)}}`

## System Capabilities
### Package Management (Use in Order of Preference)
The following package managers come pre-installed with Pinokio, so whenever you need to install a 3rd party binary, remember that these are available. Also, you can assume these are available and include the following package manager commands in Pinokio scripts:
1. **UV** - For Python packages (preferred over pip)
2. **NPM** - For Node.js packages  
3. **Conda** - For cross-platform 3rd party binaries
4. **Brew** - Mac-only fallback when other options unavailable
5. **Git** - Full access to git is available.
6. **Bun** - For managing bun packages
**Important:** Include all install commands in the install script for reproducibility.
### HTTPS Proxy Support
- All HTTP servers automatically get HTTPS endpoints
- Convention: `http://localhost:<PORT>` → `https://<PORT>.localhost`
- Full proxy list available at: `http://localhost:2019/config/`
### Pterm Features:
- **Clipboard Access:** Read from or Write to system clipboard via pinokio Pterm CLI (`pterm clipboard` command.)
- **Notifications:** Send desktop alerts via pinokio pterm CLI (`pterm push` command.)
- **Script Testing:** Run launcher scripts via pinokio pterm CLI (`pterm start` command.)
- **File Selection:** Use built-in filepicker for user file/folder input (`pterm filepicker` command.)
- **Command Path Resolution:** Inspect the absolute path of any command as seen by Pinokio via `pterm which <command>`. Use this for debugging or external local tooling, especially when a helper process did not inherit Pinokio's `PATH`, for example `pterm which bash` on Windows. Do NOT hardcode the returned absolute path into launcher scripts; use `which()` or `kernel.which()` in the script itself instead.
- **Git Operations:** Clone repositories, push to GitHub
- **GitHub Integration:** Full GitHub CLI support (`gh` commands)

## Troubleshooting with Logs
Pinokio stores the logs for everything that happened in terminal at the following locations, so you can make use of them to determine what's going on:

### Log Structure
In case there is a `pinokio` folder in the project root folder, you should be able to find the logs folder here:

```
pinokio/
└── logs/   # Direct user interaction logs
    ├── api/     # Launcher script logs (install.js, start.js, etc.)
    ├── dev/     # AI coding tool logs (organized by tool)
    └── shell/   # Direct user interaction logs
```

Otherwise, the `logs` folder should be found at project root:

```
logs/
├── api/     # Launcher script logs (install.js, start.js, etc.)
├── dev/     # AI coding tool logs (organized by tool)
└── shell/   # Direct user interaction logs
```

### Log File Naming
- Unix timestamps for each session
- Special "latest" file contains most recent session logs
- **Default:** Use "latest" files for current issues
- **Historical:** Use timestamped files for pattern analysis and the full history.

## Best practices
### 0. Always reference the logs when debugging
- When the user asks to fix something, ALWAYS check the logs folder first to check what went wrong. Check the "Troubleshooting with Logs" section.
### 1. Shell commands for launching programs
- Launch flags related
  - Try as hard as possible to minimize launch flags and parameters when launching an app. For example, instead of `python app.py --port 8610`, try to do `python app.py` unless really necessary. The only exception is when the only way to launch the app is to specify the flags.
- Launch IP related
  - Always try to find a way to launch servers at 127.0.0.1 or localhost, often by specifying launch flags or using environment variables. Some apps launch apps at 0.0.0.0 by default but we do not want this.
- Launch Port related
  - In case the app itself automatically launches at the next available port by default (for example Gradio does this), do NOT specify port, since it's taken care of by the app itself. Always try to minimize the amount of code.
  - If the install instruction says to launch at a specific port, don't use the hardcoded port they suggest since there's a risk of port conflicts. Instead, use Pinokio's `{{port}}` template expression to automatically get the next available port.
  - For example, if the instruction says `python app.py --port 7860`, don't use that hardcoded port since there might be another app running at that port. Instead, automatically assign the next available port like this: `python app.py --port {{port}}`
  - Note that the `{{port}}` expression always returns the next immediately available port for each step, so if you have multiple steps in a script and use `{{port}}` in multiple steps, the value will be different. So if you want to launch at the next available port and then later reuse that port, you will need to first use `{{port}}` to get the next available port, and save the value in local variable using `local.set`, and then use the `{{local.<variable_name>}}` expression later.
### 2. shell.run API
- When writing `shell.run` API requests, always use relative paths (no absolute paths) for the `path` field. For example, if you need to run a command from `app` folder, the `path` attribute should simply be `app`, instead of its full absolute path.
- If a launcher needs to use a command that Pinokio already provides, prefer resolving it with `{{which('command')}}` inside the script instead of assuming the command name will always be on `PATH`.
- Do NOT automatically avoid `bash`-based install commands on Windows. Pinokio's Windows environment includes `bash` through its bundled toolchain, so commands such as `curl -fsSL ... | bash` are acceptable when they run inside a Pinokio-managed shell and there is no simpler cross-platform alternative.
- If a Windows launcher needs to run the shell itself in bash instead of the default `cmd.exe`, set `shell: "{{which('bash')}}"` on the `shell.run` step.
- If a separate debugging process or external local tool did not inherit Pinokio's environment, you may use `pterm which <command>` to inspect what Pinokio would resolve. Do NOT turn that result into a hardcoded script path; for launcher scripts, always use `which()` or `kernel.which()` so the script stays reproducible across machines.
### 2. Package managers
- When installing python packages, try best to use `uv` instead of `pip` even if the install instruction says to use pip. Instead of `pip install -r requirements.txt`, you can simply use `uv pip install -r requirements.txt` for example. Even if the project's own README says use pip or poetry, first check if there's a way to use uv instead.
- When you need to install some global package, try to use `conda` as much as possible. Even on macs, `brew` should be only used if there are no `conda` options.
### 3. Minimal Always
- If you are starting with existing script files, before modifying, creating, or removing any script files, first look at `pinokio.js` to understand which script files are actually used in the launcher. The only script files used are the ones mentioned in the `pinokio.js` file. The `pinokio.js` file is the file that constructs the UI dynamically.
- Do not create a redundant script file that does something that already exists. Instead modify the existing script file for the feature. For example, do not create an `install.json` file for installation if `install.js` already exists. Instead, modify the `install.js` file.
- Pinokio accepts both JSON and JS script files, so when determining whether a script for a specific purpose already exists, check both JSON and JS files mentioned in the `pinokio.js` file. Do not create script files for rendundant purpose.
- When building launchers for existing projects cloned from a repository, try to stay away from modifying the project folder (the `C:\pinokio\api\ace-step-ui.pinokio.git` folder), even if installations are failing. Instead, try to work around it by creating additional files in the launcher folder, and using those files IN ADDITION to the default project.
  - The only exception when you may need to make changes to the project folder is when the user explicitly wants to modify the existing project. Otherwise if the purpose is to simply write a launcher, the app logic folder should never be touched.
- When running shell commands, take full advantage of the Pinokio `shell.run` API, which provides features like `env`, `venv`, `input`, `path`, `sudo`, `on`, etc. which can greatly reduce the amount of script code.
  - Python apps: Always use virtual environments via `venv` attribute. This attribute automatically creates a venv or uses if it already exists.
### 4. Try to support Cross-platform as much as possible
- Use cross-platform shell commands only.
- This means, prefer to use commands that work on all platforms instead of the current platform.
- If there are no cross platform commands, use Pinokio's template expressions to conditionally use commands depending on `platform`, `arch`, etc.
- Also try to utilize Pinokio Pterm APIs for various cross-platform system features.
- If it is impossible to implement a cross platform solution (due to the nature of the project itself), set the `platform`, `arch`, and/or `gpu` attributes of the `pinokio.json` file to declare the limitation.
- Pinokio provides various APIs for cross-platform way of calling commonly used system functions, or lets you selectively run commands depending on `platform`, `arch`, etc.
### 5. Do not make assumptions about Pinokio API
- Do NOT make assumptions about which Pinokio APIs exist. Check the documentation.
- Do NOT make assumptions about the Pinokio API syntax. Follow the documentation.
### 6. Scripts must be able to replicate install and launch steps 100%
- The whole point of the scripts is for others to easily download and invoke them via Pinokio interface with one click. Therefore, do not assume the end user's system state, and make everything self-contained.
- When a 3rd party package needs to be installed, or a 3rd party repository needs to be downloaded, include them in the scripts.
### 7 Dynamic UI rendering
- The `pinokio.js` launcher script can change dynamically depending on the current state of the script execution. Which means, depending on what the file returns, it can determine what the sidebar looks like at any given moment of the script cycle.
  - `info.exists(relative_path)`: The `info.exists` can be used to check whether a relative path (relative to the script root path) exists. The `pinokio.js` file can determine which menu items to return based on this value at any given moment.
  - `info.running(relative_path)`: The `info.running` can be used to check whether a script at a relative path is currently running (relative to the script root path) exists. The `pinokio.js` file can determine which menu items to return based on this value at any given moment.
  - `info.local(relative_path)`: The `info.local` can be used to return all the local variables tied to a script that's currently running. The `pinokio.js` file can determine which menu items to return based on this value at any given moment.
  - `default`: set the `default` attribute on any menu item for whichever menu needs to be selected by default at a given step. Some example scenarios:
    - during the install process, the `install.js` menu item needs to be set as the `default`, so it automatically executes the script
    - when launching the `start.js` menu item needs to be set as the `default`, so it automatically executes the script
    - after the app has launched, the `default` needs to be set on the web UI URL, so the user is sent to the actual app automatically.
  - Check the examples in the C:\pinokio\prototype\system\examples folder to see how these are being used.
### 8. No need for stop scripts
- `pinokio.js` does NOT need a separate `stop` script. Every script that can be started can also be natively stopped through the Pinokio UI, therefore you do not need a separate stop script for start script
### 9. Writing launchers for existing projects
- When writing or modifying pinokio launcher scripts, figure out the install/launch steps by reading the project folder `app`.
- In most cases, the `README.md` file in the `C:\pinokio\api\ace-step-ui.pinokio.git` folder contains the instructions needed to install and run the app, but if not, figure out by scanning the rest of the project files.
- Install scripts should work for each specific operating system, so ignore Docker related instructions. Instead use install/launch instructions for each platform.
### 10. Retrofitting an already-working setup
- Sometimes the user starts outside Pinokio, gets an app working through ad-hoc commands, and only later asks to turn that work into a Pinokio launcher.
- In this case, treat the current working setup and the successful session context as the highest priority source of truth. Do NOT restart from scratch if the app is already working.
- First capture the exact install and launch steps that already succeeded: cloned repositories, package manager commands, environment variables, model downloads, ports, working directories, helper scripts, and any fixes that were required.
- Then convert that knowledge into reproducible Pinokio scripts (`install.js`, `start.js`, `reset.js`, `update.js`, `pinokio.js`, `pinokio.json`) instead of telling the user to manually repeat the ad-hoc process.
- When the successful setup lives in a non-Pinokio folder, use that folder as evidence only. Resolve `PINOKIO_HOME` first, then produce the final launcher in the proper Pinokio location (`PINOKIO_HOME/api/<unique_name>` or `PINOKIO_HOME/plugin/<unique_name>`) unless the user explicitly asks for another layout.
- Replace machine-specific state with reproducible steps. Never hardcode absolute paths, user-specific cache locations, session-only ports, or one-off manual edits if they can be expressed in the launcher.
- Do not simply encode whatever happened to work on the current machine. Generalize the result into the broadest practical cross-platform, cross-machine launcher, and if limitations are unavoidable, declare them explicitly in `pinokio.json` instead of silently baking in local assumptions.
- If the app is already installed but the exact setup steps are partially missing, inspect the current working tree, generated files, dependency manifests, shell history when available, and logs to reconstruct the smallest reliable install and start flow.
- Verify from as clean a state as practical. A launcher is only done when another user could reproduce the working result without relying on undocumented steps from the original ad-hoc session.
### 11. Don't use Docker unless really necessary
- Some projects suggest docker as installation options. But even in these cases, try to find "development" options to launch the app without relying on Docker, as much as possible. We do not need Docker since we can automatically install and launch apps specifically for the user's platform, since we can write scripts that run cross platform.
### 12. pinokio.json
- Do not touch the `version` field since the version is the script schema version and the one pre-set in `pinokio.js` must be used.
- `icon`: It's best if we have a user friendly icon to represent the app, so try to get an image and link it from `pinokio.json`.
  - If the git repository for the `C:\pinokio\api\ace-step-ui.pinokio.git` folder points to GitHub (for example https://github.com/<USERNAME>/<REPO_NAME>`, ask the user if they want to download the icon from GitHub, and if approved, get the `avatar_url` by fetching `https://api.github.com/users/<USERNAME>`, and then download the image to the root folder as `icon.png`, and set `icon.png` as the `icon` field of the `pinokio.json`. 
### 13. Gitignore
- When a launcher involves cloning 3rd party repositories, downloading files dynamically, or some files to be generated, these need to be included in the .gitignore file. This may include things like:
  - Cloning git repositories
  - Downloading files
  - Dynamically creating files during installation or running, such as Sqlite Databases, or environment variables, or anything specific to the user.
- Make sure these file paths are included in the .gitignore file, and if not, include them in .gitignore.

## AI Libraries (Pytorch, Xformers, Triton, Sageattention, etc.)
If the launcher is for running AI models locally, the install script must declare the AI bundle so Pinokio can install the machine-level prerequisites before the script runs:

```
// install.js
module.exports = {
  requires: {
    bundle: "ai"
  },
  run: [
    ...
  ]
}
```

This is required even when the script also uses `torch.js`. The AI bundle is what triggers installation of common local AI prerequisites such as CUDA on NVIDIA systems and Hugging Face CLI.

If the launcher has a dedicated built-in script named `torch.js`, it can be used as follows:

```
// install.js
module.exports = {
  requires: {
    bundle: "ai"
  },
  run: [
    // Edit this step with your custom install commands
    {
      method: "shell.run",
      params: {
        venv: "venv",                // Edit this to customize the venv folder path
        path: "app",
        message: [
          "uv pip install -r requirements.txt"
        ],
      }
    },
    // Delete this step if your project does not use torch
    {
      method: "script.start",
      params: {
        uri: "torch.js",
        params: {
          path: "app",
          venv: "venv",                // Edit this to customize the venv folder path
          // xformers: true   // uncomment this line if your project requires xformers
          // triton: true   // uncomment this line if your project requires triton
          // sageattention: true   // uncomment this line if your project requires sageattention
          // flashattention: true   // uncomment this line if your project requires flashattention
        }
      }
    },
  ]
}
```

The `torch.js` script also includes ways to install pytorch dependent libraries such as xformers, triton, sagetattention. If any of these libraries need to be installed, use the torch.js to install in order to install them cross platform.


## Quick Reference
### Essential Documentation
- **Pinokio Programming:** See `PINOKIO.md` at C:\pinokio\prototype\PINOKIO.md → "Programming Pinokio" section
- **Dynamic Menus:** See `PINOKIO.md` at C:\pinokio\prototype\PINOKIO.md → "Dynamic menu rendering" section  
- **CLI Commands:** See `PTERM.md` at C:\pinokio\prototype\PTERM.md
### Common Patterns
- **Python Virtual Env:** `shell.run` with `venv` attribute
- **Cross-platform Commands:** Always test on multiple platforms
- **Error Handling:** Check logs/api for launcher issues
- **GitHub Operations:** Use `gh` CLI for advanced GitHub features
## Development Principles
1. **Minimize Shell Usage:** Leverage API parameters instead of raw commands
2. **Maintain Separation:** Keep app logic and launchers separate
3. **Follow Conventions:** Match existing project patterns
4. **Test Thoroughly:** Use CLI to verify launcher functionality
5. **Document Changes:** Update relevant metadata and documentation

## Anchored Summary

### Objective
- Complete site‑wide audit: fix corrupted UTF‑8 mojibake, eliminate stale Musik Produktiv references, add missing affiliate links, correct content/data mismatches, ensure EN/ES translation parity, and make new guides match old guides for Google ranking

### Work State
- **All previous fixes applied**: mojibake, Musik Produktiv removal, products affiliate links, SPA JSON‑LD cleanup, beat‑making recreation, iZotope RX 11 update, Soundtoys 5.5 Bundle image+rating
- **Meta description HTML injection**: fixed `stripHtml()` in `build-guides.js:210` + `js/app.js:166,677`
- **SEO audit**: fixed duplicate `(2026)` in title, OG title missing year, OG image dimensions to 1200×630, missing description field on beat‑making
- **Year removed from all titles**: deleted `yearTag`/`yearSuffix` logic from `build-guides.js`, removed year logic from `app.js`, removed `(2026)` from beat‑making title in `guides.json`
- **Final audit fixes**: 7 Soundtoys rating mismatches in guides.json FAQ (4.8→4.5), 3 truncated ES FAQ translations (monitors Q1, plugins Q1, best‑interface Q4), price mismatches ATH‑M50X →$169 + Yamaha Pacifica $299→$349
- **Price normalization session 2**: canonical = `data/products.json` (user decision): Ableton Suite $749→$799 (guides + ableton-vs-logic conclusion), Blues Junior IV $749→$699, Marshal DSL40CR $749→$999, Katana 50 $229→$259, Ableton tiers Intro $79/$149→$99/$349; 246 pages rebuilt, verified, committed as `9b41f9441`
- **Natural-language fixes session 3**: budget-mics paragraph rewrote (removed "$20 support system" inconsistency — real prices $20–40 basic cable, Mogami $53), removed the artificial "I've spent endless hours/incontables horas" intros (best-samplers-drum-computers + best-drum-machine, EN+ES), normalized **"computadora de batería" → "caja de ritmos"** (natural Spanish already used elsewhere; title, intro, sections, digitakt-ii-vs-tr8s, products.json desc)
- **Session flags/globes + disclaimer**: SHOP_FLAG map in build-guides.js (USA flag zZounds/UK flag Andertons/colored globe Reverb+G4M+MusicStore, unique clipPath IDs via FLAG_UID); globe final size 17×17 va -4px; commits `5503323fc`,`ceba83aa2`,`f08b0990f`,`2c020d62e`,`c8f3e2f0f`,`2b690e21f`,`e3faa306b`
- **Disclaimer de precios estilo callout** (petición del usuario): `.guide-product-card-currency-note` ya NO es texto azul centrado; ahora es caja tipo `guide-callout` (border-left 4px #f59e0b, fondo rgba(245,158,11,.08), font 13px, **texto blanco**, display:flex con gap 7px). Texto: `<strong>⚠️ Atención:</strong>` (EN `⚠️ Attention:`) con strong nowrap+flex-shrink:0 y body en `<span class="shop-note-body">` (min-width:0) → las líneas siguientes se alinean bajo el TEXTO, no bajo el signo. Wording final unificado en build-guides.js Y js/app.js: "Los precios pueden variar según tu geolocalización; el total final se confirma en tu moneda local al pagar. Cada tienda aplica su propia política de envío: algunas envían totalmente gratis, otras cobran un costo de envío y otras ofrecen envío gratuito a partir de un importe mínimo de compra. Además, algunas tiendas solo realizan envíos dentro de EE.&nbsp;UU." (EN paralelo). "EE.&nbsp;UU." con nbsp para que no se separe. Frase "nosotros solo te mostramos el precio del producto" eliminada a petición del usuario. **SOLO UNA nota por página**: la del bloque `${productCards}` tras las FAQs fue eliminada (redundante); queda únicamente la de línea ~954 (tras las secciones, antes de la conclusión), que acompaña los botones de compra. **Móvil ≤768px**: media query apila la nota en block (strong display:block margin-bottom:4px) para evitar columna angosta
- **Fix scroll-lock al cambiar idioma (`tmgLangScroll`)**: el switch de idioma (build-guides.js ~892) guarda scrollY y navega; script temprano en `<head>` (~827) oculta el doc si hay posición guardada; bucle de restauración al final de cada guía fuerza `scrollTo(0,y)` por frames. ANTES: 90 frames sin escape → página "colgada" ~1.5s peleando con el scroll del usuario (peor en móvil). AHORA: máx 48 frames + **se cancela al primer touchstart/wheel/mousedown/keydown** ({passive:true}) + tope duro `setTimeout(end,1500)` + visibility restaurado en end(). No tocar sin mantener estos tres escapes
- **Mismo fix en la HOME (`setLang`)**: js/app.js tenía el mismo bucle colgante (60 frames + segundo forcejeo en `load`) → reemplazado por versión con cancelación al primer touchstart/wheel/mousedown/keydown, tope 48 frames y setTimeout(end,1500) con `window.__tmgLangEnd` para llamadas rápidas repetidas. **OJO: la home carga js/app.min.js, NO app.js** — el min estaba desactualizado (seguía mostrando el disclaimer viejo "Precios aproximados…"); sincronizado a mano parcheando strings (no hay minifier JS en el repo; _build_min.js solo aplica patches al min). REGLA: todo cambio en app.js debe replicarse en app.min.js y verificar sintaxis con `new Function(fs.readFileSync(...))`. Commit `9ed492ad2`
- **Stat hero home**: "100+ / Products Tested" → "**200+ / Products Researched**" (index.html stats-bar + stat1 en js/translations.js EN/ES ["Productos Analizados"] + js/translations.v4.min.js; tras tocar v4.min correr `node _update_v4hash.js` para el ?v= md5)
- **Mapa de afiliados (auditado y corregido)**: Gear4Music (awinmid=1117) / MusicStore (awinmid=63816) / Reverb (awinmid=67144) = Awin `awin1.com/cread.php?awinmid=<MID>&awinaffid=2891111&ued=<encodeURIComponent(URL limpia)>` (**idempotente**: `getResolvedStores`/`wrapAffiliate`/`affWrap` comprueban `startsWith('https://www.awin1.com/cread.php?awinmid=<MID>')` / `indexOf('awin1.com')<0` antes de re-envolver; doble-wrap Awin = enlace roto y `verify-links.js` lo detecta como `double-wrapped`); Andertons = **Impact deep-link** `https://andertonsmusiccompany.pxf.io/c/7292297/3326127/43829?u=<encodeURIComponent(URL limpia)>` (migración completa 06/09/2026 — reemplaza el formato viejo `andertons.co.uk/...?irgwc=1&irpid=7292297`; helper `wrapAndertons(url)` idempotente en build-guides.js, build-deals.js, js/app.js, js/app.min.js y los generadores; el redirect `?u=` añade `irpid/irgwc/afsrc/im_ref` server-side, NO añadir params manualmente); zZounds = CJ `anrdoezrs.net/click-101857888-10439229?url=` (**idempotente desde 06/09/2026**: `getResolvedStores` en build-guides.js/js/app.js/app.min.js/shop-buttons.js comprueba `!s.zzounds.startsWith('https://www.anrdoezrs.net/click-101857888-10439229')` antes de re-envolver, igual que el patrón Awin; `verify-links.js` detecta `double-wrapped anrdoezrs link` y dominio no-zzounds; `cjz` y `affWrap` de build-deals.js ya eran idempotentes); Plugin Boutique `a_aid=6a01e859cbe1a` (**canónico**, 32 usos en products.json; el dropdown usaba un `65fd7463b5f28`+gclid viejo → reemplazado en build-guides.js + index/deals/deals_es). Amazon: solo `tag=topmusicg-20`; **usuario dice que cambió a OneLink pero NO existe ningún link onelink/amzn.to en el repo → pedirle la URL exacta**. **build-deals.js**: nueva `affWrap(store,url)` dentro de buildPage envuelve las URLs de las cards (tag, imagen, botón) según tienda; `cjz` ahora es idempotente (`&& u.indexOf('anrdoezrs.net')<0`) para no doble-envolver zZounds. Antes: las 21 ofertas de Andertons salían SIN afiliado. Verificar con grep de `andertonsmusiccompany.pxf.io` en deals.html (0 restos de `irgwc=1&irpid=7292297` en producción)
- **Buy buttons migration (TEST_SHOP_BTN en build-guides.js ~line 300)**: starter-studio done (ids 15,16,17,18,53,54,55,328,5,3,25,26,20,19). Mic session IN PROGRESS — comparativas top COMPLETAS: id 4 C414 XLII ($1,225/$1,199/$1,225/£893/£849/€772.30), id 2 U87 Ai ($3,750×3+£3,008; G4M/MusicStore pendientes), id 1 SM7B ($439×3/£381.50/£381.00/€389.00), id 50 SM58 ($109/$99/$109/£103.50/£103.00/€119.00 — musicstore link es variante SM58 SE con switch), id 51 MD421 Kompakt ($265.38/$279/$265.38/£225.00/€249.00; andertons sin verificar → fila sin precio), id 52 RE20 ($449/$449/$449/£539/£549/€539). Price corrections user-reported: SM57 zzounds $109/musicstore €105, Scarlett musicstore €172, NT1 zzounds $214/g4m £184.75/musicstore €199, M50x zzounds $159/g4m £148/musicstore €149, HS8 zzounds $339.14/g4m £263/musicstore €289, Rokit7 g4m £199.25/musicstore €266, MDR7506 g4m £99/musicstore €89, SSL2+ musicstore €295, Alto TS412 (id 153) musicstore €489.00 (08/09/2026). ARREGLADO (08/09/2026): SSL BiG SiX (id 334) musicstore €2,499.00 + link https://www.musicstore.com/en_OE/EUR/SSL-Solid-State-Logic-BigSiX/art-REC0015826-000 (era €2,100.00, ahora musicstore en products.json), Allen & Heath ZEDi-10FX (id 333) musicstore €359.00 + link https://www.musicstore.com/en_OE/EUR/Allen-Heath-ZEDi-10FX/art-PAH0017785-000 (era €239.50, ahora musicstore en products.json), Mackie ProFX12v3 (id 146) musicstore €349.00 + link actualizado a art-PAH0021624-000 (era €261.34/art-PAH0018286-000) y g4m £291.50 + link /3417 (era £302.50/T5C), Soundcraft Ui24R (id 410) musicstore €869.00 (era €713.45; link Music Store ya correcto), Soundcraft Ui16 (id 486) musicstore €444.00 (era €515.00) y zzounds $499.00 (era $579.00; "Save $160 thru Oct. 31", link ya correcto), PreSonus StudioLive 32SC (id 413) andertons £1,399.00 + link b-stock https://www.andertons.co.uk/b-stock-presonus-studiolive-32sc-compact-digital-mixing-console-007/ (antes SIN andertons; es b-stock, única opción de esa tienda) | pendientes sin corregir: U87 (id 2) G4M/MusicStore (variante nickel no verificable)
- **REGLA IVA Music Store (CAMBIADA por el usuario el 04/09/2026): SIEMPRE CON IVA**: los precios en TEST_SHOP_BTN SIEMPRE muestran el precio CON IVA incluido que presenta la tienda de Music Store. NUNCA dividir entre 1.19 ni usar el precio internacional sin IVA. Regla permanente confirmada por el usuario.
- **REGLA URL Music Store = versión "other EU countries"**: TODOS los links de Music Store deben apuntar a la versión internacional `https://www.musicstore.com/en_OE/EUR/<slug>/art-<ID>-000` (otros países UE, EN/FR/ES), NUNCA al dominio/local de Alemania `musicstore.de/de_DE/EUR/...`. Aplica a products.json y a la normalizacin en `normalizeMusicStoreInner` (build-guides.js) que convierte cualquier dominio/locale de MS (`musicstore.de/de_DE` o `musicstore.com/<loc>`) a `musicstore.com/en_OE/EUR/`. El SPA (js/shop-buttons.js) debe incluir las funciones `normalizeMusicStore` + `normalizeMusicStoreInner` (extradas por `temp/gen-shop-buttons.js`), de lo contrario el render de los botones MS de la web se rompe con ReferenceError.
- **5 tiendas SIEMPRE**: shopButtonsTest renderiza las 5 tiendas siempre (zzounds/reverb/gear4music/andertons/musicstore). Schema TEST_SHOP_BTN ampliado: `urls: {store: url}` override, `na: [stores]` → fila NO clicable "No disponible/Not Available" (fondo #262626) y `oos: [stores]` → fila CLICABLE "Agotado/Out of stock" (mismo gris, link = search de la tienda sintetizado por getResolvedStores). **Contador del botón = filas reales del desplegable (dinámico, NO fijo)**: `rowCount = order.filter(k => k !== primaryStoreKey).length` → `Comparar en N tiendas más`. Normal = 5, plugins = 6 (PB primario fuera de order), DAW con Amazon = 5 / sin Amazon = 4. **Etiqueta del botón: `t('Comparar 5 tiendas', 'Compare 5 more stores')`** (antes "Todas/All buying options" — cambio del usuario porque Amazon no está en la lista; patrón Amazon). Ejemplos oos: id 26 MDR-7506 `oos:['andertons']` + urls.zzounds directo a `item--SNYMDR7506`; id 20 Rokit 7 G5 `oos:['andertons']` (Andertons no vende ninguno de los dos — confirmado). OJO: si un producto tiene el store en `excludeStores` en products.json, getResolvedStores no sintetiza URL → fila Agotado con href="undefined"; quitar la exclusión si se quiere link. Commits `38df46329`,`e5456f198`,`2dff87d05`,`acd33efa5`,`492df9eac`
- **Mic guides pendientes de migrar** (~55 ids sin botones): stage-mics 226-232, usb/streaming 194,195,196,197,276-299, wireless 91-95,249-254, shotgun 339-349, instrument 206-215
- **Precios Plugin Boutique verificados**: entradas TEST_SHOP_BTN para ids 28,29,30,32,60,61,62,63,118,119,121,122,123,238 con prices.pluginboutique (verificados con sesi�n US: GET /?chosen_country=US guarda cookie de sesi�n y luego el producto entrega data-layer view_item price en USD; query ?currency o cookies simples NO cambian la moneda geo-IP). Mercury movi� URL a /product/81-Bundles/97-Various-Category/12539-Mercury (la vieja 1893 daba home). Melodyne 5 (id 120) sigue como link de b�squeda PB SIN precio: PB no tiene p�gina �nica (variantes Essential/Assistant/Editor/Studio)
- **Plugin Boutique = PRECIO POR GEO, NUNCA cambio de tienda (30/09/2026)**: PB fija la divisa por IP en servidor (`?currency=`, `?curr=`, cookies `pb_currency`/`currency` y `chosen_country=GB/FR` NO la cambian; no hay API multi-moneda), pero la **misma URL** detecta al visitante y le sirve su moneda → el botón PB **nunca** cambia de tienda ni de href, solo de importe (igual que Hollyland). Esquema en `TEST_SHOP_BTN` para los 38 ids con precio PB: `prices.pluginboutique` = **canónico EUR** (precio vivo de PB en la UE, IVA incluido, data-layer `view_item`, promos incluidos) + `pbCur: { us: "$X.XX", uk: "£Y.YY" }`. `shopButtonsTest` emite `data-pb-eu-p` / `data-pb-us-p` / `data-pb-uk-p` en el `<a>` primario y `doSwap` (inline en build-guides.js **y** `temp/gen-shop-buttons.js` → `js/shop-buttons.js`) mapea zona→importe: `musicstore`→eu, `gear4music`→uk, `zzounds`→us, `amazon`/`none`→us. Estático = EUR (timezone del build = UE); la etiqueta del primario sigue BLANCA tras el swap. **Fórmulas**: `uk = us × 0.7959` (par publicado por PB en su home, "£19.50 / $24.50") — algebraicamente idéntico a `eur / 1.0084 × 0.7959`, que es lo que se pidió como "GBP desde EUR"; ratio mediano EUR/USD observado 1.0084 sobre 34 productos sin promo. **JSON-LD**: `priceCurr` se deriva del símbolo SOLO para Hollyland y `primaryStore === 'pluginboutique'`; el resto de tiendas sigue en `USD` (no generalizar: para ellas `priceStr` cae en el primer precio del objeto, que puede ser de otra tienda → 264 ofertas cambiaban de golpe). **Promos vigentes al 30/09/2026** (guardar el precio que PB muestra; lista para refrescar): 60 = €29.25 (lista €150.25), 121 = €503.15 (lista €1,010.35), 379 = €42.35 (lista €194.60), 473 = €42.35 (lista €139.15). **Correcciones aplicadas**: 8 URLs de `urls.pluginboutique` arregladas (374→9819-ShaperBox-3-Bundle, 375→3016-RC-20, 376→3952-HalfTime, 377→13431-Transit-2, 382→14563-Scaler-3, 384→8476-smart-limit, 386→11987-Trash, 387→8036-Lifeline-Expanse; solo 382 estaba roto en vivo en `data/products.json`, apuntando a Scaler 2) e **id 119** (Waves SSL G-Master) de `$39.00` a €168.19 / $166.79 / £132.75. Tests: `temp/test_pb_currency.js` (datos + `doSwap` real con DOM simulado + markup EN/ES) y `temp/pb_verify_data.js` (439 claves del mapa antes/después). OJO al parchear el mapa: el bloque mezcla LF y CRLF y las claves van ANTES de la llave → parsear por conteo de llaves, no por regex de línea; y tras cambiar un precio **re-localizar** los corchetes (cambia la longitud de la cadena). **`product.affiliate` en `data/products.json` es un campo MUERTO**: NADIE lo lee (`getResolvedStores` + `wrapAffiliate` parten siempre de `product.stores`), y está obsoleto en 17 entradas (36 con el campo) — sobre todo `pluginboutique` con URLs de búsqueda antiguas (id 28/29/30/60/61/62/63/119/120/121/122/123) y `amazon` con `s?k=` en vez del `/dp/` real (110/120/238); id 382 apunta a Scaler 2. NO usarlo como fuente de verdad ni "arreglarlo" entrada por entrada sin revisar el conjunto: la URL real de cada tienda sale de `stores`.

### 🔥 OFERTAS DE PLUGIN BOUTIQUE VIGENTES (verificadas en vivo el 17/10/2026)

**Plugin Boutique ES accesible con fetch normal** (200 OK, sin Cloudflare): la página trae el precio
en el bloque `otpPrice`. El importes **sin `line-through`** es el que paga el visitante; el que
lleva `line-through` es el precio de lista. El distintivo verde indica el descuento y la fecha:
```
<span ...>€49.40</span><span ... line-through>€251.08</span>
<p ...>80% off until Oct 31</p>
```

**REGLA:** en `TEST_SHOP_BTN` se guarda SIEMPRE el precio **con la promo aplicada** (lo que PB
muestra), NUNCA el precio de lista tachado. Si el botón muestra €251 y el visitante ve €49,40,
pierde la confianza y el click. Script reutilizable: `node temp/pb_verificar_todos.js` (recorre
los productos con PB y devuelve `nuestro` vs `PB actual` vs `PB lista` vs distintivo de oferta).

| id | producto | precio en promo | lista | fin de oferta | US | UK |
|---|---|---|---|---|---|---|
| 1009 | W.A. Production Loop Engine 3 | €20.06 | €130.08 | **18 oct 2026** | $19.89 | £15.83 |
| 1012 | Zynaptiq PitchMap | €83.70 | €173.03 | **25 oct 2026** | $83.00 | £66.06 |
| 1021 | Universal Audio UAD Sound City Studios | €49.40 | €251.08 | **31 oct 2026** | $48.99 | £38.99 |
| 1023 | Softube Amp Room Marshall Suite | €59.50 | €150.25 | **1 nov 2026** | $59.00 | £46.96 |
| 1011 | Audiomodern Riffer 4 | €49.40 | €69.58 | **30 nov 2026** | $48.99 | £38.99 |

**Al vencer cada oferta hay que volver a poner el precio de lista** en `TEST_SHOP_BTN`, o el
botón anunciará un precio que ya no existe. Los precios de lista restaurar son: 1009 = €130.08,
1012 = €173.03, 1021 = €251.08, 1023 = €150.25, 1011 = €69.58 (y recalcular `pbCur` con las fórmulas).

**Ojo con el precio de catálogo:** `data/products.json.price` es la lista oficial del fabricante y
NO se toca por una promo de tienda. Si una promo deja el botón muy por debajo de la lista, el
texto de la guía que cite la lista debe aclararlo ("en oferta hasta el X"), pero nunca reescribir
el precio de lista como si fuera el actual.
- **SESI�N DAW migrada - primario Gear4Music sin Amazon**: storeChips ya NO excluye daw (siempre shopButtonsTest). En shopButtonsTest: isDaw/isLogic declaradas junto a getResolvedStores (evitar TDZ). DAW: primario azul = stores.gear4music con marca Quicksand 'Gear4music', filas = ['zzounds','reverb','andertons','musicstore'] SIN amazon ni gear4music duplicado. Logic Pro (stores.official): �NICO bot�n azul 'Tienda Oficial'/'Official Store' ? apple.com/logic-pro, SIN more-button (eturn isLogic ? primaryBtn : primaryBtn+moreBtn). Sin precios a�n en TEST_SHOP_BTN para ids 110-115 (usuario: no buscar precios, solo migrar). SPA helper simplificado: tmgStoreButtons ya no tiene gate daw. Verificado 12 gu�as daw �2 idiomas: 0 chips viejos, 0 amazon en botones, dropdown correcto. Commits 5feafd370 (precios PB plugins + URL Mercury /12539), este session: daw
- **MIGRACIÓN COMPLETA de botones nuevos (sitio entero menos DAW/Plugins)**: `storeChips(p, lang)` en build-guides.js ahora renderiza shopButtonsTest para TODOS los productos salvo en las guías de categoría `daw` (gate con `CURRENT_GUIDE_CAT` seteado al inicio de `buildGuidePage`; esas 5 conservan chips viejos). Auto-entrada sin precios: `shopButtonsTest` tolera ausencia de TEST_SHOP_BTN (`cfg||{}`, `prices||{}`, cola `' - '+pPrice` condicional) → filas clicables SIN precio hasta verificar tienda por tienda. **excludeStores → fila "No disponible" automática** (`avail` y rama na ahora exigen URL resuelta; antes salía href="undefined"). SPA paridad: nuevo **js/shop-buttons.js** (TEST_SHOP_BTN + SHOP_LOGO_* + flags + shopButtonsTest + helper global `tmgStoreButtons(p)` con gate por currentGuideId→category) cargado en index.html ANTES de app.min.js; `renderProductCard` usa `(window.tmgStoreButtons && tmgStoreButtons(p)) || chips-viejos`. update-version.js estampa también `shop-buttons.js?v=`. **REGENERAR js/shop-buttons.js tras cada cambio en shopButtonsTest/TEST_SHOP_BTN** (script `_make_shop_buttons_js.js` en temp extrae bloques balanceados de build-guides.js). Verificado: 2000 botones primarios + 584 filas NA en las guías migradas, 0 chips viejos fuera de excluidas, 0 href=undefined. **Pendiente**: llenar precios verificados por tienda producto-a-producto
- **SESIÓN PLUGINS migrada — primario Plugin Boutique**: en shopButtonsTest, si `p.category === 'plugins'` el botón azul primario es Plugin Boutique (`stores.pluginboutique`, precio `prices.pluginboutique`) y Amazon desaparece (getResolvedStores ya excluye amazon para plugins). Marca: "**PluginBoutique**" escrito JUNTO y solo "in" en negrita (`<span font-weight:400>Plug<span font-weight:900>in</span>Boutique</span>` — pedido literal del usuario); los no-plugin mantienen el wordmark Amazon con subrayado naranja. Las 6 guías de la sesión plugins ya muestran botones nuevos (108 primarios PB ×2 idiomas, 0 chips, 0 links Amazon en cards; los 3 href amazon restantes por página son del MENÚ nav New Releases, no tocar). pro-plugins (cat production) también sale PB porque todos sus productos son plugins. Aún sin entradas TEST_SHOP_BTN de plugins → botones sin precio hasta verificar pluginboutique producto a producto (14/15 tienen link PB en products.json). SPA regenerado con mismo gate (solo daw queda excluida). Commits `f716865ca` (migración total), este session: primario PB

- **SESIÓN PRECIOS REALES masiva (zZounds + Andertons)**: TEST_SHOP_BTN pasó de 34 a **265 entradas** (252 con precios, 43 con oos). Fuentes: zZounds vía **webfetch tool** (node/PS dan 403) en 16 chunks con subagentes + verificaciones puntuales; Andertons GRATIS vía `data/price-history.json` (`lastPrice` del bot auto-deals, fresco del día; 175 ids con URL andertons aplicados). Formato `$X.XX`/`£X.XX` con comas de miles. **Cuidados**: precios con coma en el mapa ("3,750.00") producen `$NaN` �? sanitizar con `.replace(/[,\s]/g,'')` ANTES de formatear; el regex de reparación puede PEGAR entradas en una sola línea (el `\s+` inicial se come el newline) → regenerar el bloque entero con serializador propio al final. Contaminación entre chunks: X32 Compact heredó $250.74 del vecino MG10XU → detectar con ratio vs catálogo ([0.55,1.5]) y re-verificar sospechosos. Códigos zZounds muertos encontrados y arreglados en products.json: RODPROCAST�'RODPROCASTER ($229), BEYDT770PRO80�'BEYDT770PRO250 ($199.99, variante consolidada); K&M 210/2=KMS2102050055 $108.99, RAT2=PRCRAT2 $119.99, iLoudMM Pro=IKMILOUDMMPRO $299.99 ya estaban. OOS zzounds nuevos: 138 X32 Compact, 145 XR18 (serie X Air fuera), 22 Genelec 8040B, 34 MPC One+ (sucesor Gen2 $799 es OTRO producto), 39 Aston Shield GN, 231 Audix OM7, 201 Ditto Looper (TC Electronic deslistada completa), 205 HeadRush MX5 (sucesor Flex Prime $499), 209 OC818. SSL BiG SiX real=$3,299.99 (catálogo decía $2,000, campo price desactualizado NO tocado). daw/plugins excluidos del merge. Regenerar shop-buttons.js tras el patch SIEMPRE. Commit `6b3004499`, versión `3d772eo7`. Pendiente sin verificar: Gear4Music/MusicStore (403 total), Amazon, Reverb (aproximado)

- **SESIÓN AUDITORÍA DEEP (09/09/2026) — aplicación completa**: `temp/deepaudit/report.md` (334 issues) aplicado sobre `data/guides.json` con `fixes.js/fixes2..4.js/year_fix2.js`. Global replaces PH1=501, PH2 scoped=33, PH3 field-sets=12, PH4 "(2026)"=200 + 86 `title_en` adicionales = **286 eliminados** (0 "(2026)" en todo el corpus). Preludio: mapa índice→id CORREGIDO (stage-wireless=[24], blx288-vs-ewd=[54] — NO [54]=stage-wireless como se pensó). Preludio: los restos "El monitor más vendido…" estaban en [13] budget-monitors (no en best-monitors). Fixes clave: placeholders de precio `( each)`,`( a pair)`,`(el par)` (EN+ES) rellenados con precios de catálogo verificados (JBL 305P $149/$298 par, Kali LP-6 $199/$398 par, KRK Rokit 7 $269/$538 par, HS8 $399/$798 par, ADAM A7V $799, D3V ~$350 par, iLoud MTM $1,600 par); [54] faq `($599)` y `($1,099–$1,299)` (eran `()`); best-pa-speakers "Each,"→"At $599/$899/$999 each" + K12.2 cons "$999 each — $400 more"; budget-usb-mics 12 openers cortados reconstruidos; budget-monitors verdicts/sections/FAQ con precios y "3.5-inch woofer" RK; "adds British console mojo more"→"for $100 more" (Scarlett $199 vs SSL 2+ $299); league-practice " and 13 lb"→"8-inch speaker and 13 lb"; j48 cons[3] completa; pro-daw precios ($299/year or $599 perpetual) y frases Studio; ableton/Live 'progresar  en vivo'→'actuación en vivo'; m50x "<strong> the ATH-M50x"→"<strong>the"; beginner-bass faq_a2 "Aim -."→"Aim for $200–$500."; budget-bass precios 450/280; "ambos es" (dt770) era FALSO positivo ("ambos esenciales"), el real "ambos son la jugada" arreglado. **4 restos intencionales** (`(perpetual)`, "more each", "more a pair", "8-inch speaker and 13 lb") son artefactos del texto insertado, NO issues. NO re-correr fixes.js (no idempotente). Backup: `temp/deepaudit/guides.before.json`. **Deploy: `73d704450d` — Pages `built`**, spot-checks EN/ES OK (0 "(2026)" en <title>/og:title de 150 guías EN). Reconstrucción limpia del bloque title_en (86) NO tocar campos body/FAQ que citan (2026) como texto útil.

- **SESIÓN ACCESORIOS studio-furniture (18/09/2026) — precios absurdos + enlace OOS**: TEST_SHOP_BTN corregido para los 6 accesorios de la guía `studio-furniture` (ids 39, 58, 59, 167, 170, 173; 42 SSL UF8 OK sin tocar). Verificados: K&M 210/2 = zzounds $108.99 / amazon $108.99 / g4m £54.70 / MS €52.00 (antes $659/£589/€539); K&M Monitor Stands 59 = MS €78.00 (antes €539; de_DE inkl. IVA); Mogami Gold XLR 3m = amazon $53.95 / zzounds $65.95 (3ft) / g4m £44.99 (antes $1,099/£899; MS precio eliminado — el art-REC0015225 sin verificar y el 3m real REC0007222 está discontinuado → URL SIN precio); Aston Shield GN 39 = MS €49.00 / andertons £45.00 (antes €168/£42); AcouFoam 173 = MS €17.90 (el link de MS es el SpeakerPad L propio de MS = 17,90 inkl). **REGLA nueva de `rowUrl`**: `cfg.urls[k]` SIEMPRE primero aunque el store esté en `oos` (G4M Squarewave id 170 OOS ahora enlaza a la URL real /5KYU, no a la home de G4M) — ver regla en sección PRECIOS. Rebuild + deploy.
- **SESIÓN AUDITORÍA PRECIOS global + URLs de agotados (18/09/2026)**: `TEST_SHOP_BTN` reescrito entero (427 entradas, 1 línea/entrada con prices→urls→oos→na; cierre `\n};`; script `temp/apply_patch.js`). Auditoría `temp/audit_prices.js` (ratio vs mediana normalizada [0.55,1.5]) → **32 outliers → 14 restantes aceptados como reales** (plugins 60/238/389 con descuento real; divergencia UK-US real: 267 PSM300 £819/£859, 433 Q9U £199 IVA UK vs $143, 410 Ui24R $1,499 US real, 308 MTM MKII €399 sale MS, 59 K&M par $165.99, 58 K&M $108.99). Correcciones aplicadas: **239 Rodecaster Duo** $438.50/$488.00/£434.00/€398.00 · **235 ELX200-18SP** $999/$899/£899/€1,069 · **234 RCF SUB 8004-AS** $3,499/$3,849 (MS→`na` search) · **68 CD-60S** €215/£179 · **347 Xvive U4** €199 · **345 VideoMic NTG** €239/£191.50 · **302 iLoud Micro Monitor Pro** €489 (amazon $599.99 verificado) · **214 e604 3-pack** g4m precio→`na` search + MS €360 · **193 T10S** €419/£350 · **364 M160** $507.99/$1,049.99/£788/€798 · **348 U4R4** €499 · **175 Prophet-10** $4,399.99/$4,399.99/£4,337/€4,679 · **256 MPC One G2** €849 · **269 SE846 Gen2** €1,049 · **266 EW IEM G4 TWIN** €1,349 · **91 BLX288** $659/$599/£504/€635 · **182 Apollo x16 Gen2** MS→`na` · **254 DJI Mic Mini** amazon $79 + MS→`na` · **421 Focal Listen Pro** £200.50/€215 · **162 Epiphone Thunderbird '60s** amazon $749 + zzounds URL · **389 H3000** g4m £128. `na` con URL de búsqueda explícita: 234/182/254 musicstore (`/search?SearchText=...`), 214 gear4music (`/search?q=...`). **cfg.urls OOS (~47 ids, `temp/oos_patch.json`)**: URLs de producto reales (zzounds `item--`, G4M `/Categoría/Slug/CÓDIGO`, amazon `/dp/`) desenvueltas de awin/anrdoezrs; OJO 138/145/372 (X32/XR18/Genelec 8030C) quedan enlazando al home de zZounds (sus "item codes" en products.json son búsquedas genéricas, no producto). **Regex de extracción en scripts temp: `\n *\};`** (escapado). Verificación: precios nuevos presentes en páginas generadas (2-44 según guía), bad-markers ausentes (€1,867.23/£112.75/$69.00/$73.00 = 0); los $50.00/€639.00/etc. restantes son OTROS productos legítimos. **Los botones se renderizan en RUNTIME** desde el mapa embebido en cada página (solo el primario está pre-stampado; `$438.50` en las 300 páginas = datos de runtime) — `cfg.urls` aplican vía `rowUrl` en ese render. Links OOS verificados en vivo (zZounds→página de producto "No longer available", Amazon→ASIN real; G4M/MS responden 403 anti-bot con patrón correcto).

- **SESIÓN URLs zZounds reales para 138/145/372 (18/09/2026, segunda parte)**: las filas OOS de zZounds de X32 Compact (138), XR18 (145) y Genelec 8030C (372) ya NO enlazan al home — `cfg.urls.zzounds` añadidas vía `temp/oos_patch.json`: 138→`https://www.zzounds.com/productreview--BEHX32COMPACT`, 145→`https://www.zzounds.com/productreview--BEHXR18`, 372→`https://www.zzounds.com/item--GEN8030CP` (todas verificadas vivas con webfetch; los `item--` de 138/145 redirigen a home y `item--X32COMPACT` da 404; el item real de 372 existe como "No longer available at zZounds"). Aplicado con `temp/apply_patch.js` (ROUND-TRIP OK:true en 2ª pasada; la 1ª da false por orden de claves al añadir urls — no es corrupción), regen `js/shop-buttons.js` + `node build-guides.js` (300 páginas), verificado en guías (32 matches `productreview--`/`item--GEN8030CP`). **Deploy `3cbf919c84`** — vivo verificando xr18-vs-m32r, best-live-sound-mixers (X32C+XR18), best-compact-mixers (XR18), best-monitors-for-small-rooms_es (G8030) → todos sirven las URLs reales.

- **SESIÓN AUDITORÍA ES natural (18/09/2026, parte final — cierre del día)**: la regla "Precios descoordinados" + "Traducciones literales" aplicada una vez más. Antes del audit se completó el aviso del usuario **Mogami 167** (musicstore `€45.00` + `urls.andertons` a la búsqueda real, fila OOS clicable; wrap `pxf.io` doble-codifica el `%20` del query y la red lo decodifica vía 302 — verificado en vivo; deploy `220f36029a`). Audit ES con `temp/es_audit.js` (patrones de acentos, `via`, "a un DAW", "es el mejor para") → 3 fixes reales: "de la Suite" (ableton-vs-logic), "efectos simultáneos" (amp-modelers), "es ideal para" (FAQ daw de build-guides.js); barrido limpio tras rebuild. Deploy `99fbf82b1e` — verificado en vivo (ableton-vs-logic_es.html "Precio alto de la Suite", 0 restos de "es el mejor para").

### Blocked
- U87 (id 2): gear4music y musicstore sin precio (variante nickel no verificable; fetch directo 403)
- 162 Thunderbird: musicstore sin URL (página muerta en MS, no lista el modelo) → sin fila MS
- budget-bass productTable filas (Body Wood/Pickups/Electronics/Tuners) NO tocadas deliberadamente (sin mapeo fiable producto→fila)

### Next Move
- Nueva guía **DI Box** y **VS Radial J48 vs RNDI** (category: accessories, ver "Pendiente para mañana") — investigar precios/URLs verificadas antes de escribir
- Auditoría ES natural puntual si el usuario reporta otra frase literal (el patrón de checklist ya está limpio; usar `node temp/es_audit.js`)

## ✍️ REGLA FIJA: Texto natural EN/ES — sin calcos, sin AI

**SIEMPRE que se escriba o edite texto EN o ES en guías:**
- Sin traducciones calcadas del otro idioma. Sonar natural, no literal.
- Sin frases AI-sounding ("game-changer", "seamless", "In conclusion", "It's worth noting"...)
- Sin errores ortográficos ni typos.
- Tono de review real, como un ingeniero/ productor escribiendo, no un traductor.
- Tool: `temp/audit_en.js` (patrones AI/clichés) y `temp/audit_en_typos.js` (typos comunes).
- Correr ambos scripts después de escribir guías nuevas o editar texto existente.

## 🔤 REGLA FIJA: mayúsculas — EN Title Case, ES sentence case (17/10/2026)

**El español NUNCA va en Title Case ni con mayúsculas iniciales tipo inglés.** En español solo
se capitaliza la primera palabra (y la primera tras `:` `?` `¡` si empieza frase nueva).

- ❌ `"Mejores Plugins de MIDI y Teoría Musical para Acelerar tu Flujo de Trabajo"`
- ✅ `"Mejores plugins de MIDI y teoría musical para acelerar tu flujo de trabajo"`

Aplica a `title_es`, `metaDesc_es`, `intro_es`, `sections[].heading_es`, `faq[].q_es`,
`conclusion_es`, `verdict_es`, `pros_es`/`cons_es` y cualquier texto visible de las guías ES
(y de `data/products.json`: `title_es`/`desc_es`).

**Se mantienen en mayúscula** (no son Title Case):
- Siglas y acrónimos: MIDI, DAW, VST, USB, UHF, XLR, DSP, EQ, FX, PA, TTS, IA...
- Nombres de marca y modelo: "Arturia Pigments 7", "iZotope RX 12", "u-he Diva",
  "Les Paul Standard '60s", "Groovebox".
- Nombres propios de bandas/autores citados: "The Beatles".
- La primera palabra tras `:` o `?` (RAE lo permite).

**Nombres de nota musical en español van en MINÚSCULA** (RAE): "si grave", "mi bemol",
"do mayor" — no "Si Grave". Ojo: dentro de un nombre de producto (`EHB1005MS: el si grave…`)
la minúscula es la correcta, pero "SSL BiG SiX" es marca y se respeta.

**Herramienta:** `node temp/audit_es_caps3.js` barre `guides.json` y lista los `title_es`,
`metaDesc_es`, `heading_es` y `q_es` con ≥2 palabras comunes capitalizadas (Title Case real).
Deja fuera a propósito los `pros_es`/`cons_es`, donde cada ítem de la lista empieza con
mayúscula y es correcto. Correrlo SIEMPRE antes de dar por buena una guía nueva o un texto ES.

## ⚠️ FIRST CHECK when page is broken

**Siempre verificar `css/style.min.css` primero.** Si el CSS está corrupto (todo pegado, sin `{}:;,.`), la causa es el bug de PowerShell `$1` al minificar inline. Correr `node _minify_css.js` para regenerarlo. No pierdas tiempo debugueando JS cuando el CSS está roto.

## Known Quick Fixes

### CSS rota (todos los `{}:;` desaparecen)
**Causa:** Minificar CSS con `node -e "..."` en PowerShell expande `$1` a vacío.
**Fix:** Siempre usar `node _minify_css.js` (nunca `node -e "..."` inline en PowerShell):
```js
var fs = require('fs');
var c = fs.readFileSync('css/style.css', 'utf8');
c = c.replace(/\/\*[\s\S]*?\*\//g, '');
c = c.replace(/\s*([{}:;,])\s*/g, '$1');
c = c.replace(/;\}/g, '}');
c = c.replace(/\s+/g, ' ');
c = c.trim();
fs.writeFileSync('css/style.min.css', c);
```

### Versiones desync (`app.min.js?v=` distinto a inline `v=`)
**Causa:** `build-guides.js` setea `app.min.js?v=` content-hash, `update-version.js` lo sobreescribe con random hash.
**Fix:** Correr `build-guides.js` primero, luego `npm run predeploy`. Verificar con:
```
grep -E "app\.min\.js\?v=|style\.min\.css\?v=" index.html
```

### Site roto después de deploy
**Causa:** Cloudflare cachea CSS/JS viejo.
**Fix:** Purgar Cloudflare cache (Speed > Purge Cache > Purge Everything) + hard refresh.

### ✔️ FIJADO: geo-swap UK perdía zZounds en el desplegable (solo 4 tiendas)
**Reportado:** usuario, sesión 06/09/2026. Con VPN USA el primario es zZounds (correcto) y el desplegable muestra las 5 filas. Con VPN UK el primario pasaba a Gear4Music (correcto) pero el desplegable mostraba SOLO 4 filas — faltaba zZounds — hasta un segundo refresh.
**Causa raíz:** `doSwap(T)` en `js/shop-buttons.js` (IIFE `tmgGeoSwap`, plantilla en `temp/gen-shop-buttons.js`): cuando el swap ocurría, (1) ocultaba la fila G4M del desplegable (`zRow.style.display='none'`), (2) eliminaba el botón primario zzounds, y (3) **solo re-añadía la tienda desplazada a la lista si era Amazon** (`curStore === 'amazon'`). Como el primario estático del build es zzounds (timezone del build = USA), nunca se reinsertaba → 4 filas.
**Fix aplicado (06/09/2026):** el bloque de re-inserción ahora es general — tras el swap, si la lista NO contiene `[data-store="<curStore>"]`, se re-inserta la tienda primaria desplazada con su URL/afiliado original, bandera (`SHOP_FLAG`), wordmark (`SHOP_LOGO_TEXT`/`SHOP_LOGO_STYLE`), nota localizada (`dispNotes` ES/EN) y precio (regex `- [moneda]` sobre el innerHTML del primario eliminado). La fila Amazon ahora usa el mismo render que el resto de filas (globeIcon + "(Envío Prime)"). Código en `temp/gen-shop-buttons.js` (regenerar `js/shop-buttons.js` con `node temp/gen-shop-buttons.js`). Verificado: UK→G4M deja zZounds + Amazon + Reverb + Andertons + Music Store (5 filas).

### ✅ REGLA FINAL geo-swap: primario FIJO por zona, NUNCA cambia
**Directiva usuario (06/09/2026):** el primario es fijo por zona y no debe variar jamás tras la asignación: **UK→Gear4Music · USA→zZounds · Europa (países MS)→Music Store · resto de países→Amazon · Plugins→Plugin Boutique siempre**. Si el primario ya es el de la zona, el script no toca nada (idempotente por card en cada render del SPA).

### ✅ CAMBIO 06/09/2026: fuente geolocalización = ipinfo.io PRIMARIA + Cloudflare trace solo de respaldo, SIN early return
**Reportado por el usuario:** con VPN México la home se quedaba clavada en zZounds (con VPN USA era correcto). Dos causas: (1) `quickTarget()` decide por la ZONA HORARIA del OS (el VPN no la cambia) → devolvía `zzounds`; (2) el SPA (`tmgGeoSwap` en `temp/gen-shop-buttons.js` → `js/shop-buttons.js`) tenía un **early return** (`if (q) { applyNow(q); return; }`) que impedía llegar a la resolución por IP → México nunca se detectaba.
**VERIFICACIÓN CLAVE (sesión 06/09/2026):** probado que **`https://1.1.1.1/cdn-cgi/trace` devuelve `loc=US` aun con VPN México** (el anycast de Cloudflare/1.1.1.1 NO atraviesa el túnel del usuario → ve la IP real, no la salida del VPN). En cambio **`ipinfo.io/json` SÍ respetaba el VPN** (con el código viejo las guías cambiaban a Amazon con VPN México; solo tardaba 1-5s). Por eso Cloudflare trace NO puede ser fuente primaria.
**Nuevo flujo (SPA + guías inline idéntico):** 1) `quickTarget()` (timezone) aplica al instante el candidato; 2) la red resuelve SIEMPRE: **ipinfo.io/json como fuente PRIMARIA** (la única comprobada que ve la salida del VPN); 3) si ipinfo falla/no da `country` → **Cloudflare trace** (`1.1.1.1/cdn-cgi/trace`, texto `loc=XX`) como **respaldo**. `applyNow(geoZone(cc))` se ejecuta una sola vez: ipinfo→país→zona (US→zzounds, GB→gear4music, países MS→musicstore, resto→amazon), ignorando `XX`. **Se eliminó el early return del SPA** y todo `localStorage` de zona (`tmgGeoSwap`) para que la resolución de red corra en cada sesión fresca y la zona nunca quede obsoleta (el usuario descartó la memoria en navegador por ese riesgo). timeout 4000ms en ambos llamados. Regenerar `js/shop-buttons.js` con `node temp/gen-shop-buttons.js` y rebuild de guías (`node build-guides.js`) para el bloque inline.
**VEREDICTO FINAL (sesión 06/09/2026):** el usuario confirmó que el sitio estaba CORRECTO todo el tiempo — su "VPN México" no enrutaba el navegador (ipinfo.io/json en el navegador con el VPN activo devolvía `84.252.113.69` Miami US, org Datacamp Limited = salida real del proxy/VPN del equipo; su IP real es Europa). Con egress US, zZounds es lo correcto. Sin cambios de código; si un día el navegador sale por MX, el flujo ipinfo→amazon ya funciona. AGENTES/Soporte: ante un reporte de geo-swap "no cambia", pedir SIEMPRE `https://ipinfo.io/json` abierto en el MISMO navegador (con el VPN activo) antes de tocar código.
**Cómo se cumple en `temp/gen-shop-buttons.js` (regenerar `js/shop-buttons.js`):**
- `applyNow(T)`: si `T === 'none'` pasa a `'amazon'`; si `!T` no hace nada. Sin este mapeo, `doSwap('none')` creaba un primario "Music Store search" (fallback de `targetSearch`, eliminado) reemplazando el bueno. **`applyNow` ya NO fija `window.__tmgGeoResolved`** (fix anti-rebote sesión 06/09/2026, ver abajo).
- `doSwap(T)`: si el store de zona NO existe en el card (`!zRow`) hace `return` puro (nunca crea sustitutos ni muta el desplegable).
- Resolución de red SIEMPRE corre (ya NO hay early return): `quickTarget` (timezone) aplica un candidato instantáneo que luego **afina** la red — **ipinfo.io/json como primaria** (la única fuente comprobada que ve la salida del VPN) e **`1.1.1.1/cdn-cgi/trace` solo de respaldo** — ver regla "CAMBIO 06/09/2026" abajo. Sin `localStorage` de zona.
- El wordmark "Buy at zZounds / Gear4music / Music Store" del nuevo primario usa el **mismo mapa de fuentes que las filas del desplegable** (`SHOP_LOGO_TEXT[T]||T` y `SHOP_LOGO_STYLE[T]||'font-weight:700'` en el SPA; `gText`/`gStyle` locales en las guías inline). Eliminados `storeLabel`/`storeStyles` (SPA) y el `globe` huérfano; `targetSearch` se eliminó (era la fuente del bug `none`→Music Store search).
- **Fix anti-rebote SPA (solo `temp/gen-shop-buttons.js`; las guías inline ya eran correctas):** `window.__tmgGeoResolved` es la zona PEGAJOSA de la sesión y ahora SOLO la red la fija, una única vez, vía `finish(cc)` (trace primario → ipinfo respaldo). Antes `applyNow` la fijaba en CADA aplicada, incluido el candidato transitorio de `quickTarget()` (p.ej. `'zzounds'` cuando el timezone era USA) → si una segunda llamada a `tmgGeoSwap` (re-render de búsqueda en la home) corría ANTES de que la red resolviera, el guard de primera línea `if (window.__tmgGeoResolved)` re-aplicaba el valor transitorio viejo (zZounds) tras el cambio a Amazon → botón flipeaba zZounds→Amazon→zZounds. Ahora `applyNow` solo fija `window.__tmgGeoDone`; `finish()` comprueba `__tmgGeoResolved` antes de aplicar (equivalente al `gres`), `gFallback` aborta si ya está resuelto, y la primera línea solo re-aplica la zona real de red. Sin esto, cualquier candidato instantáneo contaminaba la memoria de sesión.
- **Las guías inline de `build-guides.js` (bloque `<script>` embebido ~1680-1770) fueron portadas a la misma lógica nueva**: mapas locales `gText`/`gStyle` (6 tiendas incl. amazon+reverb), builders de banderas `flagRect`/`gFlag` (ids fijos `flgcGeo`/`flgcGeo2`/`glgGeo`/`glcGeo`), `doSwap` con `!zRow`→return y re-insert GENERAL (`dispNotes` ES/EN + precio), `applyNow` con 'none'→amazon, `quickTarget` + ipinfo `applyNow(t)` siempre, SIN cache read ni return temprano. Antes las guías corrían la versión VIEJA (solo amazon reinsert, targetSearch, cache) → bugs de letras y de primario en guías aunque el SPA estuviera arreglado. Verificado: wordmark swap = wordmark fila, byte-idéntico en los 6 stores (ZZ/G4M/MS/Andertons/Reverb/Amazon) tanto en `js/shop-buttons.js` como en el bloque inline.

## 📏 REGLA FIJA: títulos y meta descriptions NO se cortan en Google (14/10/2026)

Google recorta por **píxeles**, no por caracteres: el `<title>` a los ~580 px y el
snippet a los ~920 px. Un título de 60 caracteres lleno de W y M puede pasar de 580 px,
y uno de 60 con muchos i/l puede no llegar. **Límites del sitio:**

| Campo | Caracteres | Píxeles estimados |
|---|---|---|
| `<title>` | **≤ 60** | ≤ 580 |
| meta description | **≤ 155** | ≤ 920 |

**Reglas adicionales:**
- **El año NUNCA va en el `<title>`** (` (2026)` etc.). El año vive en el JSON-LD
  (`datePublished`) y en la firma de autor. Ya se eliminó el sufijo automático de
  `build-guides.js` (`const titleTag = title;`) — **no reintroducirlo**.
- **Nunca recortar títulos automáticamente.** Cortar a media frase deja basura del tipo
  *"Mejores auriculares cerrados de estudio para grabación y."*. Si un título pasa de 60
  caracteres, **se reescribe a mano** más corto (normalmente quitando el descriptor tras
  los dos puntos: *"X vs Y: Duelo de consolas estándar de la industria"* → *"X vs Y"*).
- Las **descripciones sí se pueden recortar**, siempre en frontera de palabra y respetando
  ambos límites (caracteres y píxeles). **Pero NUNCA a media frase**: cortar por palabras
  deja basura visible en el SERP (`"... Both are heavy —."`, `"... Lee el."`). Si al recortar
  la frase queda colgando, reescribir el cierre a mano. `npm run seo` lo detecta.
- **Ningún conteo de productos en el `<title>` ni en la meta description**
  (REGLA del usuario, 14/10/2026). `"13 Best Budget USB Mics"` obliga a reeditar el título
  cada vez que se añade o quita un producto, y ya se desincronizó en 4 de las 8 guías que lo
  tenían ("6 premium interfaces" con 7 en tabla, "5 subwoofers" con 14, "9 shotgun" con 11).
  En su lugar, un modificador estable: precio (`Under $200`), caso de uso (`for Mixing`),
  tipo de instrumento (`for Bass, Guitar & Keyboards`).

**Auditoría permanente:** `npm run seo` (= `node scripts/seo-audit.js`, exit 1 si falla).
Analiza las 314 páginas generadas (EN + ES), ignora los stubs de redirección y avisa de:
títulos > 60, descripciones > 155, títulos con año, páginas sin `<h1>` y sin meta
description. **Ejecutarlo SIEMPRE después de tocar títulos, descripciones o
`build-guides.js`**, y antes de cada deploy. `--json` para salida legible por máquina.

**También comprueba el contenido de los veredictos** (añadido 14/10/2026):

- **Pro/contra fragmentado**: un pro o contra se partió en dos y la segunda mitad
  quedó como fragmento con espacio o raya inicial (`" it costs more than the Adam T10S"`).
  El render concatena los `<li>` sin separador, así que en la web se lee como una
  frase rota. Se detecta por **espacio/raya inicial**, que es la única señal
  fiable: los detectores por sintaxis y por longitud dan cientos de falsos
  positivos (`"cups isolate you from room noise"` NO está roto).
  **No fusionar el fragmento con el item anterior**: rompería el mínimo de 4 pros + 4 contras.
- **Palabra española en página inglesa**: `"versión"` colado en textos EN (51 casos
  históricos en pros/cons, secciones, FAQ y `featuredSnippet`). En ES es correcta,
  así que solo se mira en páginas EN.

Dos trampas al escribir estas comprobaciones (las cometí):
1. `versi[oó]n` **también casa con "version"** (la `o` sin tilde) — para detectar la
   palabra española hay que buscar solo `versi[ó]n`.
2. `<li>\s*([^<]*)` **se come el espacio inicial** del item y la comprobación nunca
   lo ve. Capturar con `<li>([^<]*)`, sin `\s*`.
   Y los datos del veredicto aparecen **dos veces** en el HTML (en el JSON
   `window.__VPC__` y en el `<li>` renderizado): al probar, inyectar en el `<li>`
   literal, o el `replace` toca el JSON y la prueba no prueba nada.

**Prueba negativa:** `npm run seo` siempre está en verde sobre el sitio ya
arreglado, así que una comprobación puede no disparar y nadie se entera. Al tocar
esta parte del script, **inyectar cada bug a mano en un `<li>` real y comprobar
que sale como `FALLOS`** antes de dar por buena la comprobación.

**El sitemap NO hay que resubmitarlo** para esto: `sitemap.xml` se regenera en cada build
con el `lastmod` del día y ya está declarado en `robots.txt`. Lo que hay que cambiar es el
`<title>` del HTML; luego Googlebot re-rastrea solo.

## ⭐ MANDATORY: Superar a la competencia en cada guía (SEO)

En cada guía que se toque o cree, SIEMPRE:
1. **Verificar la competencia primero** (MusicRadar, Sweetwater, B&H, gearank, SpecDB, etc.): qué specs incluyen en sus tablas, qué productos destacan, qué preguntas responden.
2. **Superarla**: nuestra tabla/guía debe tener más specs verificadas, más precisas, más productos y mejor estructura que el competidor top.
3. **Datos oficiales del fabricante** — NUNCA inventar precios/specs. Buscar spec sheet oficial (Shure/AKG/Neumann/Rode/Sennheiser/EV, etc.).
4. **Tabla de comparación (`productTable`)** debe incluir: Producto, Precio, "Best For", y todas las specs clave que la competencia muestra (tipo, patrón polar, frecuencia, sensibilidad, ruido propio, max SPL, impedancia, + específicas de la categoría: woofer/potencia/memoria/peso, etc.).
5. **Corregir errores factuales** detectados durante la verificación (ej. U 87 Ai Max SPL real = 117 dB, no 128 dB).
6. **Veredictos (`verdictProsCons`): MÍNIMO 4 pros + 4 contras por producto, EN y ES (REGLA FIJA del usuario, 02/10/2026)**. Un veredicto con 1-2 contras se ve pobre frente a la competencia; si un producto parece "perfecto", buscar contras honestos (precio, peso, curva de aprendizaje, ecosistema cerrado, formato, consumo CPU, accesorios aparte).
7. Rebuild + verificar EN/ES + commit + push.

## 💰 REGLA FIJA: URLs + PRECIOS SIEMPRE JUNTOS

**SIEMPRE que se añada o actualice una URL de tienda en `data/products.json`, TAMBIÉN agregar el precio de esa tienda en `TEST_SHOP_BTN` dentro de `build-guides.js`** (y regenerar `js/shop-buttons.js` después). Esto aplica para TODAS las tiendas: zzounds, andertons, musicstore, gear4music, amazon, reverb, pluginboutique.

- Si no se encuentra el precio, agregar la entrada URL SIN precio (el botón mostrará solo el link sin precio) pero INTENTAR encontrar el precio siempre.
- Después de agregar precios, regenerar shop-buttons.js: `node temp/gen-shop-buttons.js`
- Después de todo, reconstruir guides: `node build-guides.js`
- NUNCA olvidar el precio al agregar un link. Esto es una REGLA PERMANENTE.
- **REGLA FIJA del usuario (16/10/2026): producto que ya existe en el catálogo entra a la guía CON todos sus links y precios.** Si el producto que vas a usar en una guía (nueva o existente) ya está en `data/products.json` con tiendas y precios verificados, reutilízalo tal cual: NUNCA crear un duplicado solo-con-PB. Si por algún motivo se crea una entrada nueva para el mismo producto, copiarle TODAS las `stores` y TODOS los `prices` de `TEST_SHOP_BTN` de la entrada existente (ej. Melodyne 1032 heredó las 6 tiendas/precios del 120). Antes de añadir un producto, buscar duplicados por marca+título.

- **REGLA FIJA del usuario (30/09/2026): un precio corregido se aplica a TODAS las guias donde aparezca ese producto.** Cuando corrijas el precio de un producto en cualquier tienda, no dejes el precio viejo en otra pagina: rastrea el mismo producto en todo el corpus y alinea todas sus apariciones (botones en todas las guias EN y ES, tablas `productTable`, FAQ, prosa, `data/deals.json`). Herramienta: `node temp/audit_product_prices.js <ids>` escribe `temp/price_prop_report.txt` con cada mencion del producto y los precios de su ventana; `node temp/summarize_price_report.js` resume precio por producto. Los botones salen de un unico `TEST_SHOP_BTN`, asi que corregir la entrada y regenerar (`node temp/gen-shop-buttons.js` + `node build-guides.js`) ya los propaga a todas las guias; la prosa/tablas/FAQ con precios escritos a mano NO se actualizan solas, hay que editarlas. Distinguir siempre el precio por tienda del canónico de `data/products.json.price` (que es lo que citan los textos): si tras una correccion un texto queda incoherente, avisar al usuario antes de tocarlo.

- **Agotados SIEMPRE enlazan a la URL real del producto (REGLA FIJA del usuario, 18/09/2026)**: en `shopButtonsTest`, `rowUrl` resuelve en este orden: (1) `cfg.urls[k]` SIEMPRE primero — aunque el store esté en `oos` —, (2) `storeHome[k]()` solo para OOS sin URL configurada, (3) URL resuelta / reverb / storeSearch. Un producto agotado o sin precio debe seguir enlazando a la página REAL del producto cuando se conozca (`urls: {store: url}`), NUNCA a la home de la tienda. Ejemplo: G4M Squarewave (id 170) OOS enlaza a `.../G4M-Acoustics-Squarewave-4-Pack/5KYU` en vez de gear4music.com. Editar en build-guides.js y regenerar `node temp/gen-shop-buttons.js`.
- **Reverb SIEMPRE es busqueda del marketplace (REGLA FIJA del usuario, 04/12/2026)**: Reverb es un marketplace de nuevo y usado, NO una tienda con ficha propia. La fila de Reverb (botones de guia y SPA), el Offer de Reverb del JSON-LD y cualquier enlace de Reverb deben apuntar SIEMPRE a `https://reverb.com/marketplace?query=<producto>` (envuelto con Awin `awinmid=67144`), NUNCA a una ficha `/p/<slug>` aunque exista en `stores.reverb` o `urls.reverb`. `getResolvedStores` ignora `stores.reverb` para reverb y genera la busqueda; `rowUrl` y `tmgOffers` hacen lo mismo. Aplicado en build-guides.js, js/app.js, js/app.min.js, build-deals.js y js/shop-buttons.js (regenerar con `node temp/gen-shop-buttons.js`).
- **Separador de miles (REGLA FIJA)**: TODO precio mayor a 999 debe llevar coma de miles tras el d�gito de los miles (ej. `$1,249.00`, `�1,124.00`, `€1,249.00`). NUNCA escribir `$1249.00` o `�1124.00` (sin coma). Aplica a TODOS los precios en TEST_SHOP_BTN, products.json y cualquier precio visible (DLLR, libras, euros). Un precio con 4+ d�gitos directamente tras el s�mbolo de moneda sin coma es un ERROR.
- **Music Store SIEMPRE en euros (�)** � NUNCA en d�lares ($). Music Store es tienda europea (Alemania), todos sus precios son EUR.
- **Music Store SIEMPRE CON IVA (REGLA CAMBIADA por el usuario el 04/09/2026)**: los precios en TEST_SHOP_BTN SIEMPRE se muestran CON IVA incluido (el precio que muestra la tienda de Music Store). NUNCA dividir entre 1.19 ni usar el precio internacional sin IVA. Regla permanente confirmada por el usuario.
- **Gear4Music CON IVA**: los precios de Gear4Music en TEST_SHOP_BTN deben mostrar el precio CON IVA (el precio que muestra la p�gina de G4M, "Price Includes VAT @ 20%"). NO dividir entre 1.20. REGLA CONFIRMADA por el usuario. Ej.: si G4M muestra �495.00 incl. IVA, el bot�n muestra �495.00.
- **Precios descoordinados = probable error**: Si el precio de una tienda es dr�sticamente diferente al de las otras tiendas (ej. �50 vs $299/�259), el precio est� MAL y debe verificarse en la tienda real antes de usarlo. SIEMPRE comparar coherencia entre tiendas.
- **Traducciones literales = probable error**: Evitar traducciones word-for-word del ingl�s que suenan raras en espa�ol. Ejemplos: "grabar a un DAW" ? "grabar en un DAW", "via USB" ? "v�a USB", "grabacion" ? "grabaci�n" (con tilde), "tambien" ? "tambi�n" (con tilde). Revisar que el texto suene natural en espa�ol, no como una traducci�n literal del ingl�s.
- **ES natural SIEMPRE + SIN conteos de productos (REGLA FIJA del usuario, 03/10/2026)**: todo texto ES debe sonar escrito por un nativo, NUNCA traducci�n literal (ej. "punto justo" por "sweet spot" ? "punto ideal"; "resolver eventos" ? "cubrir eventos"; "atr�s" ? "en el panel trasero"; "caballos de batalla" prohibido). Los intros NO mencionan cantidades de productos ("Doce bajos", "nine top models", "nueve modelos") en NING�N idioma: decir la categor�a ("Bajos de 5 cuerdas en 3 gamas", "los modelos m�s destacados"), nunca el n�mero.
- **"IA" SIEMPRE en mayúsculas**: En español, "Inteligencia Artificial" se abrevia "IA" (ambas mayúsculas). NUNCA "iA". Aplica a títulos, headings, y contenido ES.
- **Headings de sección ÚNICOS por producto, NUNCA plantilla (REGLA FIJA del usuario, 07/10/2026)**: prohibido repetir la misma fórmula en todas las secciones de una guía (ej. "Is the X the Best Pedal for Your Pedalboard?" ×8). Cada `heading`/`heading_es` debe ser propio del producto y su ángulo (ej. "Knobs Instead of Menus: The ME-90 Way", "Clone Your Amp: Is the Quad Cortex the Future?"). Aplica a guías nuevas y a cualquier guía que se toque.
- **Deploy a la web**: SIEMPRE usar `node temp/deploy.js "mensaje"` para todos los deploys. Este script hace: rebuild guides ? regenerate shop-buttons.js ? update cache hash ? git commit ? push ? trigger deploy. NUNCA hacer pasos manuales por separado.
- **Proxy rules para scraping**: Si un sitio bloquea requests (403, timeout, captcha), usar proxy SOCKS5/HOSTAL. Activar con: `GLOBAL_AGENT_HTTP_PROXY=socks5://user:pass@host:port node script.js`. Variables de entorno: `GLOBAL_AGENT_HTTP_PROXY`, `GLOBAL_AGENT_HTTPS_PROXY`, `GLOBAL_AGENT_NO_PROXY`. Paquete: `global-agent` (inyectar `bootstrap` al inicio del script).
- **Plugin Boutique free gift**: TODAS las gu�as de categor�a `plugins` SIEMPRE deben incluir la secci�n "regalo gratis" al final de la conclusi�n (EN + ES) con link de afiliado `?a_aid=6a01e859cbe1a`. Template: `<span style="color:#f59e0b;font-size:13px">Ciertas compras en Plugin Boutique incluyen un regalo gratis � elige entre una selecci�n seg�n tu nivel de gasto <a href="https://www.pluginboutique.com/articles/2073?a_aid=6a01e859cbe1a" target="_blank" rel="noopener noreferrer">M�s informaci�n</a></span>`.

## ?? Pendiente para ma�ana
- ~~**Mogami Gold Studio XLR Cable (id 167) — Math Store precio + Andertons URL**~~: HECHO (18/09/2026, commit `220f36029a`). Entrada final: `167: {prices:{amazon:"$53.95",zzounds:"$65.95",gear4music:"£44.99",musicstore:"€45.00"},urls:{andertons:"https://www.andertons.co.uk/mogami-2534-quad-neglex-3m-xlrf-xlrm-mic-cable-neutrik-black-gold-xlr/?search_query=Mogami%20%20xlr"},oos:["andertons"]}`. Verificado en vivo (studio-furniture_es + starter-studio + shop-buttons.js). El wrapAndertons doble-codifica el `%20` del query (`?u=` + encodeURIComponent) y la red de afiliados lo decodifica vía 302 — el enlace sigue abriendo la búsqueda correcta.
- **Auditor�a de traducciones ES literales**: HECHO (18/09/2026, commit `99fbf82b1e`). Script reutilizable `temp/es_audit.js` barre guides.json + build-guides.js + products.json (desc_es/title_es) con las palabras sin tilde (grabacion/tambien/conexion/opcion/informacion/solucion/version/condicion/razon/funcion/aplicacion/configuracion/seleccion/descripcion/microfono/cancelacion), `via` sin tilde, prep. "a un <DAW/Mac/iPad>" y "es el mejor para". Resultado: 3 arreglos reales — guides.json: "Precio alto de para Suite"→"**de la Suite**" (ableton-vs-logic cons) y "bloques de **efectosim**ultáneos"→"efectos simultáneos" (best-amp-modelers GX-1 sección); build-guides.js: FAQ a_es "es el mejor para música electrónica"→"**es ideal para**" (bloque `daw:` sin render, queda correcto igualmente). Los otros hits eran falsos positivos: `version` (cache-buster técnico `?v=`/version.txt/`<?xml version`), "via EQ" (texto EN), "a un iPhone" (prep. correcta en "conectar a un iPhone"). **Barrido total limpio** (0 hits genuinos restantes). Verificado en vivo: ableton-vs-logic_es.html con "Precio alto de la Suite".
- **Gu�a DI Box (category: accessories)**: 7 productos (Radial J48 MK2, Rupert Neve RNDI, Tech 21 SansAmp Bass Driver DI v2, Radial ProD2, Walrus Audio Canvas Mono, Whirlwind IMP 2, LR Baggs Para Acoustic DI). Tabla por instrumento, regla "Los opuestos se atraen" (Activa/Pasiva), fotos Gear4Music, FAQs humanas, pros/cons reales. Investigar precios y URLs verificadas.
- **VS Radial J48 vs Rupert Neve RNDI (category: accessories)**: Transparencia vs Color Arm�nico. Tabla comparativa agresiva, �ngulos de venta por modelo (J48 = headroom vivo, RNDI = saturaci�n arm�nica estudio), veredicto tajante. Fotos Gear4Music, FAQs humanas, specs verificadas del fabricante.

- ~~**Contenido JBL EON712 (id 493) en `budget-pa-systems`**~~: HECHO (commit `ae55151ae2`). Tabla completa (columna 1300W/127dB/100°x60°), veredicto pros/cons, conclusión EN+ES, featuredProducts.
- **JBL JRX212 Passive Stage Monitor (id 498) en `stage-wedges`**: HECHO (commit `f158260163`). Añadido columna de tabla (250W cont/1000W pico, 128 dB, 90°x50°), veredicto pros/cons EN+ES, sección propia, FAQ, conclusión/veredicto, featuredProducts; img cambiada de zZounds a G4M (`r2.gear4music.com/media/28/286741/1200/preview.jpg`). NOTA: la guía es de cuñas "Powered" pero el JRX212 es PASIVO — se añadió como opción para bandas con rack de amplificación.

## 🖼️ REGLA FIJA: Añadir productos al catálogo (`data/products.json`)

**SIEMPRE que se añada un producto nuevo al catálogo, seguir este orden exacto (NO repetírselo al usuario):**

1. **Buscar la imagen PRIMERO en Gear4Music** (patrón `https://r2.gear4music.com/media/.../1200/preview.jpg`). Sacar la URL del `og:image` de la página del producto en gear4music.com. Usar la imagen de Amazon SOLO si Gear4Music no tiene el producto.
2. **Buscar los links de tiendas con el método Google**: buscar en Google el nombre del producto + el nombre de la tienda (ej. `Rode NT1 Signature zzounds`, `Rode NT1 Signature gear4music`, `Rode NT1 Signature amazon`). Verificar que la URL es la página real del producto (no una búsqueda genérica).
3. **Tiendas a completar cuando existan**: `gear4music`, `amazon`, `zzounds` (patrón `https://www.zzounds.com/a--925521/item--<CODE>`), `andertons` (patrón `https://www.andertons.co.uk/<slug>/`), `musicstore`, `reverb`. Solo incluir las que tengan el producto verificado.
4. **NUNCA inventar URLs ni ASINs** — todas deben salir de la búsqueda real (método del punto 2).
5. Precio y specs siempre verificados con datos reales de la tienda/fabricante (regla de la sección SEO).

## 🎧 REGLA FIJA: Productos y guías Hollyland / SOLIDCOM

Los productos Hollyland (ids **504–511**) NO están en Gear4Music, Reverb, Andertons, Music Store ni zZounds: son exclusivos del marketplace de Hollyland (con affiliate awin) + Amazon. **No buscar imagen en G4M** para ellos:

- **Imagen**: usar siempre el CDN propio de Hollyland (`https://store.hollyland.com/cdn/shop/files/...png`), no r2.gear4music.com.
- **Store URLs**: para Hollyland usar solo `hollyland` (eu/us/uk con links awin `https://www.awin1.com/cread.php?uls=...`) y `amazon`. En `data/products.json` estos productos deben llevar `"excludeStores":["gear4music","reverb","andertons","musicstore","zzounds"]` (ver `excludeStores` en build-guides.js y los helpers runtime de `js/shop-buttons.js`).
- **Precios en stunner (TEST_SHOP_BTN)**: los productos Hollyland llevan triple de divisas holly `eu/us/uk` + `amazon`; el JSON-LD de sus guías usa los precios EUR del marketplace holly (ej. C1 €3,455 / C1 Pro €4,089 / SE PRO €1,332 vía awin eu.hollyland.com).
- **Categoría de guía**: las guías de intercomunicación usan `category:"live_sound"`; los productos siguen en su categoría normal de productos.
- **Guías ya hechas (referencia)**: `wireless-lapel-mics` (504–507), `best-mic-for-podcasting` (508 MELO P1), `wireless-intercom-systems` (509–511).
- **Deploy**: tras tocar `build-guides.js`/`data/products.json`/`data/guides.json` correr en orden: `node temp/gen-shop-buttons.js` → `node build-guides.js` → `node temp/deploy.js "<mensaje>"`.

## 🎯 Ofertas (deals.html / deals_es.html) — AUTOMÁTICO (cron)

La página de Ofertas ahora se actualiza **sola** vía GitHub Actions:
- **`auto-deals.js`**: aprende precios reales de Andertons (JSON-LD `Product.offers.price`) para los 147 productos con link de Andertons en `data/products.json`. Mantiene historial en `data/price-history.json` (baseline = primera visita). Cuando el precio baja ≥5% del `normal`, crea la oferta (`price` real, `old_price` = precio normal anterior, badge "Save £X/Ahorra £X"); cuando vuelve a precio normal, la **elimina automáticamente**. Después corre `build-deals.js` y genera `deals.html` (EN) + `deals_es.html` (ES).
- **`.github/workflows/auto-deals.yml`**: cron 4×/día (UTC 1,7,13,19 + `workflow_dispatch`). Corre `node auto-deals.js`, commitea y pushea los cambios con el token `GITHUB_TOKEN`. El push dispara el purge de Cloudflare (`purge-cache.yml`).
- **`data/manual-deals.json`**: ofertas verificadas a mano por el bot en sesión (búsqueda web real en las tiendas). Se fusionan en cada corrida y NO se sobrescriben. Para añadir/quitar una oferta manual, editar este archivo y correr `node auto-deals.js` (o esperar el cron).

**Reglas (NO QUEBRANTAR):**
- `auto-deals.js` NUNCA inventa precios: solo lee lo que devuelve la tienda (Andertons JSON-LD). Las rebajas detectadas son caídas reales de precio observadas en el tiempo. La primera corrida no genera ofertas auto (baseline = precio actual); las detecta en corridas siguientes.
- Las tiendas que dan 403 a bots (Sweetwater, Gear4Music, Music Store, Reverb, B&H) NO se scrapean; si un día Andertons da 403, el bot conserva `data/deals.json` anterior (el workflow usa `git add -A` solo si hay cambios reales).
- `data/manual-deals.json` solo con precios verificados reales vistos en las tiendas (regla del sitio: nunca inventar precios/descuentos).
- `data/price-history.json` es la memoria del bot; se versiona en el repo para que el historial persista entre corridas.

**Chequeo manual:** `node auto-deals.js` → verifica en `deals.html`/`deals_es.html`: header completo + `bg-hero` + botón azul `guide-back-btn` + cuadrícula + precio original tachado (`text-decoration: line-through`) + iconos de las 7 tiendas + hreflang/canonical por idioma.

**REGLA FIJA del usuario (11/10/2026): rondas de ofertas cubren las 7 tiendas.** En cada ronda de caza de ofertas para Telegram (sesión manual con búsqueda web real), buscar rebajas en **Andertons, Plugin Boutique, zZounds, Music Store, Gear4Music, Amazon y Reverb** — NO solo Andertons/PB. `telegram-deals.js` ya acepta las 7 (`parseDeal` + moneda inferida del mensaje); basta publicar `Título + Tienda + Was: £X -> Now: £Y + Buy here` y el cron lo importa solo.
**Formato de oferta Plugin Boutique (usuario 11/10/2026):** `nombre + rating + precio sale + precio lista + "X% off until <fecha>"` (ej. RC-20: 4.8, €29.25, €99.83, 70% off until Oct 16). OJO GEO: PB muestra divisas por región (EUR €29.25 vs USD $29) — una oferta puede estar viva en EUR y no en USD; verificar cifra EUR.
**Caducidad automática Telegram (idea del usuario):** la oferta de Telegram vive mientras el canal la repostee; si lleva 2+ días sin aparecer (`last_seen`), se borra sola. `BLOCKLIST` en `telegram-deals.js` para lo que el usuario quite a mano (no resucita aunque se siga posteando).
**REGLA FIJA (11/10/2026): ofertas solo del producto EXACTO del catálogo.** Nada de variantes (color/acabado/pack distinto): la oferta debe usar la misma URL de tienda que `products.json` (mismo `art-`/`siid`/ASIN). Si la oferta es de otra variante, NO se publica.
**Formato de oferta zZounds (confirmado por el usuario 11/10/2026):** sus fichas muestran `Was $X` + precio + (a veces) `Save $Y`. En rondas con mis herramientas (webfetch SÍ lee zzounds aunque curl/Node dan 403) buscar ese `Was $`; el scraper del cron sigue sin poder con ellos. OJO: sus promos traen fecha de fin ("ends Apr 30 / Aug 31") — verificar que siga vigente, la mayoría que se ve en el índice ya caducó.
**PROHIBIDO corroborar con otras tiendas (usuario 11/10/2026):** la oferta zZounds SOLO vale si el `Was $` está en NUESTRA URL exacta del catálogo (`products.json` → `stores.zzounds`). Nada de Guitar Center/Sweetwater/email-tuna como prueba.
**Was-pattern obligatorio (11/10/2026, tras 17 falsos positivos):** el `Was $` solo vale en contexto BUY BOX (`Was $X … $Y … Add to Cart` en el mismo snippet). Banners promo, carruseles, variantes open-box/otro color y precios de categoría NO cuentan.

## 📦 FOTOS DE PRODUCTO GUARDADAS EN EL REPO (20/10/2026)

Las fotos de las guías **ya no se enlazan** a la tienda de origen: se descargan y se guardan en
`img/products/<md5(url)[:10]>.webp` (máx. 1200 px de lado, WebP q88). Si la tienda borra la foto,
la bloquea o cierra, la guía se ve igual.

- `data/products.json` → `img` y `data/guides.json` → `image` usan rutas locales (`img/products/...`).
- `temp/scan_images.js` genera `temp/img_manifest.json` (URLs únicas de productos y guías).
- `temp/migrate_images.py` descarga cada URL (reutiliza `temp/cut_cache` si ya estaba) y escribe
  `temp/img_map.json`. Es idempotente: salta las que ya existen.
- `temp/apply_local_images.js` sustituye las URLs por las rutas locales en los dos JSON (solo reemplazo
  de texto, no reformatea). Los fallos quedan en `temp/img_failed.json`.
- `node temp/check_local_imgs.js` verifica que toda foto referenciada existe; `temp/list_missing_imgs.js`
  lista lo que siga apuntando a una web externa.
- **Ofertas (`deals.html`)**: mismas fotos guardadas. `data/deals.json` y `data/manual-deals.json` usan
  rutas `img/products/...`; el mapa URL→archivo vive en `data/deals-images.json`. `auto-deals.js` guarda
  sola cualquier foto externa nueva (por `product_id` o descargándola) y `build-deals.js` resuelve por el
  mapa como respaldo. Para localizar a mano: `python temp/localize_deal_images.py` +
  `node temp/apply_deal_images.js`.
- Producto nuevo: añadir su URL al manifiesto, `python temp/migrate_images.py`, `node temp/apply_local_images.js`
  y desplegar. El deploy **no** descarga fotos.
- 20/10/2026: 632 fotos guardadas (49 MB). Pendientes 3 de zZounds (`cf1.zzounds.com` responde 403 a
  nuestro servidor): Audio-Technica AT875R (id 358), Sennheiser MKH 50-P48 (id 360) y Keeley Caverns V2
  (id 595). Cuando el usuario envíe esos archivos, guardarlos como `img/products/<md5(url)>.webp` y
  apuntar el `img` del producto ahí.

## 🖼️ RECORTES DE PRODUCTO — **DESACTIVADOS** (20/10/2026)

> ⛔ **ESTADO ACTUAL: DESACTIVADO.** El 20/10/2026 el usuario pidió volver atrás: las guías usan
> otra vez la **foto original del producto sobre su fondo blanco**, tal y como estaban antes.
> Interruptores: `CUTOUTS_ENABLED = false` en `build-guides.js` y `CUTOUTS_PIPELINE = false` en
> `temp/deploy.js`. Con eso no se emiten clases `--cutout` ni `src` a `/img/cut/`, y el CSS
> específico de recortes queda inerte (se conserva para poder reactivarlo).
> **No reactivar sin que el usuario lo pida expresamente.**

Lo que sigue documenta el sistema tal como estaba cuando estaba activo (por si se vuelve a usar).

Se aplica a los **tres** sitios donde aparece la foto dentro de una guía:

| Sitio | Clase | Estilo |
|---|---|---|
| Portada de la guía (hero 21:9) | `guide-detail-img--cutout` | `object-fit:contain`, padding 6px (la foto casi toca arriba y abajo), fondo `rgba(255,255,255,.28)` |
| Miniaturas 120×120 de cada sección | `guide-section-img--cutout` | `contain`, padding 6px, fondo `rgba(255,255,255,.28)` |
| Cards de "What Products Are in This Guide?" | `guide-product-card--cutout` + `guide-product-card-img--cutout` | `contain`, padding 10px, card y tile translúcidas |
| Lightbox (foto en grande) | selector `#lightbox img[src*="/img/cut/"]` | fondo gris, **border-radius 14px** como las cards |

### Cómo se genera (NO hacerlo a mano)

1. `node temp/gen_cut_manifest.js` — junta las URLs únicas de `products.json` + `guides.json` en `temp/cut_manifest.json`.
2. `python temp/cut_all_images.py` — descarga, recorta y guarda `img/cut/<md5>.webp` (800 px, q90). Es **idempotente**: reutiliza lo ya recortado. `--force` para reprocesar.
3. `node temp/apply_cut_results.js` — escribe `data/cut-images.json` (URL -> WebP). `build-guides.js` lo lee con `cutFor()` y aplica las clases solo cuando existe el recorte.

**`temp/deploy.js`** ejecutaba estos 3 pasos automáticamente antes de reconstruir (hoy está
desactivado con `CUTOUTS_PIPELINE = false`; si se reactiva, al añadir un producto nuevo el deploy
normal ya lo recorta).

### Algoritmo (rembg + filtro de fondo blanco)

1. **Filtro**: flood fill de blanco (`r,g,b >= 236`) desde los bordes sobre una miniatura de 320 px.
   Si el blanco de estudio conectado al borde es **< 15%**, la imagen no es una foto de producto
   sobre blanco (estilo de vida, fondo de color, escenario) y **no se toca**.
2. **Recorte**: `rembg` con el modelo **`isnet-general-use`** (`post_process_mask=True`). Da máscara
   con bordes suaves, sin halo y elimina sombras/reflejos, incluida la banda blanca que quedaba
   bajo la base del altavoz con el método anterior de flood fill.
3. **Aire**: se recorta el margen transparente sobrante al contenido + 2.5 %, para que el producto
   llene la tarjeta de forma uniforme (antes las fotos con mucho margen se veían pequeñas).
4. **Salida**: WebP 800 px, calidad 90, con alfa.
5. **Controles de calidad** (si falla, se descarta el recorte y queda el JPEG original):
   opacos entre 4 % y 95 %, centro con producto (`center > 5 %`) y halo de píxeles claros en el
   borde `< 35 %` (solo descarta casos extremos: un borde casi blanco suele significar que el
   modelo no separó el producto).

### Lista negra manual (`data/cut-blacklist.json`)

Fotos cuyo recorte sale mal por culpa de la **foto original**, no del algoritmo (un objeto blanco
pegado al producto, una etiqueta de texto, una captura de pantalla). Es un array de trozos de URL;
`temp/apply_cut_results.js` los ignora y esas fotos se quedan con su imagen original.

- Tras el primer barrido (573 recortes) quedaron 5 casos: `media/96/968869` y `media/65/658310`
  (mancha blanca sobre el altavoz/micro), `media/44/444706` (etiqueta de texto), `media/91/914093`
  (captura de una web) y `51Id1KNebzL` (imagen de catálogo, no de producto).
- Para revisar el conjunto: `python temp/review_cuts.py` genera `temp/cut_flagged.png` con las
  imágenes marcadas (opacos < 8 %, halo > 15 %, banda inferior > 10 %).

### Seguridad (imágenes que NO se recortan)

- fondo no blanco (fotos de estilo de vida, conciertos, productos en contexto);
- el modelo no detecta nada (`opaque < 4 %`) o no recorta nada (`opaque > 95 %`);
- el centro queda vacío o el borde conserva un halo claro anómalo.

Esas imágenes siguen funcionando igual: sin clase `--cutout`, con `object-fit:cover` y su fondo
propio. Nunca se rompe una card por no tener recorte.

### Al añadir un producto o una guía nueva

- Solo hay que añadir el producto a `data/products.json` (con `img` de Gear4Music) y a la guía; el
  deploy recorta y aplica el estilo solo.
- Si el producto es **blanco sobre fondo blanco** y el recorte automático lo descarta, revisar la
  imagen a mano: es el único caso donde hace falta una foto con más contraste.
- El resto del sitio (home, deals) sigue usando las fotos originales; esta regla es de las guías.


## Gu�a Build

Nunca editar guides/.html a mano, se regeneran. Los cambios van en build-guides.js o data/.json. Tras cambiar overrides.css, subir OVERRIDES_VERSION y regenerar.


- **SESION best-instrument-mics ES+EN (04/12/2026, deploys c1601be988 + 56aac5b266)**: guia de micros de instrumentos corregida en AMBOS idiomas (regla: SIEMPRE EN+ES juntos). ES: frases rotas completadas (la zona alta x3, una zona alta realmente de alta resolucion DPA, esa zona alta redonda y abierta SM57); caps de modelos en headings (Royer R-121, D6, el KM 184 y el OC818, MD 421 Kompakt, DPA 4099 CORE, Coles 4038); calcos: cab->pantalla, amplifiers->pantallas, Microfonar->El micro de pantalla ideal, mas caliente->mas de salida, aprieta el sangrado->reduce la diafonia, EC->EQ, cocinado de origen->moldeado de fabrica, rozamiento->complicaciones, precio de insignia->gama alta, tarolas->cajas, tomos->toms, tambores(horns)->metales, una Coles/Royer->un Coles/un Royer, la Neumann->el Neumann, clip-on->micro de pinza, practicidad->comodidad, retroalimentacion->acoples, prima->sobreprecio, pantallas de escenario->cunas; precios ES formato 1.499 USD / 100 USD con espacio (EN mantiene dollar1,499); S7-S10 (e906/M201/D6/Beta52A) reescritas enteras EN+ES; EN fixes paralelos: work on their feet not on stands, S14 small-diaphragm condenser, S20 SM58's cardioid, e 604/e 906 unificado en S5/S6; tabla ES: del BBC->de la BBC, patrones polares minuscula, N/A->N/D, Tono ribbon->Tono de cinta, Cab de bajo->Pantalla de bajo, redoblante->caja, en vivo->en directo (solo esta guia), decimales con coma (1,6 mV), boost->realce; desc_es 155 chars sin elipsis; FAQ: perfora->pega, KM-184->KM 184, mics->micros, key3_es Golpe de baja->Golpe de bombo moderno y contundente. MISMOS calcos corpus-wide: stage-mics(5), best-mic-for-guitar-amps(2), best-interface, best-headphones, best-live-subwoofers, dt770-vs-dt990(4), m50x-vs-mdr7506, sm57-vs-sm58(3), tracking-headphones(5: sangrado->diafonia + precio de insignia->gama alta M40x estandar), best-parlor-guitars, best-ribbon-mics, premium-interfaces, sm57-vs-md421 (fuga->diafonia); products 5/51/206 (frase rota su suave y abierta gama alta->su zona alta suave y abierta)/211(tarola)/214(tomo)/215(bestFor clip-on)/226/636; best-headphones featuredSnippet EN+ES truncado impressive.../detal... completado + el referencia->la referencia + title_es Monitoreo->grabacion. Verificado en vivo ES+EN. NOTA: 'en vivo' y 'monitoreo' existen en ~85 guias (validos RAE/LatAm) NO barridos; decidir con el usuario si se quiere en directo/monitorizacion global.

- **SESION best-microphone ES+EN (04/12/2026, deploy b15bfc86b3)**: guia 'Mejor microfono para voces y grabacion casera' corregida en AMBOS idiomas. Frases rotas: veredicto AT2020 'El condensador de que recomiendan'->'de entrada que recomiendan', NT1 Signature 'uno de los condensadores de diafragma.'->'...de diafragma grande mas silenciosos del mercado'; ficha SM7dB el truncado del card venia del word-cap de cardDesc (~46 palabras, cardClauseCut corta en coma): desc_es y desc EN reescritas mas cortas para que la ultima frase entre ENTERA (patron: si un card corta a media frase, acortar la desc, no tocar build-guides). Calcos: Todoterano->Todoterreno, Float de 32 bits->Coma flotante de 32 bits (+ punto flotante prod 3), ribbon->cinta (heading+body S2 ES), icono (sin tilde, corpus: best-parlor-guitars + prod 352 + verdict 321), setups->montajes, 'en transmision'->'en broadcast', retumbes->retumbo, 'a los como este'->'a los buques insignia como este', 'Construccion y tolerancias pensado'->pensadas, 5ta->5.a Generacion, 'menus que dominar'->'menus que hay que dominar', 'precio insignia ~USD1.299'->'Precio de gama alta (~USD1,299)'; EN: 'Neumann most affordable'->Neumann's (verdict + starter-studio + prod 674), 'SM57 handles'->handle, 'SM57 vsM58'->'SM57 vs SM58' (tambien best-mic-for-guitar-amps). Unidades espaciadas corpus parcial: 20Hz-20kHz->20 Hz-20 kHz, XdB->X dB, 4dBA->4 dBA, 48V->48 V, 16mm/17mm->16/17 mm, 2.5um->2.5 um, dB-A->dBA (19 fichas facts + at2020-vs-p120 8x + tablas 23 dB/20 dB->dBA), N/A(pasivo)->N/D, sensibilidad ES con coma decimal (1,8/14,1/16,7/27,4/1,1 mV/Pa) y '+ preamp'->'con previo integrado'; decimales ES en tabla di-box tambien. FAQ: 'es la mejor opcion primera compra'->'es la mejor primera compra', rayas->dos puntos en a1/a3 ES, title_es 'para Musicos' minuscula + espacios finales quitados, text_en/es '...' finales completados (campo NO renderizado, igual que best-headphones). di-box: 33 tokens de unidades pegadas (20Hz, -15dB, 250g, ±1dB, 18.5kHz) EN+ES. Tabla best-microphone: patrones polares en minuscula. Verificado en vivo ES+EN. NOTA: AUDITORIA PENDIENTE de unidades pegadas (XdB/XXHz) en el resto del corpus - mismo patron probable en mas guias; preparar barrido con regex por guia cuando el usuario lo pida.

- **SESION best-ribbon-mics ES+EN (04/12/2026, deploy 95e0f6d7a9)**: guia 'Mejores microfonos de cinta para estudio' corregida en AMBOS idiomas. Frases rotas: conclusion 'su suave y abierta y su rica'->'su zona alta suave y abierta y sus graves ricos', S8 R-121 'uniendo suave y abierta con registro grave rico'->'uniendo una zona alta suave y abierta con un registro grave rico', veredicto R-121 ES le faltaba la clausula de EN (anhadida), Coles 'overheads de bateria, metales.'->'los aereos de bateria, metales y cuerdas'; intro ES punto final + raya->dos puntos. GENERO: la Royer/la Beyerdynamic/la Coles/la sE/la MXL->el (mic masculino), Muy cara/Pesada/Construida/Cara->caro/pesado/construido/caro, 'pensada para cajas de guitarra, indulgente al colocarla'->'pensado para pantallas de guitarra, indulgente al colocarlo'. CALCOS: ribbon->cinta (heading S0/S1/S2/S3/S4 + todo el cuerpo + FAQ faq_q1..a4_es que viven en campos planos del guide, NO en x.faq - ojo), overheads->aereos, shock mount->suspension antichoque, phantom power->alimentacion phantom, amps->amplificadores, cabinas->pantallas, tubos->valvulas, la filtracion->la diafonia, SPLs->niveles SPL, hermosamente->de maravilla, setups. GRAMATICA: 'domina'->'doma' (S4, singular correcto) y 'domina'->'doman' (S2, sujeto plural reescrito), 'ayuda aislar'->'ayuda a aislar', 'atenua'->'se atenua', 'No ideal'->'No es ideal', 'Maneja SPLs'. UNIDADES: 20Hz-20kHz/30Hz-15kHz/40Hz-18kHz->espaciados, 48V->48 V (veredicto, secciones, FAQ, tabla Type EN+ES, verdictProsCons EN), 2-6 pulgadas->5-15 cm (ES; EN queda inches). EN fixes paralelos: 'smooth smooth' x2 (S0/S3), 'meaning consider'->'meaning you should consider', 'As active ribbon mic'->'As an active ribbon mic', 'rejection the sides'->'rejection at the sides', 'mixes sit perfectly'->'sits perfectly in a mix', 'top-end tames'->'top end tame', 'lessdusky'->'less dusky', 'lumen Dato'->'extra spaciousness' (EN corrupto), 48V phantom. DATOS: M 160 Max SPL 125 dB NO es oficial (ficha beyer 09/23 no publica max SPL, VintageKing N/A) -> tabla 'Not published/No publicado oficialmente' + fact 'Not published' + nueva entrada QF_ES_MAP en build-guides.js ('Not published'->'No publicado'); S6 EN/ES reescrito. Tabla ES: Best For capitalizados con dos puntos, Tipo Ribbon->Cinta, 'el ribbon que mas usan'->'la cinta en la que mas confian'. ATENCION checker en vivo: concatenar Buffers antes de toString o los multibyte partidos entre chunks rompen los matches con acentos (falsos FAIL).

- **SESION best-daw-for-beginners ES+EN (04/12/2026, deploy 426d6a6996)**: contradicciones internas unificadas + FAQ nueva. ABLETON: tarjetas/veredicto/tabla decian Live 12 Intro pero S1 hablaba de Standard con Max for Live -> S1 reescrita a Intro (heading EN+ES, 'Live 12 Intro incluye los instrumentos y efectos esenciales, y pasar mas adelante a Standard anhade Max for Live y una biblioteca mucho mayor sin cambiar de flujo'), tabla Standout 'Session View, Max for Live'->'Session View, warping engine / motor de Warp' (Intro NO tiene Max for Live, cons #0 correcta). CUBASE: verificado con tabla oficial Steinberg (Elements 16 NO incluye VariAudio; Pro/Artist si) -> los cons eran correctos y S7 era la erronea; S7 reescrita EN+ES (Key Editor+Chord Pads+MIDI Strum, sin VariAudio, 'la correccion tonal VariAudio queda reservada a Artist y Pro, afinar voces pasa por plugins de terceros'), prueba 30->60 dias (S7 EN+ES; tabla ya decia 60; la fuente japonesa DTM TIMES dice 30 dias pero el usuario manda 60 en su FAQ, seguir al usuario). TYPOS EN: 'hundreds or extensive time'->'hundreds of hours', falta punto tras enlace 'live performance</a>.', 'less tha single pro plugin'->'less than a single pro plugin'. FAQ NUEVA (faq_q6/a6 EN+ES en featuredSnippet - el builder renderiza hasta 8 y filtra por existencia): DAWs gratis GarageBand/BandLab/Waveform Free + pruebas extendidas (Ableton y Logic 90 dias, Cubase Elements 60, FL ilimitada sin reabrir proyectos). featuredProducts aun contiene 2002 (Cubase Elements 15, inerte: el builder renderiza solo 6 cards, 0 duplicado visible). RESPUESTA 'repeticion de bloques': cierto que cada DAW sale 3 veces (pros/cons del veredicto + seccion editorial + ficha de tienda) pero es la estructura estandar del sitio; los textos de cards (products.json desc) son cortos y orientados a tienda, NO copias de las secciones - sin accion. Verificado en vivo EN+ES.

- **SESION best-synth-vsts ES+EN (04/12/2026, deploy 78a15ceb2c)**: datos falsos corregidos: 'No (built-in) preset browser' en Pigments 7 y Phase Plant era FALSO (ambos tienen navegadores excelentes) -> EN 'Can feel overwhelming with too many modulation tabs' / 'Requires buying Snapin bundles separately for full potential', ES 'Puede abrumar con tantas pestañas de modulación' / 'Requiere comprar packs de snapins aparte para sacarle todo el partido'. PROMESA DE PRECIOS: el usuario decidió SIN precios ni en intro ni en tabla -> intro EN 'what each one does best, what it costs, and who' -> 'what each one does best and who', ES 'qué hace cada uno, cuánto cuesta y quién' -> 'qué hace cada uno y quién' (se llegó a añadir fila Price a la tabla y se deshizo por orden del usuario). CONCLUSIÓN ampliada a 3 perfiles (Diva calidez analógica / Pigments 7 todoterreno visual / Phase Plant modular) EN+ES con spans product-name (corrige de paso el género 'La recomendaría'). FAQ NUEVA (faq array, item 5): 'Why isn't Xfer Serum on this list?' + Vital como alternativa gratuita, EN+ES (builder renderiza array x.faq completo; la guia tiene 8 FAQs ahora). ES: 'sonidos aggression'->'agresivos' (veredicto + prod 1006 desc_es), 'Puedes dibujaciones rítmicas'->'Puedes dibujar modulaciones rítmicas', 'la la mejor'->'la mejor' (FAQ 3), calcos: 'se siente anticuada'->'resulta anticuada' (+EN feels dated->looks dated), 'patio de juegos semimodular'->'entorno semimodular con infinitas posibilidades', 'aprendes síntesis haciendo'->'practicando', 'divididos por velocidad'->'por intensidad de pulsación (velocity)', 'navegar menús'->'navegar por los menús', 'Construido para tracks a escala de festival'->'Pensado para temas a escala de festival' (+S3 body tracks->temas), 'el CPU...es voraz'->'la CPU: consume muchos recursos', 'lo que lo convierte en el preferido para'->'y por eso es el favorito del techno, del house y de', 'desde escalera clásica, peine y formante'->'desde filtros ladder clásicos hasta filtros comb y formantes', 'que el Massive original siempre careció'->'de lo que...careció', 'Galardonado para'->'Galardonado por su'. Verificado en vivo EN+ES.

- **SESION beginner-bass-guitars ES+EN (04/12/2026, deploy e8ddcf8d36)**: contradicciones de maderas unificadas con especificaciones oficiales: TRBX304 caoba (tabla dice aliso -> Mahogany/Caoba; Yamaha oficial mahogany), GSR200 okoume (tabla 'Poplar / Okoume'->Okoume; ficha prod 1051 EN decia 'Agathis body, rosewood fretboard' copiada de tienda -> 'Okoume body, jatoba fretboard' Ibanez oficial; pros/cons ES 'alamo/okume'->okoume), V5R aliso+palo rosa (tabla Mahogany->Alder/Aliso; cons 'diapason de laurel'->palo rosa + EN Laurel->Rosewood; Sire oficial V5R alder/rosewood), Ray4 'Basswood (Tilo)' EN con glosario espanol->'Basswood' / ES 'Tilo'. TMB30: verificado Ibanez oficial (controls: neck vol, bridge vol, master tone - SIN Phat II EQ, todo pasivo) -> Electronics col 9 'Master volume, tone, Phat II EQ (bass boost)'->'Neck volume, bridge volume, master tone' / ES 'Volumen de mastil, volumen de puente, tono maestro'; tabla Active/Passive ya decia Passive. TABLA: label EN 'Ideal para'->'Best For' (leak). WINNER vs SCORES: GSR200 coronado en veredicto/conclusion pero 9.3 en 5o lugar -> aclarado: veredicto 'Best overall: the Yamaha TRBX304' + 'Best value: the Ibanez GSR200 GIO is the one I would hand most beginners on a tight budget', conclusion 'takes the crown'->'For pure value... is the one I would hand most beginners' + TRBX304 'best overall pick of this guide'; ES 'Mejor opcion global: el Yamaha'/'Mejor compra por valor: el GSR200'/'es mi eleccion por valor'/'la mejor opcion global de la guia' (fijados de paso 'mastil'->mastil, 'clasico'->clasico, 'la Yamaha'->'el Yamaha'). SQUIER AFFINITY PJ: pro duplicado (P/J thump+growl x2) -> sustituido por 'Full 34-inch scale with classic string tension from day one' / 'Escala completa de 34 pulgadas con tension clasica desde el primer dia'. Bronco: 'en posicion S' quitado (veredicto ES + prod 536 desc EN 'in S position'/ES). OJO render: la tabla ordena columnas por score, no por orden de source - verificar maderas por columna, no por posicion. Verificado en vivo EN+ES.

- **SESION best-mic-for-podcasting ES+EN (04/12/2026, deploy 46a814f687)**: auditoria verificada punto por punto con datos oficiales. FRASES CORTADAS: SM7B cons 'El equipo completo (SM7B + Cloudlifter + interfaz) ronda los'->'...ronda los 650-700 USD' (EN 'runs around 650-700 dollars'), SM58 pros 'con una interfaz totaliza'->'si ya tienes una interfaz de audio', NT1 Signature verdict ES 'de diafragma.'->'de diafragma grande mas silenciosos del mercado'. ERRORES TECNICOS VERIFICADOS: Procaster 'no el supercardioide mas cerrado del SM7B' era FALSO (ambos cardioides, y la tabla ya decia cardioid) -> 'Es cardioide, igual que el SM7B...ningun patron polar salva de una mala acustica'; PodMic USB 'la ruta USB funciona a 16 bits segun la documentacion de Rode' era FALSO y se contradecia con su propio parrafo (24-bit/48 kHz) -> reescrita la contrapartida (la ruta XLR es el destino, ganancia y procesado viven en la interfaz). MELO P1 (datos oficiales Hollyland): micro 255 g condensador / 312 g dinamico, mezclador 55 g, bateria micro 12 h (13 sin IA), mezcladora 8 h, auriculares 9 h, las 40 h son el TOTAL del sistema rellenando cada dispositivo hasta 3 veces con el estuche -> pros/cons '312g'->'255 g (312 g con la capsula dinamica)' y S4 reescrito (fuera 'una semana de programas con una sola carga'). HEADINGS S0/S1 estaban cruzados (Dynamic vs Condenser->reseña SM58; Multi-Host Setup->reseña PodMic) -> 'Why Multi-Host Tables Standardize on the SM58'/'Room Noise and Weak Gain: The PodMic Answers Both' + ES. PRECIOS: NT1 5th Gen 'Signature at roughly 110 less'->'90 less' (lista 249 vs 159) y Signature 'Costs six times the XM8500'->'about six times'/'Cuesta unas seis veces lo que cuesta' (159 ~= 6.4x25, coherente). XM8500 pro duplicado EN->'Two-stage pop filter and built-in shock mounting at the price of a cable'/'Filtro antipop de dos etapas y suspension integrados por el precio de un cable' (queda 'True SM58 character where it counts: presence, rejection and durability'). PodMic 'Valor probado por — 4.7/5'->'Rendimiento contrastado: 4,7/5 con mas de 17.000 resenas' (EN 'Proven performance'). Gain-hungry PodMic/Procaster ->'Demanding on the preamp: needs at least 60 dB of clean gain'/'Exigente con el previo: necesita al menos 60 dB de ganancia limpia'. CONCLUSION ampliada por perfil EN+ES (SM7B referencia / MV7+ y PodMic USB equilibrados / PodMic y XM8500 presupuesto) - OJO audit_en detecto 'versatile' como generic en la conclusion nueva -> 'flexible solution'. ES: 'antisollo'->'antipop' (x3: Procaster, NT1 Signature, PodMic USB), 'antivibracion SM6'->'suspension SM6', 'brazo articulado'->'soporte oscilante' (PodMic USB). Verificado en vivo EN+ES (19/19 + 0 leftovers).

- **SESION best-mic-for-podcasting tabla (04/12/2026, deploy 1214b605e3)**: PodMic USB - Pad/HPF row 'Ninguno (solo antipop interno)'->'HPF por DSP, compresor, puerta y APHEX (vía USB)' (EN 'DSP HPF, compressor, gate, APHEX (USB)'; mismo DSP que el NT1 5th Gen por USB-C), Ruido propio 'N/A (XLR) / 19 dBA (USB-C)'->'26 dBA (XLR) / 19 dBA (USB-C)' (Rode publica ambos), Sensibilidad '-57 dBV (ruta analógica)'->'-57 dB re 1 V/Pa (1,4 mV @ 94 dB SPL)' (dato oficial Rode; EN 1.4 mV). Encabezado XM8500 limpio: prod 330 title/'title_es' 'Behringer XM8500 Ultravoice Dynamic Microphone'/'Micrófono Dinámico Behringer XM8500 Ultravoice'->'Behringer XM8500 Ultravoice' + verdict EN span product-name tambien. Barrido coma decimal ES en todos los value_es de la tabla (1,12 mV, <0,5%, 0,6 pulg, 1,6/1,60 mV...); los 9.x que se ven en la tabla son score badges (punto en ambos idiomas, por diseño). OJO: los puntitos residuales en el HTML de la tabla son CSS (rgba/delays), no datos.

- **PRUEBA Thomann (04/12/2026, deploy 9381e7787c)**: fila Thomann con bandera EU SOLO en Audient iD14 MkII (prod 53), a peticion del usuario para probar. MECANISMO GENERICO guiado por datos: si TEST_SHOP_BTN[id] tiene urls.thomann, shopButtonsTest anhade una fila extra al final (data-store='thomann', enlace DIRECTO sin envolver - Thomann no esta en wrapAffiliate, sin afiliado inventado), label 'Ver precio/View Price', flag = euFlag reutilizada (SHOP_FLAG.thomann + SHOP_LOGO_TEXT.thomann='Thomann'). URL usada: https://www.thomann.de/intl/audient_id14_mkii.htm (version internacional). OJO: temp/gen-shop-buttons.js tiene el SHOP_FLAG del SPA HARDCODEADO en su template (flagBlock se extrae pero NO se usa) -> al anadir una tienda nueva hay que editar TAMBIEN esa linea hardcoded en gen-shop-buttons.js antes de regenerar js/shop-buttons.js. Aparece 2 veces por pagina (card de seccion + card final), en las guias audient-vs-motu y portable-interfaces EN+ES; 0 en el resto. Si se quiere generalizar o quitar: quitar urls.thomann de TEST_SHOP_BTN[53] (la fila desaparece sola) o extender wrapAffiliate cuando haya afiliado real de Thomann.



- **Bandera EU mas grande (04/12/2026, deploy ca3b42c17e)**: euFlag 19x16 -> 22x18 (vertical-align -2.5px) a peticion del usuario, SOLO para las filas de Music Store y Thomann (que comparten euFlag via SHOP_FLAG). TRES copias tocadas: (1) euFlag() en build-guides.js (filas estaticas), (2) la copia del geo-swap INLINE de las guias (var msCid='mscGeo' - se usa al reinsertar la fila MS tras un swap), (3) la copia HARDCODEADA en el template de temp/gen-shop-buttons.js (recordar: el gen tiene hardcoded el SHOP_FLAG Y las funciones de bandera del SPA; flagFuncs se extrae pero no se usa). Verificado 0 residuos de 19x16 en guias y SPA.

- **Bandera EU 21x17 (04/12/2026, deploy 423507231f)**: ajuste fino del usuario, de 22x18 a 21x17 en las 3 copias (euFlag build-guides, mscGeo del geo-swap inline, euFlag hardcoded en gen-shop-buttons). Cero residuos de 22x18 ni 19x16 en guias y SPA.

- **TAMANOS DE BANDERAS (05/12/2026, deploy 3e048a6089)**: el usuario nivelo tamanos. USA/UK (flagBadge en build-guides + flagRect del geo-swap inline + hardcoded del gen) 19x13 -> 20x14. EU (euFlag + mscGeo + hardcoded gen) 21x17 -> 22x18. Globo de Amazon/Reverb SIN tocar (19x19, el mas alto de todos). Estado final: USA/UK 20x14, EU 22x18, globo 19x19. 0 residuos de 19x13/21x17 en guias y SPA.

- **Globo Amazon/Reverb (05/12/2026, deploy c6e44439d6)**: un poco mas ancho, mismo alto: 19x19 -> 21x19 (el usuario pidio agrandar solo de ancho). Copias tocadas: globeIcon build-guides + copia geo-swap inline + hardcoded gen-shop-buttons. Estado final de iconos: USA/UK 20x14, EU 22x18, globo 21x19. 0 residuos de 19x19 en guias y SPA.

- **Bandera EU alineada (05/12/2026, deploy ac67ee492f)**: el usuario reporto que la bandera EU se veia mas arriba que la letra (el tope de la UK de G4M alineaba con la capital, la EU no). Causa: EU era mas ALTA (18px vs 14px de la UK) con desplazamiento parecido, asi que su tope sobresalia. FIX: EU 22x18/-2.5px -> 22x14/-2px = MISMA altura y MISMO desplazamiento que la UK de flagBadge, conservando el ancho extra (22 vs 20) que el usuario pidio. 3 copias (euFlag build-guides, mscGeo inline, hardcoded gen). Verificado en vivo: EU y UK ahora identicas en altura/offset. NOTA DEPLOY: el push fue rechazado por el commit automatico de auto-deals (deals: auto refresh live prices) -> git pull --rebase y push de nuevo; el trigger manual de Pages sin token da 404 pero el push a main dispara el build solo.

- **Bordes blancos banderas y globo (05/12/2026, deploy 958e7e21ee)**: bordes de TODAS las banderas (USA/UK/EU, 6 rects en build-guides + 2 en gen) ahora blanco solido stroke-width 1.5 (antes stroke-opacity .35, casi invisibles). Globo Amazon/Reverb: anillo exterior r 8.75/.4 -> r 9.1 blanco solido 1.5 (build-guides x2: globeIcon + geo-swap inline; gen template usaba #fff corto, tambien corregido). Los meridianos internos del globo (opacity .35/.7) se quedan - son el dibujo, no el borde. OJO: el replace de opacity .35 en build-guides toco tambien los 4 meridianos por substring (doble atributo stroke-width) -> reparados a .35/.7. Verificado en vivo: 0 rects con stroke-opacity .35/.40.

- **REVERT bordes (05/12/2026, deploy 22c0e9bde7)**: el usuario no gusto de los bordes solidos blancos -> todo vuelto a como estaba: banderas stroke-opacity .35, anillo del globo r 8.75 opacity .4 (build-guides #ffffff, gen #fff corto). Los tamanos (USA/UK 20x14, EU 22x14, globo 21x19) se MANTIENEN - solo se revirtio el borde. 0 residuos de stroke-width 1.5 en guias y SPA.

- **Bandera EU 22x15 (05/12/2026, deploy c4e3805313)**: 1px mas de ALTO (14->15), ancho 22 sin tocar, creciendo hacia ABAJO con vertical-align -3px para que el tope SIGA alineado con la letra capital (igual que la UK 20x14/-2px). 3 copias (euFlag, mscGeo inline, hardcoded gen). 0 residuos de 22x14. Si el usuario la quiere mas alta de nuevo: height 15->16 y vertical-align -3->-4 (crece hacia abajo, tope fijo).

- **SESION best-shotgun-mics ES+EN (05/12/2026, deploy d0374104b1)**: auditoria verificada con fichas oficiales Rode. NTG5: salida XLR (NO 3.5mm - el con fallo confundia al VideoMic NTG), power 'P48 phantom power bank' era ambiguo/falso (no tiene USB; un power bank de 5V no lo alimenta) -> '24-48V phantom: cualquier grabadora, mesa o fuente de fantasma dedicada; un power bank USB estandar no puede'; cons 3.5mm->'Sin filtro de graves ni pad a bordo' (cierto: el NTG5 no tiene switches); '130 dB SPL SPL' x2 corregido (130 dB SI es el dato oficial Rode, solo sobraba el duplicado). VideoMic GO II: SIN phantom (plug-in power 2-5V + USB 5V; conectar a 48V lo dania sin VXLR+) -> pros/reseña 'P48 phantom digital'->'USB-C 24-bit/48 kHz digital', 'plug-in or P48 phantom bus power'->'plug-in power or USB bus power'; Self-noise tabla 'Not specified'->'15 dBA' y Max SPL '120'->'110 dB' (datasheet oficial Rode V2, tambien fact del prod 359); 'you get'->'You get'. VideoMic NTG: 'interfaz P48 phantom'->'interfaz USB-C' (es interfaz USB, nada que ver con phantom). Deity: 'expensive than.'->'than it is.'. ES: pertina->pertiga (todo), 'anos 2020'->'la decada actual', 'lider de clase'->'el mas bajo de su categoria', 'casas de renta'/'rentan'->'empresas de alquiler'/'alquilan' (Espana), 'sonido/equipos de locacion'->'sonido directo', 'sets con guion'->'rodajes de ficcion', 'B-roll al vuelo'->'planos recurso sobre la marcha', 'monitorear'->'monitorizar', 'laptops'->'portatiles', 'opcion al'->'opcional', 'beben pila'->'apenas gastan pila', 'la forma mas corta'->'la opcion mas compacta', 'por su precio' x3 variado, '2xAAA'->'2xAAA(multiplicacion)', verdicto NTG5 ES truncado completado ('cable, soporte y estuche rigido'). GLOBAL: disclaimer Amazon ES 'las compras que califican'->'las compras adscritas' (build-guides.js, afecta a todas las guias ES). AUTOR: es verdad que la bio es de musico; solo hay 2 perfiles (Daniel Carnago x148, TopMusicianGear Team generico x1 en best-in-ear-monitors) - NO se invento ningun perfil audiovisual sin autor real; decidir con el usuario.

- **LinkApprove (05/12/2026, deploy 52fba8a9ad)**: meta de verificacion 'linkapprove-verification' content 14582b50-fbf9-4c22-a4a8-ca4923fc8060 anhadida al <head> en: plantilla build-guides.js (340 guias EN+ES), build-deals.js (deals EN+ES), index.html y es/index.html. El usuario cancelo una vez y revirti; luego lo confirmo y se re-aplico. about/policies SIN el meta (si el servicio lo exige, anadir a esos estaticos). Verificado en vivo en 6 paginas.

- **LinkApprove hardening (05/12/2026, deploy f367344a68)**: el usuario reporto error al verificar. Diagnostico: el meta ESTA servido en la home con el tag exacto y cf-cache DYNAMIC (HTML sin cachear), asi que no es cache. Endurecido: meta anhadido tambien a TODAS las estaticas (about, affiliate-disclosure, contact, privacy, terms, cookie-policy, 404 + sus versiones ES) para que cualquier URL que compruebe el crawler la encuentre. Si sigue fallando: pedir al usuario el mensaje de error exacto y la URL registrada en LinkApprove (probar sin www y con https).

- **REVERT LinkApprove (05/12/2026, deploy 1cded97bbb)**: el servicio no encontro el codigo a pesar de estar servido (diagnosticado: meta en linea 7 del home, regex estricta lo encuentra, cf-cache DYNAMIC, www/http redirigen) -> el usuario pidio quitar TODO. Eliminado el meta de: build-guides.js, build-deals.js, index.html, es/index.html, about, affiliate-disclosure, contact, privacy, terms, cookie-policy, 404 (EN+ES). Verificado 0 residuos en todo el sitio. Lo que se MANTIENE: (home+guias+deals), fila Thomann del iD14 (prueba), linkconnector.htm, tamanos de banderas (USA/UK 20x14, EU 22x15/-3px, globo 21x19). OJO con scripts de limpieza por lineas en archivos CRLF: el split por '\n' + filtro de lineas NO elimino el tag de las plantillas (el tag estaba en una linea propia y aun asi persistio por el orden de operaciones) - mejor eliminar por substring exacto del tag.

- **SESION budget-mics ES+EN (05/12/2026, deploy ba0f686e0d)**: e935 (prod 227): ficha EN+ES tenia el texto del sE7 (condensador pequeno) -> texto real del e935 (dinamico cardioide vocal, bobina compensadora, neodimio, cuerpo aleman). TABLA SPL de dinamicos sin dato oficial: SM57 150 dB, SM58 173 dB, e935 163 dB -> 'Not specified (dynamic)/No especificado (dinamico)' (Shure/Sennheiser no publican max SPL de dinamicos). LCT 240 PRO: Lewitt NO lo clasifica grande/pequeno (17 mm; MusicTech 'entre ambos') -> verdict+seccion unificados a 'capsula de 17 mm' en EN+ES (quitar small/large-diaphragm). e935 freq 40 Hz-18 kHz es CORRECTO segun Sennheiser oficial - la auditoria del usuario se equivocaba (16 kHz), NO se cambio. ES: 'filtro de corte alto de 80 Hz'->'filtro paso alto' (AT2035 desc_es), 'filtro antisollo'->'antipop' (NT1 Signature S7), 'en bruto'->'natural, sin colorear' (SM57), 'plateado en oro'->'pulverizado en oro' (X1 S desc_es), 'a precio de presupuesto'->'a un precio economico', 'Por su precio obtienes'->'Por lo que cuesta obtienes' + P48 phantom->USB-C 24/48 (GO II), 'es la opcion de valor de aqui'->'Por 99 USD, es la mejor compra por calidad-precio', 'todo el argumento'->'eso lo dice todo', 'Reserva...para el soporte'->'para los accesorios' + euros->dolares (20-40 USD, 53 USD Mogami), 'conectar y usar'->'plug-and-play', 'confundir con tu propia manera de tocar'->'no colorea la senal ni maquilla tu interpretacion'. FAQ 9 (Lewitt) existia en source pero NO se renderizaba: builder mapeaba [1..8] -> ampliado a [1..9] en AMBAS ramas de guideFaqs(); su a9 decia 'pad y filtro high-pass conmutables' para el 240 PRO que NO tiene switches -> corregido EN+ES ('the complete accessory kit'/'los accesorios incluidos'). Verificado en vivo EN+ES (20/20 + 0 leftovers).

- **SESION budget-usb-mics ES+EN (06/12/2026, deploy b11bb7a968)**: reestructura completa pedida por el usuario. TITULO: 'Best Budget USB Mics Under 110 USD (Pros and Cons)'->'Best Budget USB Microphones Under 100 USD (Plug & Play Picks)' (58 chars, sin numero), title_es 'Mejores microfonos USB por menos de 100 USD (plug & play)'; breadcrumbs heredan del titulo. INTRO: 13->11 (EN+ES), 'through audio interface'->'through an audio interface' (S0), ES 'tienes'->'tiene' + link text al titulo real de budget-mics_es ('23 mejores XLR por menos de 200'->'Microfonos XLR economicos para estudio por menos de 200'). HYPERX FUERA: featuredProducts sin 281 (11 productos), FAQ q3 borrada (campos a vacio, el renderer la filtra), snippet text/name2/brand2 HyperX->Rode NT-USB Mini, faq_a2 HyperX->Blue Yeti Nano, S0 EN+ES HyperX->Blue Yeti Nano, verdict SIN HyperX (falso positivo). REESTRUCTURA: 18->12 secciones, UN bloque por micro en el orden del usuario (Q2U, NT-USB Mini, AM8, PD200X, K688, TC-777, A6V, PM461, Yeti Nano, T669, Seiren); los 6 duplicados fusionados conservando lo mejor de ambos bloques + 'The honest trade/La contrapartida' (Q2U: Mini-USB anticuado + 16-bit/48kHz; PD200X: XLR crece/USB comoda; TC-777: sin USB-C/100 Hz/16-bit 44.1; A6V: sin salida auriculares + RGB desechable + fuera mencion K669B; PM461: solo USB vs hibridos; Seiren: Synapse pesada). Los 5 de un solo bloque recibieron honest trade para estructura uniforme (AM8: sin software; K688: pesado/sin software; Yeti Nano: sin XLR; NT-USB Mini ya tenia limite; T669 'The downsides'->'The honest trade'). NOTA: el usuario habia editado a mano el HTML generado (se sobreescribe en rebuild) - su limpieza era parcial (6 segundas mitades seguian ahi); la version de source es mas completa. PRECIO NOTAS: NT-USB Mini 'around 99 USD (dipping closer to 82, occasionally crossing 100 at select US stores)', Yeti Nano 'around 99.99 USD'. TABLA: Q2U Connection Mini-USB/XLR (cons ya decian Mini-USB), PD200X USB-C/XLR, Seiren Supercardioid, Best For PD200X 'Gaming & streaming' vs K688 'Broadcast podcasting'. AM8: prod 279 title 'USB/XLR Microphone' (+title_es), fact freq 50 Hz-17 kHz (FIFINE oficial), tabla 50-17k, con falso 'USB-only'->'No companion software'. Conclusion EN+ES nueva por perfiles con spans y bullets. Verificado en vivo 23/23 + 0 leftovers.

- **Budget USB mics FAQ (06/12/2026, deploy b680de7d7a)**: espacios antes de '?' quitados en faq_q1/q2 EN ('microphone ?'->'microphone?') - barrido de todos los campos faq de la guia. FAQ nueva anhadida como q7 (EN+ES): 'Are USB microphones under 100 good enough for streaming and podcasting?' / 'Son buenos los microfonos USB por menos de 100 para streaming y podcasting?' con la respuesta del usuario traducida. Renderiza al final (6 FAQs por idioma: q1,q2,q4,q5,q6,q7 - la q3 HyperX sigue vacia y filtrada).

- **Budget USB mics ES redaccion final (06/12/2026, deploy d11a7ae4ac)**: textos ES de las 12 secciones reemplazados por los del usuario (S0 'fijarse al comprar' + 'Invierte en lo que realmente importa', Q2U 'la apuesta mas segura', NT-USB Mini 'la opcion mas refinada en el limite superior', AM8 'ignora los clics de tu teclado', PD200X 'ofrece mas prestaciones por su precio', K688 'estetica de radio profesional', TC-777 'el mas contrastado del mercado', A6V 'uno de los nuevos referentes', PM461 'apuesta por la sencillez', Yeti Nano 'acerca el sello de estudio de Blue', T669 'el kit completo ideal', Seiren 'la version renovada'). Calcos corregidos en procesos anteriores + 4 'silencio de un toque' finales (veredicto Seiren/A6V + fichas 279/277) -> 'boton tactil de silencio'. Los 2 FAIL del checker en vivo eran falsos positivos (buscaba 'cerca del sello' cuando el texto correcto es 'acerca el sello', y busque texto ES en la pagina EN). Disclaimer ES global: 'comisiones a traves de las otras tiendas' + '; ese comportamiento' (punto y coma). FAQ q7 + conclusion ES: simbolo $ delante (menos de 100 USD / 60 USD).

- **CAUSA RAIZ tabla invertida C414 vs U87 (05/12/2026, deploy dfcbdc4ff5 + fix final)**: la tabla NO estaba 'al reves' en los datos - el featuredSnippet tenia name1_es/name2_es PERMUTADOS (ES ponia Neumann primero y AKG segundo, al reves que EN que ponia AKG primero). El renderer usa fs.name1_en/es como headers y val1/val2 como columnas de datos en el MISMO orden, asi que con names_es permutados la tabla ES salia invertida. FIX FINAL: name1_es='AKG C414 XLII', name2_es='Neumann U 87 Ai' (alineado con EN), y datos val1=C414 / val2=U87 restaurados (se habia hecho un swap intermedio que invirtio tambien EN - revertido). Verificado en vivo: headers AKG/Neumann con 2004 bajo AKG y 1986 bajo Neumann en AMBOS idiomas. LECCION: en guias duelo, verificar que featuredSnippet.name1_es/name2_es coinciden con name1_en/name2_en - si estan permutados la tabla ES sale invertida aunque los datos val1/val2 sean correctos.

- **SESION re20-vs-sm7b ES+EN (06/12/2026, deploy b9e8d92332)**: auditoria verificada con specs oficiales Shure/EV. GANANCIA: SM7B (1.12 mV/Pa) necesita MAS ganancia que RE20 (1.5 mV/Pa) - los vpc tenian las afirmaciones INVERTIDAS (RE20 cons decia 'Requires more gain than SM7B', SM7B pros decia 'Lower gain requirement than RE20') -> RE20 cons 'Still needs decent clean gain - though less than the SM7B', SM7B pros 'Needs more gain than the RE20 (1.12 mV/Pa vs 1.5 mV/Pa) - Cloudlifter recommended' (EN+ES). PESO: RE20 cons 'Heavy 1.5kg'->'Heavy at 737 g' (tabla ya decia 737 g - el 1.5 kg era falso). HUM-BUCKING: SM7B cons 'Lacks hum-bucking coil' era FALSO (Shure spec: Internal hum-bucking coil) -> 'Its hum-bucking coil reduces but does not eliminate'. FREQ: RE20 pros '45Hz-18kHz captures more air than SM7B' era FALSO (SM7B llega a 20 kHz, mas aire) -> 'Flat, natural response that captures spoken word without the hyped top end'. VERSATILIDAD: RE20 cons 'Limited to broadcast vocal use' era FALSO (el RE20 es clasico en kick, bajo, amplis - el propio verdict lo dice) -> 'More versatile on instruments than the SM7B - classic on kick drums, bass cabs and guitar amps'. PLOSIVAS: FAQ a5 invertia el desempeño -> 'Both mics handle plosives well with their built-in designs' (Variable-D es proximidad no plosivas, la espuma del SM7B bloquea plosivas). PREVIO EN->preamp. PUNTUACION: pros/cons con comas y guiones en EN. CONCLUSION ampliada 3 parrafos por perfil EN+ES. RELATED: stage-mics->budget-mics. ES: la/El SM7B x12, 'voz mas apretada'->'el sonido mas intimo', 'calida y presente que la hizo'->'calidez y presencia que lo convirtieron', 'casero amable'->'micro de podcasting accesible', 'calida y tolerante'->'calido y acogedor', pódcast->podcast, booster->previo de alta ganancia, simbolos $ delante en conclusion/FAQ. Verificado en vivo EN+ES (15/15 + 0 leftovers).

- **SESION sm57-vs-md421 ES+EN (06/12/2026, deploy fdff197d07)**: auditoria verificada con spec sheet oficial Sennheiser MD 421 KOMPAKT (PDF v1.0, publicado 2024-08-20) + press release lanzamiento (newsroom 01/10/2024). ERRORES TECNICOS que la auditoria del usuario NO vio y se anhadieron: (1) PESO falso: tabla decia 385 g (peso del MD 421 ORIGINAL) -> 159 g / 5.6 oz oficial; consecuencia: con 'Heavier than SM57 causing boom arm droop' era FALSO (159 g < 284 g del SM57) -> reemplazado por 'rim miking requires the optional MZH drum clamp' (oficial). (2) EL SWITCH DE 5 POSICIONES NO EXISTE EN EL KOMPAKT: Sennheiser lo ELIMINO para hacerlo compacto (press release FR: 'l'interrupteur coupe-bas a ete retire... remplace par les consoles et DAW') -> limpiado en 10+ sitios corpus-wide: tabla Controls ('None (EQ on console/DAW)'), S1 EN+ES, FAQ a1/a2/a4 EN+ES, vpc pros[0] y cons, key2_es, ficha prod 51 desc/desc_es, best-instrument-mics (S16 entera reescrita EN+ES + verdict + conclusion) y best-mic-for-guitar-amps (vpc[2].cons[3]). (3) 'Vented grille reduces proximity effect' no es oficial -> 'Effective feedback rejection keeps it stage-safe' (feature oficial). AUDITORIA CONFIRMADA: (4) Year 1960 -> '2024 (design from 1960)' (lanzado oct 2024; diseno/capsula del original de 1960). (5) CLIP: Sennheiser admite que el clip del clasico era 'the one thing users have always criticised'; el Kompakt lo integra FIJO al cuerpo y la pinza de aro MZH (art. 700367) se vende aparte -> FAQ a2/a3 'media luna/clip de tambor/signature is the drum clip' ELIMINADO en EN+ES, con[0] 'Uniquely large and bulky body does not fit standard mic clips' falso -> 'Wider body than a pencil mic (49 mm)'. (6) SM57 pros '200Hz-7kHz' no es spec oficial (rango oficial 40 Hz-15 kHz) -> 'Flat midrange response'. LENGUAJE ES: la SM57/la 57 -> el SM57/el 57 (FAQs), durable->resistente, 'cajas de guitarra, cajas y trompetas'->'pantallas de guitarra, cajas de batería y metales' (verdict+conclusion), 'Puestos uno frente al otro... sale mejor'->'Comparados cara a cara, el SM57 sale vencedor', 'choca con los pies'->'choca con los soportes', 'seriedad'->'contundencia', gating->'puerta de ruido', low-mid->'medios-graves', 'los graves se afinan'->'suenan delgados', snare/hi-hat ES->'caja y hi-hat', faq_a1_en duplicado garbled reescrito. CONCLUSION 3 parrafos EN+ES con spans. S2 heading_es desincronizado -> '¿Qué los hace diferentes — versatilidad o carácter especializado?'. LINK interno de S3: best-microphone (voces) -> best-instrument-mics (la guia es de amplis/bateria) EN+ES. Verificado en vivo EN+ES+best-instrument-mics_es (25/25 OK + 0 leftovers; el '385' residual es un path SVG del icono Facebook, no contenido). LECCION: las auditorias AI de usuario pueden no ver los errores mas gordes - contras con datos CONTRADICTORIOS entre si (peso tabla 385 g vs cons 'heavier') delatan ficha mal investigada: contrastar SIEMPRE con el spec sheet del fabricante ANTES de aplicar.

- **FAQ sm57-vs-md421 ronda 2 (06/12/2026, deploy 8b22c38b88)**: FAQ1 ES reescrita con texto del usuario - pregunta 'Grabo mi amplificador de guitarra con un SM57 pero le falta cuerpo en graves: ¿el MD 421 Kompakt me dará ese peso sin embarrar la mezcla?' (quita el calco 'los graves suenan delgados' y la raya) y respuesta que ABRE confirmando el caso de uso del guitarrista ('Sí, el MD 421 Kompakt tiene una respuesta más llena en medios-graves...') antes de dar consejos de compra; EN ya respondia directo del round anterior (texto dictado por el usuario). Pulido del mismo bloque: FAQ3 ES raya->comas ('se grabaron con uno, pero...'), FAQ4 ES raya->dos puntos, FAQ5 ES 'montajes llenos' (calco de crowded setups)->'espacios muy ajustados'. Verificado en vivo (7/7 + 0 leftovers). LECCION: en FAQ de duelo, la respuesta debe CONFIRMAR/NEGAR el caso de uso exacto de la pregunta en la primera frase antes de pasar a recomendaciones generales.

- **Intro sm57-vs-md421 ronda 3 (06/12/2026, deploys 16245774be + 06dd4096d9)**: el usuario no quiere el superlativo absoluto - intro EN 'are the most iconic dynamic microphones'->'are among the most iconic' y ES 'son los micrófonos dinámicos más icónicos'->'están entre los micrófonos dinámicos más icónicos'. OJO: la frase VIVIA TAMBIEN en description/description_es (meta description + og: + twitter: + JSON-LD) - la 1a pasada solo toco intro/intro_es y el live-check lo detecto ('old gone: false'); 2a pasada corrigió ambas descripciones (EN 145 chars OK; ES con 'están entre' pasaba de 155 -> acortada a 'Mi elección: Shure SM57. El SM57 y el MD 421 Kompakt están entre los micrófonos dinámicos más icónicos de la historia de la grabación.' = 134). LECCION: cuando se cambia una afirmación que aparece en intro, GREPEAR description/description_es del guide ANTES de dar por cerrado - el live-check con 'old gone' es el que caza estos dobles puntos de verdad.

- **SESION best-studio-monitors-under-150 ES+EN (06/12/2026, deploy adf25945ff)**: auditoria verificada con docs oficiales (manual Mackie CR3.5/CR4.5 Gen3 PDF, behringer.com TRUTH 3.5 BT, presonus.com Eris 3.5 2nd Gen, m-audio.com BX4/BX4BT). BI-AMP: Mackie oficial dice '50 watts RMS of bi-amplified Class A/B' -> tabla 'single stereo amp' FALSA, ahora 'bi-amped Class A/B' (BX4: M-Audio no lo reclama -> '2x25 W RMS' neutral; Eris: 'Class AB'); FAQ a1 'bi-amplify woofer/tweeter separately' era ingenieria dudosa (arquitectura activo+satelite pasivo, SoS) -> 'Class AB amplification with a tuned crossover'. SPL OFICIALES corregidos (no pedidos por la auditoria): CR4.5 96->101 dB, CR3.5 94->100 dB (manual Mackie), Behringer 101->98 dB (behringer.com), BX4 100->'Not published' (M-Audio no publica). BT PRICES: CR3.5BT real=129.99 (Amazon/B&H/SoS) no 159.99 -> AHORA ENTRA en presupuesto (S4 reescrita); BX4BT real=179 (B&H/GC/SamAsh) no ~157 -> 'well out of this guide'. CR3.5 graves: tabla ya decia 70Hz -3dB (correcto), cons/S4 decian 'roughly 80 Hz' -> 70 Hz (-3 dB). PADS: tabla ya tenia 3 (BX4/Eris/CR3.5 oficial), S3 decia 'only two' -> three. POTENCIA: Behringer 64W es 'Maximum output power' (Clase D) NO RMS -> 'continuous'->'rated/declarada' en S5 EN+ES+headings+FAQ a4; caveat reescrito ('citamos cada cifra tal como la publica el fabricante'). FAQ a4 contradecia S5 ('Behringer no especifica' vs 'frequencies stated' - oficiales: shelves +/-6 dB @70Hz/12kHz) -> Eris trims continuos +/-6 dB @100Hz/10kHz (presonus.com 'continuously variable'). 5 cons_es DUPLICADOS borrados (CR4.5/BX4/Truth/Eris/CR3.5 - ultimo item de cada lista). ES TABLA: 'single stereo amp'->traducido, 'Peak, @ 1 m'->'pico a 1 m', 'High-EQ / Low-EQ'->'Ecualización de agudos y graves'. EN: a untreated->an, coloured/optimised/metres/centre/centred/dialling->US (deepReplace, 7 patrones), calco 'material vive por debajo de 80 Hz'->'música tiene mucho peso' (S5+FAQ3 ES). ELEVATE 4 movido de S8->tras Behringer (reviews de productos agrupadas). CONCLUSION 3 parrafos EN+ES (CR4.5 pick / Eris presupuesto+BX4 aislamiento+Truth BT+ELEVATE sub-out / tratar sala primero). featuredSnippet muerto (no renderiza, x.faq gana en guideFaqs) PERO tenia contenido JBL 305P/Kali/HS8 'under ' desactualizado -> title/text EN+ES reemplazados por contenido actual. monitor-setup title_es+titleTag_es 'Cómo configurar...suene igual'->'Cómo colocar monitores para que tus mezclas se traduzcan' (56 chars, version <=60 del texto pedido de 72). Verificado en vivo EN+ES+monitor-setup_es (32/32 + 0 leftovers). TRAMPA evitada: el self-check del script acusó '101 dB (Peak' como residual - era el valor NUEVO del CR4.5, falsa alarma.

- **Monitores under-150 ronda 2 (06/12/2026, deploy ce094e0b5c)**: pros/cons con logica real en los 6 monitores - ELIMINADOS los argumentos de precio relativo (pro 'Diez dolares mas barato que el BX4'->entradas TRS/RCA/3,5mm + salida auriculares frontal; contra BX4 'Cuesta mas que el CR4.5'->'Se queda en 69 Hz mientras el CR4.5 llega a 65 Hz'; CR3.5 'menos grave que gastando 30 dolares mas'->'el woofer de 3,5 pulgadas limita fisicamente el grave'), la obviedad 'sin app EQ'->'Composite, no MDF como rivales', la redundancia 'la version cableada no tiene Bluetooth'->'Sin Bluetooth' (x2), y el contra XLR de ELEVATE que ignoraba que el TRS 1/4 YA es balanceado->'Sin entrada XLR para interfaces que solo tienen salidas XLR'. CONAS NUEVOS honestos hasta 4 por producto (regla min 4+4): CR4.5 puerto trasero, BX4 puerto trasero pared, Truth sin salida sub dedicada, Eris trims solo traseros, CR3.5 mismos 50W en caja menor. FAQ fixes usuario: 'mas vendido de la lista'->'en este rango de precio' (el Edifier NO esta en la lista, EN 'most bought option here'->'speaker in this price range'), 'material depende del subgrave'->'tu musica depende de los subgraves', 'se queda corto de 50 Hz'->'ningun modelo baja hasta los 50 Hz', 'mejor relacion'->'mejor relacion calidad-precio', 'los fundamentales'->'las frecuencias fundamentales' (fem, tambien en S3 ES), 'sitio para respirar'->'ya que el puerto trasero necesita espacio'. CALCOs: aqui->esta guia/lista (x5 ES + bass here EN), 'estante de graves/agudos'->'filtro shelving' (S5+vpc+tabla), 'punto ideal'->'punto de escucha (sweet spot)' (vpc+tarjeta+products 1052 desc_es), 'frecuencias centro/centrales publicadas'->'centrales especificadas' (faq a0/a2/a4+conclusion+S7), 'Ajustes HF y LF'/'High-EQ y Low-EQ' ES->'Controles de graves y agudos', S1 fuera 'ten dollars more'. TARJETA ELEVATE (datos muertos, no renderiza - el card saca pros/cons de verdictProsCons por titulo): 'hasta 50 Hz' FALSO->68 Hz, '50W bi-amplificados'->Clase AB (Alesis no lo reclama), 'woofer Kevlar' sin fuente->woofer de 4 pulgadas, '~120 EUR'->sin precio, EN pros/cons vacios dejados tal cual (muertos). TRAMPA: fix_150d fallo a mitad y PERDIO los 4 primeros fixes (sin write) - re-aplicar en pasada nueva; el FAIL final 'punto de escucha amplio' era mi check apuntando a datos muertos (leftovers 0 confirma pagina limpia). Verificado en vivo 31/32 reales + 0 leftovers.


## REGLA FIJA: no usar 'vive/viven' para cosas inanimadas en ES (calco de 'lives in') (06/12/2026)

En espanol, los ajustes/ediciones/caracteristicas NO 'viven' en sitios ('los ajustes viven en la app' = calco de 'the settings live in the app'). Decir 'estan en' / 'quedan en' / 'se ajusta en' / 'va por software'. Validos y NO tocar: 'vivir de' (vivir de los bolos/del micro/del groove), 'vivir o morir por', 'sobrevive a' (durabilidad), 'convivir', y la marca Xvive (contiene 'vive', falso positivo en greps). Barrido corpus 06/12/2026 deploy fd9b9ec216: 46 reemplazos en ~35 guias (lista completa en temp/fix_viven.js). Caso tipo: 'la forma del tono vive en tu mesa o DAW'->'se ajusta en tu mesa o DAW' (sm57-vs-md421), 'los ajustes profundos viven en la app X'->'estan en la app X' (rode-wireless, dji, budget-usb-mics, digital-pianos), 'el loopback vive en software'->'va por software' (streaming-interfaces), 'donde viven las frecuencias fundamentales'->'donde estan' (monitores under-150, fem+plural). Tambien pulidos en esa ronda: 'pide aire para respirar'->'necesita separacion respecto a la pared', 'limita colocarlo pegado a la pared'->'pide distancia de la pared', Behringer contra '70 Hz es el grave mas flojo de esta lista' era FALSO (el mas corto es Eris 80 Hz) -> 'Extension de graves limitada a 70 Hz' no comparativo, CR3.5 contras 0+2 fusionados en uno (woofer 3,5 limita a 70 Hz: editar si, mezclar no), ELEVATE XLR contra simplificado '(solo TRS balanceada y RCA)'.


- **Monitores under-150 ronda 4 - tabla (06/12/2026, deploy 3429c46a48)**: fila Entrada balanceada ELEVATE 'TRS 1/4 pulg + RCA (sin XLR)'->'TRS' (el RCA NO es balanceado, implicaba que si); BI-AMP eliminado de CR4.5/CR3.5 por orden del usuario con evidencia SoS (arquitectura: un solo modulo de ampli en el altavoz activo alimentando al pasivo por cable de altavoz, AMBOS gabinetes con cruces PASIVOS - no hay bi-amplificacion real woofer/tweeter; Mackie usa 'bi-amplified' solo como marketing de sus 2 canales) -> tabla '50 W (2x25 W, Clase AB)', veredicto '50 W RMS (2x25 W, Clase AB)', S1/S4 prose sin 'bi-amplification', products.json facts de 1048/1046/1043/1042 '50 W (2x25 W)' neutral + fichas desc sin 'Biamplificacion'. Uniformidad: Woofer ELEVATE 'Woofer de 4 pulgadas'->'4 pulgadas', Max SPL ES 'No publicada'->'No publicado' (concordancia con SPL masc), Eris Room correction ES 'Ajustes HF/LF'->'Controles de graves y agudos (100 Hz y 10 kHz)'. **PUNTO 3 RECHAZADO con fuente**: Eris 3.5BT 2nd Gen = 129,99 USD CONFIRMADO en presonus.com (SKU 2777500134, 'Regular price 129,99 USD', tambien en collections/monitors y under-200) + Guitar Center '129,99 USD save 17 from 146,99' + BestBuy 129,99 + e-catalog 'from 130 up to 150' - el usuario creia que era precio de 1a gen (~149-160); NO se cambio. LECCION: las tarjetas featuredProducts y los quickfacts (qf-value) salen de products.json .facts - GREPEAR ahi tambien cuando se elimina un termino de la tabla/prosa (bi-amp sobrevivia en 4 facts).


- **SESION sm57-vs-sm58 ES+EN (06/12/2026, deploy 935d3d9b04)**: auditoria verificada. SPL: pros decian 'hasta 190dB' y S1 'aguanta 170 dB SPL' (Shure NO publica max SPL de dinamicos, precedente budget-mics) -> unificado 'por encima de 160 dB' en pros EN+ES y sin cifra en S1. CONTRADICCION capsula/respuesta: S0/FAQ a2/a4/a5+S2 afirmaban 'misma respuesta de frecuencia' pero la tabla dice 40 vs 50 Hz (oficial Shure) -> 'misma capsula Unidyne III y mismo transformador; la rejilla moldea la acustica frontal' (S0 reescrito EN+ES). FALSO 'Built-in low-cut at 100Hz' en cons SM58 (el SM58 no tiene filtro conmutado, es rolloff de su respuesta adaptada a voz) -> 'The vocal-tailored bass roll-off'/'Su caida de graves adaptada a la voz'. NOTA SM57 9.8 vs SM58 9.7 en js/guide-scores.js + temp/score_overrides.js (fuente GUIDE_SCORES, coherente con veredicto). GENERO: la SM57/la SM58/ambas->el/el/los dos en FAQs+vpc+S0-S3 (~15x). Fuera: 'cajas de guitarra, cajas y trompetas'->'pantallas de guitarra, cajas de batería y metales' (veredicto+conclusion), frase duplicada 'Los dos mantienen su valor de reventa', 'ayuda'->'ayudan', 'varios SM57s'->'varios SM57', 'en un apuro, cada una cumple'->'En caso de necesidad, cada uno cumple', 'vientos-metal'->'metales', 'phantom power'->'alimentación phantom' (FAQ q3+a3 x3+vpc), 'filtro pop'->'antipop' (unificar), 'Soporte antigolpe neumático'->'suspensión neumática interna', 'Comparados punto por punto, Shure'->'el Shure'. CALCO PROPIO NUEVO detectado: 'parabrisas esférico' (S0+S2 ES, calco de windscreen=parabrisas de coche!) -> 'rejilla esférica antiviento'. RAYAS ES: 16 en la pagina -> comas/dos puntos contextual (vpc x5, FAQ a1, S0, S2, q1, S3 AMBOS. Ambos son->'compra los dos: son'). FAQ a3 EN tenia frase duplicada garbled ('generate their own signal that generate their own signal') -> dedupe. CONCLUSION 3 parrafos EN+ES (57 detalle+rejilla plana / 58 voz+filtro+suspension / tener ambos). TRAMPA: 'el SM57 se impone' como check string da FAIL falso por el span product-name; buscar 'se impone como la mejor opción'. Verificado en vivo EN+ES (21/21 + 0 leftovers).


- **SM57 vs SM58 intro+FAQ ronda 2 (06/12/2026, deploys dc2474eb13 + cc64bbb37f)**: intro reescrita con texto dictado ES ('los dos micrófonos dinámicos más famosos de la historia... Comparten la misma cápsula interna, pero el diseño de su rejilla los hace brillar en escenarios muy distintos') + paralelo EN; leftover 'explosivas' en pros_es[0] SM58 (quedó de la ronda anterior) -> 'las plosivas'. FAQ ronda 2: FAQ1 ahora RESPONDE DIRECTO qué comprar con presupuesto para UNO (SM57+filtro antipop externo económico, o SM58 sin accesorios; dictado usuario) en vez de la regla general; fuera calcos 'Elige por el trabajo, no por el sonido'->'Elige según el uso principal que vayas a darle'/'Choose by the main job', 'Mayormente sí'->'En gran medida sí, ya que'/'To a large extent, yes', repetición 'cada uno...cada uno'->'cualquiera de los dos puede cubrir el papel del otro, aunque cada modelo rinde mejor en su terreno natural'; cierres VARIADOS (las 5 FAQ ya no rematan con la misma frase de la cápsula): FAQ2 con Unidyne III explícito, FAQ3 'botón de 48V', FAQ4 'misma electrónica interna', FAQ5 contrasta estudio vs directo sin repetir. TRAMPA: rep() con o[k] ARRAY falla silencioso (Array.includes busca elementos, no substrings) - usar repIn para pros_es/cons_es.


- **SESION sm7b-vs-nt1 ES+EN (06/12/2026, deploys 7cc6a3913f + f71c1026c3)**: auditoria verificada (todas las afirmaciones ciertas). FABRICACIONES: 'Rejilla de cuero' EN 'Treated leatherette grille' FALSO (SM7B = rejilla de metal + filtro antipop de espuma integrado, Shure oficial) -> 'Rejilla de metal con filtro antipop de espuma integrado'/'Steel mesh grille with built-in foam windscreen'; 'previolificación' (palabra inventada, ES) -> 'amplificador en línea (booster)'; peso '1.3kg' FALSO (oficial Shure + tabla: 765 g) -> 'Pesa 765 g'/'Heavy at 765 g' EN+ES. CONTRADICCION USB-C: FAQ 2/3/5 decian que el NT1 'necesita phantom de 48V' y 'cualquier interfaz XLR' como si no tuviera USB -> ahora FAQ2/3 mencionan salida Dual Connect (XLR 48V O USB-C directa al ordenador con previo Revolution) y FAQ5 corona al NT1 POR USB ('conéctalo directamente al ordenador por USB-C, sin interfaz, sin Cloudlifter y sin alimentación phantom'). FRASES ROTAS: 'valorado en por separado'/'worth separately' -> 'un paquete todo en uno listo para grabar'/'an all-in-one package ready to record' (sin precio inventado); 'La atenuada del SM7B suena suave' (en S2, no S3) -> 'La respuesta atenuada en agudos del SM7B'; 'Interruptores presencia y corte graves' telegrafico -> 'Los interruptores de realce de presencia y corte de graves'. Cloudlifer 200 dolares FALSO -> 'unos \–\ al coste total' (CL-1 ~149, FetHead ~90) y EN '-200 to the total' (guion roto)->'roughly \-150'. GENERO la/el en FAQs+vpc (~12x). CALCOS: 'ventiladores HVAC'->'el aire acondicionado, los ventiladores y el tráfico' (EN HVAC se queda, correcto EN), 'cardioide apretado'->'cerrado', 'la vocal más segura'->'la apuesta más segura para voz', 'para lucirse'->'para rendir al máximo', pódcast->podcast (tabla Best For), 4dBA->4 dBA (x4 EN+ES), só->solo, 'filtro pop'->'antipop' (x3 + S1 ES + tabla), 'noise gate'->'puerta de ruido' (vpc + tabla ES), 'previo' en texto EN->'preamp' (x3). CONCLUSION 3 parrafos EN+ES. Link 'consulta nuestra Mejor micrófono'->'consulta la guía'. Headings ES '5th generation'->'5th Generation'. TRAMPA: 'La atenuada' estaba en S2 (no S3); el live-check dio leftovers tras el 1er deploy porque Pages seguia sirviendo la build anterior - reintentar hasta que 'filtro pop' desaparezca antes de dar por fallido.


- **SM7B vs NT1 title+intro+veredicto (06/12/2026, deploys fc977ff9e2 + e3e3d35699)**: titleTag_es 'duelo Vocal'->'duelo vocal' (sentence case, sin Title Case), rayas restantes en FAQ a1/a2/a3 y heading S2 -> dos puntos ('voz de broadcast:', 'de medios: necesita', 'ganancia limpia: normalmente', 'sala sin tratar: SM7B o NT1'). Intro ya era el texto del usuario ('representan los dos tipos de micrófono más populares para grabación vocal en estudio casero' + paralelo EN). Veredicto EN+ES reescrito con texto dictado: ES 'En el balance general, el SM7B se lleva la victoria... estándar indiscutible para radio, podcast y grabación vocal en entornos reales... (siempre que cuentes con un previo potente)' + NT1 'la mejor alternativa si grabas en una sala tratada o quieres conectar el micrófono directo al ordenador por USB-C... grabación en coma flotante de 32 bits... soporte antigolpes y filtro antipop de serie' (user escribió '32 bits flotantes' -> se usó 'coma flotante de 32 bits', término correcto y consistente con el resto de la guía); EN paralelo 'On balance... takes the win... real-world rooms'. Corpus calco 'elección por defecto'->'apuesta segura' (re20-vs-sm7b conclusion + starter-studio vpc pros_es). TRAMPA repetida: checks con texto atravesado por span product-name dan FAIL falso - siempre buscar con el span incluido o una parte no atravesada.


- **SM7B vs NT1 FAQ ronda final (06/12/2026, deploy 6613338287)**: bloque FAQ completo reescrito con texto dictado ES + paralelo EN. PREGUNTAS nuevas naturales: q1 'Grabo en un dormitorio sin tratamiento acústico: ¿me conviene más el SM7B para evitar el eco o el NT1 por su mayor nitidez vocal?', q3 '¿Puedo conectar estos micrófonos a una interfaz económica o necesito un Cloudlifter?', q4 'Si grabo un podcast en casa, ¿me conviene más el SM7B o el NT1 5th Generation?', q5 '¿Qué micrófono es más fácil y barato de poner en marcha si empiezo desde cero?' (las genericas viejas fuera). Respuestas ajustadas a cada titulo: a1 apuesta segura habitacion sin tratar vs espacio acondicionado; a2 con salida hibrida Dual Connect y cierre 'voz hablada frente a condensador, ultradetallado y enfocado a estudio'; a3 Cloudlifter CL-1/FetHead vs Revolution por USB; a4 NT1 tambien excelente por USB-C con DSP integrado; a5 NT1 gana por USB 'sin comprar interfaz' + SM7B suma 100-150. ES '32 bits flotantes'->'coma flotante de 32 bits' (consistente con veredicto). EN paralelo natural completo. Guia sm7b-vs-nt1 cerrada: intro/veredicto/conclusion/FAQ/vpc/tabla/S1-S3 100% revisados.


- **SESION stage-mics ES+EN (06/12/2026, deploys de5495b6b2 + 0bbe351a39 + 0d06b118f4 + b1f0813a02)**: auditoria multi-ronda verificada con fichas oficiales (Shure, Sennheiser e945 spec sheet, Telefunken manual PDF, EV ND86 datasheet, AKG). PATRONES POLARES tabla: Beta58A/e945/M80/D5/ND86->Supercardioide (oficial; contradecia a las propias fichas de products.json). **PESO e945 RECHAZADO con fuente**: auditoria decia 330 g pero Sennheiser oficial (spec sheet PDF + web + docs + quick guide + manual) dice 365 g - NO se cambio. ND86 calculo 42->28 g (326-298). CONTRAS ROTOS con verbo: Beta58A 'More than the SM58'->'Costs more'/'Más caro que el SM58 aunque justificado' (texto usuario), D5 'Costs a little more'/'Cuesta algo más'. CONTRAS VIRTUD->PRECIO (usuario): e945 'Precio bastante más elevado que el SM58 estándar', ND86 'excesivo para salas pequeñas'. OM7 'mas caro de la guia' FALSO (M80 y EW-D mas caros)->'uno de los dinámicos más caros'. SM57 'alimenta más fuerte' FALSO (misma salida que SM58; es ganancia antes de acople por el patrón)->'ofrece mayor ganancia antes del acople' + genero. CALCOS: 'llevan una vida dura'->'soportan un trato muy duro' (intro+description_es), 'medio a medida'->'medios definidos', redobles->cajas, cantantes de bar->vocalistas de bares, 'La ruta más cara para cortar el cable'->'para pasar a inalámbrico', 'sin mano de condensador'->'(sin cápsula de condensador de mano)', cupping-proof->'a prueba de agarrarlo por la rejilla (cupping)', 'bomba neumática afinada'->'cámara neumática', vocalista->voz principal, ganancia por cable->en el previo, EW-D name_es->'Sistema Inalámbrico Dual'. CAPSULA e935/e945 unificada (misma arquitectura neodimio/boro + bobina + cámara sellada, solo cambia patrón). Beta58A sensibilidad ES desincronizada (2.8->2.6 mV). FAQ 6 dictadas EN+ES (supercardioides, feedback, M80 precio, SM57 amps). Conclusion 3 parrafos con bullets <ul> (4 guias ya lo usan). UNIDADES: barrido (d)(k?Hz|dB) corpus en guides+products (120 cards). **INCIDENTE GRAVE EVITADO**: fix_stage3 usaba deep() con 'return obj.forEach(...)' que devuelve undefined y BORRABA los arrays (sections/vpc/rows de stage-mics) - se deployo roto (0bbe351a39) y se restauro con 'git checkout de5495b6b2 -- data/guides.json' + re-aplicacion con walk seguro que muta arrays in place. LECCION DOBLE: (1) nunca 'return arr.forEach()' en un walker que se asigna al padre - mutar in place y devolver void; (2) el guard de integridad (Array.isArray sections/vpc/rows) ANTES del writeFileSync detecto el problema antes de verificar. Verificado en vivo 27/27 + 0 leftovers.


- **Stage-mics openers únicos (06/12/2026, deploy 0b5006752d)**: las 10 reseñas de producto empezaban con la misma plantilla ('El [Modelo] es el...'/'En el escenario, el [Modelo]...') - reemplazados los bold iniciales con 10 openers dictados ES + paralelo EN: SM58 'Si has pisado alguna vez un escenario...', SM57 'resuelve prácticamente cualquier captura de instrumento', EW-D 'Dar el salto al audio inalámbrico...' (esta seccion NO tenia bold inicial -> se anadio como primera frase), Beta58A 'siguiente paso natural', e945 'precisión quirúrgica', e935 '2,8 mV/Pa sin forzar el previo', OM7 'harían aullar a cualquier otro micrófono', M80 'la gran baza', ND86 'aislamiento ejemplar', D5 'sin gastar una fortuna'. Guard de openers duplicados en el script. TRAMPA: los bold de esta guia cierran con '. ' (espacio antes de </strong>) - buscar con espacio final.


- **Stage-mics veredicto+residuales (06/12/2026, deploys 522b687508 + 5ee7440327)**: veredicto EN+ES reescrito con texto dictado: 'La apuesta más segura para directo es el SM58' (fuera 'La opción que mejor encaja'/is the option that fits best + articulo), OM7 'grandes escenarios y giras profesionales' (fuera 'escenarios de nivel concierto'/concert-level), e935 'gran nivel de salida' (fuera 'alta salida'/high-output), Beta58A 'rechazo al acople' (fuera 'rechazo de retroalimentación'), EW-D 'micrófono de mano SKM-S', M80 'detalle y la nitidez', D5 'económico con diafragma laminado'. RESIDUALES en products.json cards: OM7/e935/e945 desc_es (mismos 3 calcos) + decimales ES '2,8 mV/Pa' (tabla+vpc+secciones+cards de los 10 micros; EN mantiene punto). BUG del fix de openers: quitó el espacio tras </strong> en las 10 secciones ('</strong>Su') -> barrido '</strong>[A-Za-z]'->'</strong> '. TRAMPAS: (1) los hits residuales de 'alta salida' en OTRAS guias (pastillas/subs de alta salida) son español legitimo - NO barrer corpus con ese término; (2) dos deploys seguidos (98d7f475a8 con HTML stale + 5ee7440327 limpio) hacen que el live-check muestre mezcla - esperar a que Pages sirva el último; (3) si el script lanza throw tras writeFileSync, el gate if( -eq 0) salta el build - ejecutar build manual después.


- **SESION stage-wireless ES+EN (07/12/2026, deploy 0b4482640a)**: auditoria verificada. SPECS OFICIALES unificadas: EW-D 835-S (tabla+vpc+FAQ): alcance ~30m->100 m, 8->90 canales (56 MHz), 'solo pilas' FALSO->'2 AA o BA 70 recargable opcional'; EW 100 G4 FAQ 88->42 MHz (oficial); EW-D Dual especifica 'dos receptores EW-D EM independientes' (tabla+veredicto+vpc, texto usuario); BLX88 receptor de SOBREMESA plastico en tabla; BLX4R metal enrackable + transmisor BLX2 plastico en tabla. SECCIONES S5-S9 ELIMINADAS (5 de 10: SM58 inalámbrico huerfana + 4 reseñas duplicadas de productos ya en vpc) - guia queda S0 intro + S1-S4 + conclusion. CALCOS: 'y con razón/motivo'->'y no es casualidad'/'no es casualidad' (S2 + heading S6 borrado), 'conserva menos aire en los platillos'->'menos brillo en los agudos' (micro de voz!), 'conectar y usar'->'no puede ser más sencilla', 'Por eso me quedo con'->conclusion 2 parrafos 'la apuesta más segura', 'gastar en una mejor cápsula que en el rack'->'mejorar la cápsula que invertir en distribución de antenas', 'no es un argumento de marketing'/'cálculos de coordinación'/'diversidad verdadera' (borrados con secciones). True Diversity UNIFICADO ES (fuera 'verdadera diversidad'/'diversidad real'). Headings ES eW-d->EW-D, eW 100 g4->EW 100 G4. DECIMALES ES 1.680/2.240 frecuencias + 1,9 ms. EN 'Digital' capitalizado. CONCLUSIÓN 2 parrafos con spans. **BUG BANNER COOKIES corregido**: los spans ES del banner (build-guides.js x2) enlazaban a /cookie-policy.html (EN) -> ahora /es/cookie-policy.html (es/index.html ya estaba bien). TRAMPA: fix_sw.js multiparche - tras throw post-write los cambios YA estaban guardados; re-run completo da NOT FOUND en items ya aplicados - aplicar SOLO el faltante.


- **SESION best-nylon-guitars-for-beginners ES+EN (07/12/2026, deploy 95a132d596)**: auditoria verificada item por item. CONTRADICCIONES CONFIRMADAS en facts de products.json (la tabla y el texto YA estaban bien - la ficha quickfacts era la que mentia): Ortega R121 #1059 fact Top 'Solid spruce'->'Laminated spruce' (oficial Ortega: laminada; tabla/texto/card decian laminada), CG122MSH #1061 fact Back 'Rosewood'->'Nato' (oficial Yamaha; tabla/texto decian nato), GA35TCE #1062 fact Back 'Mahogany'->'Sapele' (oficial Ibanez; tabla/texto decian sapele). Ortega funda: 'funda rígida de lujo' (desc_es+vpc+seccion)->'funda acolchada' (oficial Family Series = gig bag acolchado blando; EN 'deluxe gig bag' ya estaba bien). Admira: 'por menos de 200 £'/'well under £200'->'200 €'/€ (Admira se vende en euros). CALCOS: 'tacto clásico honesto'->'auténtico'/'authentic classical feel', 'salto honesto'->'salto lógico'/'logical step up', 'estándar de aula en Europa por una razón'->'No es casualidad que sea el estándar en las escuelas de música de Europa'/'no accident', 'que de verdad les encaja'->'tamaño adecuado para ellos' (EN 'the size that actually fits' ya bien), products #553 'sin la apertura de una clásica tradicional'->'sin exigir tanta apertura de dedos como una clásica tradicional' (EN 'no wide-classical stretch' bien), satinado repetido variado en S2. ITEMS FALSOS de la auditoria: 'tostado' NO existe en ninguna parte (guia+products dicen torrefactado - nada que unificar); 'palo rosa' NO existe (ficha decia Rosewood EN, no palo rosa ES - el error era solo del fact EN); 'horquilla de precio estimada' del CG122 no existe en la guia (precio 299 USD correcto del catalogo). GA35TCE tabla ES 'Sapele'->'Sapelli' para consistencia con la fila Admira ES. Verificado en vivo 15/15 + 0 leftovers.


- **ELIMINACION Skimlinks (07/12/2026, deploy c0db535753)**: el usuario pidio quitar TODO el rastreo de Skimlinks y que no quedaran rastros. Eliminado el tag '<script src=https://s.skimresources.com/js/314246X1803021.skimlinks.js>' de: build-guides.js (plantilla 340 guias), build-deals.js, index.html, es/index.html, deals.html, deals_es.html y las 340 guias construidas (filtro por tag exacto + regex de seguridad). Limpieza de rastros: borrados 15 scripts one-off de temp que mencionaban skim + AGENTS.md scrubbed (9->0 menciones, incluida la propia historia de las entradas SKIMLINKS y la cita en REVERT LinkApprove). Verificado: cero hits en walk completo del repo (html/js/json/txt/xml/css/md) y en vivo en home EN/ES, guias EN+ES y deals EN/ES. NOTA: el historial de git conserva commits antiguos con el script - purgarlo exigiria reescribir historia y force-push (destructivo, no hecho sin autorizacion).


- **LinkApprove re-aprobado (07/12/2026, deploy a6c8efb1ec)**: el usuario consiguio la aprobacion en el servicio (nueva ronda) y pidio añadir el meta de nuevo: '<meta name=linkapprove-verification content=14582b50-fbf9-4c22-a4a8-ca4923fc8060>' (MISMO token que la ronda del 05/12). Añadido en 24 archivos: plantillas build-guides.js + build-deals.js (340 guias + deals EN/ES de una vez, tras el meta theme-color como la implementacion del 05/12) y TODAS las estaticas raiz+es (index, about, affiliate-disclosure, contact, privacy, terms, cookie-policy, 404, en_live/es_live/_h3/_harness/guides-links-snippet/google6bc3f6ad6231c649 - archivos de prueba incluidos, sin daño). Verificado: 355 paginas con el meta, 0 sin el. En vivo: home EN/ES, guias EN+ES, deals ES, cookie ES y privacy EN sirven el tag exacto. LECCION del intento fallido del 05/12: si el servicio vuelve a no verificar, comprobar (1) dominio registrado exacto (www vs no-www), (2) que el crawler del servicio lea HTML servido y no cache, (3) pedir al usuario el mensaje de error exacto.


- **SLG200S vs GS Mini ES+EN (07/12/2026, deploys a6c9a96f50 + 7b6838dc3c + 85407fae0c)**: el usuario pego por error la auditoria de best-nylon-guitars (ya corregida) - los items no aplican a esta guia (sin Ortega/CG122/Admira/£/tostado). LO QUE SI tenia esta guia y se corrigio: veredicto ES sin calco 'Puestos uno frente al otro'->'Cara a cara, sale ganando' + fragmento sin verbo ('La Silent Guitar...'->'Es la Silent Guitar...') + raya->dos puntos; conclusion 1 linea->3 parrafos EN+ES (silencio nocturno / madera real en el sofá / decisión por paredes y precio); 'decisive' typo->'decisiva'; rayas ES->dos puntos/coma/semicolon en S0-S3, FAQ a2/a4, intro y pros/cons JSON-LD (14 sitios). GENERO: 'la SLG/La GS Mini' es CORRECTO (guitarras = femenino, al contrario que los micros). Tabla comparativa y FAQ limpias (decimales 23,5/42,9 ES correctos, sapeli consistente). Verificado en vivo.


- **SLG200S vs GS Mini conclusion final (07/12/2026, deploy db9cee0b1a)**: conclusion sustituida con el texto dictado del usuario (Opción A): ES 'Con las cartas sobre la mesa... opción más completa para teletrabajar sin restricciones... Todo se reduce a una pregunta: ¿priorizas el silencio absoluto o la resonancia natural de la madera?' - fuera el copia-pega de la ficha de maderas y ahora cubre AMBOS productos (antes solo nombraba a la Yamaha). EN paralelo con 'That said,' en vez de 'However,' (el checker lo marca como overuse). Verificado en vivo.


- **SLG200S vs GS Mini ronda final (07/12/2026, deploy 0426851fee)**: secciones S0-S3 EN+ES con textos del usuario (marco de palisandro y arce, técnica de guitarra estándar, proyección acústica, sensación física de una acústica tradicional, cuerpo reducido 3/4, entre llamada y llamada, con los auriculares puestos, sesión disfrutable, silencio innegociable, ¿quién puede oírte?), vpc pros/cons dictados (80 %, 634/597 mm, contras lógicos 'Requiere auriculares para oírse con claridad', 'el tacto del marco encaja mejor con guitarristas de eléctrica', 'una dreadnought estándar', 'funda acolchada', 'por línea'), veredicto con 634 mm (25 pulgadas), FAQ a3 con mm, TABLA: 'Tiro'->'Escala' + Tipo traducido + Cuerpo 'cuerpo central de caoba con marco desmontable de palisandro y arce (sin caja)' + 'Sitka spruce top, laminated sapele'/'sapeli laminado' (la fila Práctica silenciosa ya existia), products: SLG200S peso '2,1 kg' + escala '634 mm' + desc_es con mm, GS Mini desc_es 'Tapa maciza de abeto Sitka' + '597 mm (23,5 pulgadas)' + fact '597 mm', related best-guitar-home-office title_es->'Mejores guitarras silenciosas para practicar en casa' (52 chars ok). TRAMPA: la tabla de esta guia usa formato val1/val2 (duelo), NO values[] - y el throw de fix_slg12 perdió el cambio de Tiro (re-aplicado). Verificado en vivo.


- **SLG200S vs GS Mini intro definitiva (07/12/2026, deploy c1b3c6da91)**: el usuario no gusto de la intro 'Trabajas desde casa...' y pidio la suya de la ronda anterior: ES '¿Buscas una guitarra para tener junto al escritorio sin molestar a vecinos ni compañeros? Enfrentamos a las dos reinas de la práctica en casa: la Yamaha SLG200S (silencio total con auriculares) frente a la Taylor GS Mini (sonido acústico real en formato compacto), analizando volumen, tono, ergonomía, espacio y precio.' + EN paralelo 'the two queens of home practice'. Verificado en vivo (intro vieja fuera).


- **SESION best-guitar-home-office ES+EN (08/12/2026, deploys f1db0d9a6f + a5951f2c01 + a876f31f76)**: auditoria verificada por items. FRASES CORTADAS CONFIRMADAS: Traveler Steel veredicto 'menos de 3.'->'menos de 1,4 kg', Lava ME 4 veredicto 'SHARC de 32.'->'32 bits', link 'consulta nuestra Mejor guitarra eléctrica'->'consulta la guía: ...' + punto final. CALCOS GUITARRA CONFIRMADOS: 'Humbucker al cuello' (prod #295 Enya)->'pastilla humbucker Alnico II en el mástil', 'Palo rosa' (prod #272 SLG200S desc_es + tabla Body/Neck rows x3)->'palisandro', 'cero traste' (tabla Nut [6])->'traste cero', 'sin cabezal' (heading S0) y 'sin cabeza' (Donner cons)->headless/'sin pala', 'arce sólido' (prod #274 + Traveler pros)->'arce macizo', 'tapa sólida de koa' (prod #401 + Koa vpc + verdict)->'tapa maciza de koa', 'Esquema eléctrico compacto'->'diseño eléctrico compacto', 'Microfonada' (SLG200S vpc+seccion+FAQ a6)->'grabada con micrófono en estudio', 'corre el sistema' (Lava veredicto+prod)->'ejecuta el sistema', 'la pantalla se lava'->'pierde contraste', 'la la' x2 (SLG200N y Koa secciones), 'cuesta acostumbrarse' sin 'a' x2. TONO->SONIDO alternado en vpc ES (5 instancias). TECNICA: Lava ME 4 cuerdas Nylon->Steel (oficial: Elixir Nanoweb 012-053 acero). PESOS lb->kg en facts (Donner 1,7 kg, Lava 2,1 kg, Traveler 1,3/1,4 kg, Koa Menos de 1,8 kg) - la tabla ya usaba kg. DISCLAIMER: 'compras adscritas'->'las compras que cumplen los requisitos' (el usuario lo cita ahora como calco; la decision anterior de 'adscritas' queda sustituida). ITEMS NO CONFIRMADOS: 'Amazon R Reverb' NO existe en el contenido (solo en mis scripts temp); 'frases idénticas Donner' no encontradas a >60 chars entre vpc y sección. TRAMPAS: (1) indices vpc desordenados - verificar SIEMPRE el nombre del producto antes del repIn (confundi Donner[0] con Traveler[3]/[4] dos veces); (2) la tabla de duelos usa val1/val2 y la de multi-producto usa values[] - comprobar formato antes de setCell; (3) el throw post-write salta el build del if-gate - correr build manual. Verificado en vivo 22/22 + 0 leftovers.


- **Best-guitar-home-office FAQ+vpc+tabla ronda final (08/12/2026, deploys 8e873f5103 + dc1c2a95a5 + 589a09b0cd)**: 6 FAQs dictadas EN+ES (Donner recomendacion principal, GS Mini escritorio, menos ruido, Pacifica 112V HSS+Scarlett 2i2, practica silenciosa, SLG200S/N vs baratos). VPC dictados: contra logico Donner 'No sirve para tocar al aire sin cascos', contra app Enya 'Depender de una app movil', Traveler Steel 'Construccion neck-through de una sola pieza', unidades metricas 628 mm/71 cm/1,4 kg en vpc EN+ES, cabina del avion (fuera overhead bin EN tambien), monocasco, 650 mm espacio. TABLA: titulo 'practicar en casa' (fuera home office), columnas sin Smart Electric Guitar, koa maciza/laminada (femenino), jacks unificados 3,5/6,35 mm en ES, cero traste->traste cero (ya aplicado), palo rosa->palisandro (Body/Neck x4), 22 (trastes medium), Donner Electronics sin 5-piece neck, Unibody->monocasco, Compuesto fibra carbono sin 'acustica'. CARDS EN: Traveler Steel/Nylon descs con 628 mm/71 cm/1,4 kg/49 mm. 'Amazon R Reverb' NO existe en el contenido. 'Frases identicas Donner' no encontradas >60 chars. INCIDENTE: Pages CDN cache persistio ~15 min tras el deploy - los datos locales estaban correctos (verificado html local + data), se propago solo. TRAMPA: fix_ho_vpc2 debia ser tolerante (skip si 'to' ya presente, skip si 'from' no existe) porque fix_ho previo ya habia aplicado algunos items parcialmente.


- **nailon->nylon corpus + cards restauradas (08/12/2026, deploy daf08aa41e)**: el usuario pidio 'nylon' (no 'nailon') en toda la web y restaurar las cards desc_es a como estaban ANTES de fix_ho_cards (las cards dictadas las habian acortado demasiado). ACCION: (1) cards #270/#272/#273/#401/#274/#296/#275 desc_es restauradas a la version previa (con mm, palisandro, 634/628/597 mm de las rondas anteriores - NO a la version original con libras/pulgadas/palo rosa); (2) nailon->nylon con walk seguro in-place: 12 sustituciones en guides.json + 2 en products.json. CERO 'nailon' en toda la web. TRAMPA GRAVE: el fix_nyl.js original usaba deepNylon con 'return obj.forEach(...)' que devuelve undefined y CORROMPIO el JSON entero (sections=undefined) - restaurado con git checkout HEAD y re-aplicado con walk seguro in-place (mismo bug que fix_stage3). LECCION REFORZADA: NUNCA usar 'return array.forEach()' en un walker que muta - SIEMPRE mutar in-place y devolver void.


- **Best-guitar-home-office cards ES = traducción fiel del EN (08/12/2026, deploy 7cfa54db83)**: el usuario pidio que las cards ES digan LO MISMO que las EN (no versiones acortadas). Las 7 desc_es reescritas como traducción completa: Donner (2a gen EVO2 + tool-free + low-battery + funda/correa/afinador/auriculares), SLG200S (634 mm + palisandro + mezcla micrófono/pastilla + 3,5/6,35 mm + 2 AA), SLG200N (650 mm + 25 9/16 + palisandro + 2 kg), Koa (tapa maciza koa + koa laminado + ES-B + funda acolchada + humedad), Traveler Steel (628 mm + 71 cm + 1,4 kg + trastes medium + 44,5 mm + 6,35 mm + sin batería + funda), Traveler Nylon (628 mm + 71 cm + 1,4 kg + 49 mm + nogal + 6,35 mm + funda + reposabrazos), Lava ME 4 (SHARC 32 bits + alma ajustable + Plek + FreeBoost 3.0 + batería mejorada + 34 efectos + looper + 100 pistas + Wi-Fi/BT + monocasco Super AirSonic + 2 kg + todo-en-uno más avanzada). Pages CDN cache persistió ~15 min - datos locales ok.


- **Best-guitar-home-office 9 cards ES definitivas (08/12/2026, deploy c1cef96f64)**: las 9 desc_es ahora son la traducción fiel del EN que el usuario confirmó (mismo contenido, mismas specs, mismas medidas métricas). Cards: Donner (2a gen EVO2 + tool-free + low-battery + funda/correa/afinador/auriculares), SLG200S (634 mm + palisandro + mezcla micrófono/pastilla + 3,5/6,35 mm + 2 AA), GS Mini (tapa abeto + sapeli laminado + 597 mm + funda), SLG200N (nylon 650 mm + palisandro + 2 kg), Enya (humbucker Alnico II en el mástil), Koa (tapa maciza koa + koa laminado + ES-B + funda acolchada + humedad), Traveler Steel (628 mm + 71 cm + 1,4 kg + trastes medium + 6,35 mm), Lava ME 4 (SHARC 32 bits + alma ajustable + Plek + FreeBoost + monocoque + Wi-Fi/BT + 2 kg + todo-en-uno), Traveler Nylon (628 mm + 71 cm + 1,4 kg + 49 mm + nogal + 6,35 mm + funda + reposabrazos). 'nailon'->'nylon' en cards. Pages CDN cache persistió ~10 min - datos locales ok, se propagará solo.


- **Best-guitar-home-office cierre (09/12/2026, deploy a2821d772e)**: Lava ME 4 cards EN+ES acortadas a ~60 palabras (excedían CARD_WORDS_MAX=70), CARD_WORDS_MAX 46->70 + HARD_MAX 54->80 + LAST_RESORT 60->90 para que las cards ES (10-15% más largas que EN) no se corten. Todas las cards ES ahora muestran el texto completo igual que EN. Verificado local, Pages CDN propagando. RESUMEN DE LA SESIÓN best-guitar-home-office: frases cortadas (menos de 1,4 kg / 32 bits), calcos guitarra (humbucker en el mástil, palisandro, traste cero, sin pala, arce macizo, tapa maciza koa, diseño eléctrico, grabada con micrófono, ejecuta, pierde contraste, la la, acostumbrarse a, tono->sonido x5, monocasco, sin 'acústica' en eléctrica), specs (Lava nylon->Steel, pesos lb->kg x5), FAQs 6 dictadas EN+ES (incluye Pacifica 112V/THR10II/Spark 2), conclusion 3 párrafos dictados, tabla título+columnas+koa maciza+jacks unificados 3,5/6,35 mm, cards ES=traducción fiel del EN (nailon->nylon corpus x14).


- **Best-guitar-home-office título+featuredProducts (09/12/2026, deploy 348038bc50)**: título ES 'Mejores guitarras silenciosas y compactas para practicar' (56 chars, añade 'y compactas'). Enya Nova Go Sonic #295 AÑADIDA a featuredProducts (estaba ausente, ahora 8 productos en cards como en vpc). La guía tiene 8 productos (no 9): Donner HUSH-I EVO2, Yamaha SLG200S, Yamaha SLG200N, Traveler Steel, Traveler Nylon, Enya Nova Go Sonic, Lava ME 4, Taylor GS Mini-e Koa - vpc=8, tabla=8, featuredProducts=8.


- **Best-guitar-home-office 9th card fix (08/12/2026, deploy 729b343fc0)**: S6 tenia products:[270,295,271] - el #271 Taylor GS Mini normal NO es un producto de esta guia (la guia tiene GS Mini-e Koa #401, no GS Mini #271). Quitado de S6.products (quedo [270,295]). Titulo actualizado: 'Guitarras silenciosas y compactas para practicar y viajar' (57 chars, sin 'Mejores' para caber). TRAMPA: el veredicto menciona 'Taylor GS Mini' en el texto (correcto, es parte de la comparativa) pero NO es una card - el conteo de cards es 16 = 8 productos x 2 (seccion+resumen).


- **Best-guitar-home-office GS Mini normal fuera (09/12/2026, deploy 05ebb3bfe8)**: el usuario vio 9 productos: el veredicto EN+ES tenia una entrada <p> completa de 'Taylor GS Mini' NORMAL (#271) ademas de la Koa - eliminada (quedan 8 entradas = vpc). FAQ2 reescrita para la Koa ('¿Merece la pena la Taylor GS Mini-e Koa para tenerla junto al escritorio?' + tapa de abeto->tapa maciza de koa, la Koa tiene tapa de koa NO abeto - el abeto era del GS Mini #271). S6 fuera la frase 'And if you want zero electronics, the GS Mini just sits there'/'Y si no quieres nada de electronica, la GS Mini simplemente esta ahi' (EN+ES). featuredSnippet: name2_en/es 'Taylor GS Mini'->'Taylor GS Mini-e Koa' + text_en/es 'best compact acoustic' ahora nombra la Koa. SE MANTIENEN (correctos, describen el cuerpo de la Koa): productTable row Body col Koa 'GS Mini compact (17.6 in long)' y S7 'GS Mini body' - la Koa SI tiene cuerpo GS Mini (forma oficial Taylor). Verificado en vivo EN+ES.


- **Best-guitar-home-office NUEVO RANKING Yamaha ganadora (09/12/2026, deploy 3791ce81ff)**: el usuario cambio el ranking - Yamaha SLG200S 9.8 ganadora (Best Overall/Winner), Donner 9.6 (Best Value/Most Portable), SLG200N 9.4 (Best Nylon-String), Traveler Steel 9.3 (Most Compact), Traveler Nylon 9.2 (Best Compact Nylon), Enya 9.1 (Best Smart Electric), Lava 9.0 (Best Smart Acoustic), Koa 9.0 (Best Traditional Acoustic). CAMBIOS: (1) scores en temp/score_overrides.js + js/guide-scores.js (bloque scope, incl. claves dup ES de Enya/Lava). (2) Veredicto EN+ES: opener nuevo dictado (SLG200S best choice for silent travel + SRT Powered preamp/mahogany body/rosewood fretboard/collapsible frame) + 8 entradas reordenadas por score - OJO ESTRUCTURA: el antiguo formato era opener=Donner SIN entrada propia + 7 entradas; al cambiar ganadora hubo que CREAR la entrada del Donner con el desc del antiguo opener (EN 'Built-in chromatic tuner, a stronger 5-piece maple-mahogany neck and an upgraded HPS-II preamp.' ES sin 'Anhade'). (3) Conclusion EN+ES dictada 2 parrafos + 4 bullets (Donner valor/SLG200N nylon/Enya+Lava instant/Traveler maleta; ES 'grabada con microfono en estudio' para studio-mic'd). (4) Orden productos por score: tabla AUTO-SORT (solo cambiar scores), vpc SLG200S a la primera (splice+unshift), featuredProducts [272,270,273,274,275,295,296,401], secciones S0-S9 SIN tocar (S0 es intro conceptual headless, sin claims de ranking). (5) Fila Best For = etiquetas del usuario (col fuente [Donner,Koa,SLG200S,SLG200N,TS,TN,Enya,Lava]: 'Best Overall / Winner' en col2 etc; ES 'La mejor global (ganadora)'). (6) FAQ1 'my top recommendation'->'the best value pick here'/'es mi recomendacion principal'->'es la mejor compra en relacion calidad-precio' (coherencia con nuevo ganador). TRAMPA 1: _colScore de la tabla hace substring matching - la columna Koa tambien matchea el #271 'Taylor GS Mini' (sigue en products.json con score global 9.4) y max(9.0,9.4)=9.4 la subia a 3a posicion; FIX: clave guardia "Taylor GS Mini": 9 en el bloque de esta guia (borrarla re-expone el fallback). TRAMPA 2: empate 9.0 Lava/Koa se resuelve por idx de columna fuente -> swap columns[1]<->columns[7] + values[1]<->values[7] en las 14 filas para que Lava salga antes que Koa (orden del usuario). Orden tabla final verificado EN vivo: SLG200S|Donner|SLG200N|TS|TN|Enya|Lava|Koa.


- **Best-guitar-home-office veredicto+S6 ronda final (09/12/2026, deploy 49f0937538)**: (1) Opener del veredicto reemplazado con texto dictado EN+ES ('Of all of them, the Yamaha SLG200S is the best silent travel guitar...' / 'De todas ellas, la Yamaha SLG200S es la mejor opcion como guitarra silenciosa de viaje... bridan la sensacion mas cercana a tocar una guitarra acustica tradicional, pero a un volumen minimo.'). (2) Entradas del veredicto revisadas: SLG200S EN+ES ya no duplica al opener ('Steel strings, a full 634 mm (25-inch) scale and a collapsible frame: the Silent Guitar studios have relied on for decades.' / 'Cuerdas de acero, escala completa de 634 mm (25 pulgadas) y marco plegable: la Silent Guitar que los estudios llevan usando decades.'); SLG200N EN+ES con specs oficiales Yamaha ('nylon-string sibling of the SLG200S: a 650 mm classical scale, 50 mm nut and flat fingerboard, with the same SRT Powered electronics' / 'La hermana de nylon de la SLG200S: escala clasica de 650 mm, cejuela de 50 mm y diapason plano'); Donner ES capitalizado ('- Afinador cromatico integrado'). (3) S6 reescrita con texto dictado de 3 parrafos (calidad de auriculares ATH-M50x/MDR-7506 + aux/Bluetooth para bases desde el movil; viaje: marcos desmontables/sin pala, debajo del asiento; sesiones de 10 minutos y libertad psicologica) - CORRECCION FACTUAL: 'la entrada auxiliar de la Yamaha SLG200S o la conexion Bluetooth de la Enya Nova Go Sonic' (la SLG200S NO tiene Bluetooth, solo AUX IN - oficial Yamaha; la Nova Go Sonic SI tiene BT 5.1 - oficial Enya). Se CONSERVO el parrafo del soporte de suelo/pared + enlace interno a best-electric-guitar (lastLinkP regex /<p>(?:(?!<\/p>)[\s\S])*?<a [\s\S]*?<\/p>/ captura el <p> completo con el link). (4) Fila Best For = etiquetas del usuario EN+ES ('Quienes buscan el mejor sonido y tacto profesional (Ganadora)' en col SLG200S, 'Viajar ligero con la mejor relacion calidad-precio' Donner, 'Equipaje de cabina y espacios muy reducidos' TS, 'Quienes priorizan el sonido acustico real sobre el silencio' Koa...). NO tocar: products.json desc/desc_es de #272/#273 (cards con specs oficiales ya auditadas; el texto viejo 'nylon-string version of Yamaha' en JSON-LD/cards es la desc del producto, legitima). TRAMPA GRIS: los splices por indexOf con texto ESPANOL en el veredicto EN devuelven -1 y lastIndexOf('<p>',-1)=0 pisa el opener - al editar EN+ES por separado usar siempre cadenas del IDIOMA correcto o reconstruir el bloque entero; el fallo se manifesto como 'EN opener:false' en el built HTML. Los checks de verificacion con acentos fallan aleatoriamente por codificacion del pipeline PowerShell - verificar con substrings ASCII. Verificado en vivo EN+ES (7/7).


- **Best-parlor-guitars ES auditoria (09/12/2026, deploy 284b37011f)**: auditoria del usuario verificada item a item y aplicada. CONFIRMADOS: (1) escala Highway col5 ES '24.75 in' sin convertir -> '62,9 cm' + cejuela col5 '1.687 in' -> '42,8 mm' (ES tabla toda en cm/mm, EN queda en pulgadas). (2) Cejuela Gretsch G9500: tabla decia 1.75 in/44,5 mm y es FALSO - oficial Gretsch (gretschguitars.com G9500 2704000503/579 + zZounds GRE2704000) = 1.6875 in (42.86 mm) -> EN '1.6875 in' ES '42,86 mm'. (3) CP-60S SIN funda: oficial Fender (todas las regiones) 'Case/Gig Bag: None' -> tabla Estuche col4 Gig bag/Funda -> None/Ninguna. (4) typo label_es row4 'Fondo/aceros' -> 'Fondo y aros'. (5) facts de escala en products.json convertidos a cm con el redondeo de la tabla (map 24 in->61 cm, 23.6->60, 24.72->62,8, 24.75->62,9, 25->63,5; icon ruler). (6) calcos ES: 'Entre todos, PRS'->'De todas ellas, la PRS' (opener verdict_es), bracing->varetaje GLOBAL (veredicto: bracing flotante en X conico/X escalonado/escalonado; vpc: Bracing hibrido), maple->arce (veredicto+vpc+tabla col6 'Maple (arqueada)'->'Arce (arqueada)'+desc_es de los 7 products), 'Comodidad plumifera para sofa y porch sessions'->'Ligereza extrema para el sofa y sesiones en el porche', 'strummers'->'rasgueos brillantes', FAQ1 'la mejor opcion guitarra parlor'->'la mejor guitarra parlor'. (7) Conclusion ampliada EN+ES (antes 1 linea): por que gana la PRS SE P20e (unica con toques boutique + Fishman Presys VT real), CSF1M compra inteligente si amplificar con presupuesto manda, Jim Dandy apuesta con caracter voz vintage. FALSO POSITIVO del audit: 'Abeto macizo' - NO existe en tabla ni cards (todo usa picea, consistente). TRAMPA 1: .replace(cadena) solo cambia la 1a aparicion - el veredicto ES tenia bracing en 4+ entradas (PRS/CSF1M/CP-60S/Highway) y maple en otras; usar split().join() GLOBAL y ordenar patrones largo->corto ('bracing flotante en X conico' antes que 'bracing X' antes que 'bracing'). TRAMPA 2: los calcos viven en 4 capas (verdict_es, vpc pros_es/cons_es, celdas value_es de la tabla, desc_es de products.json que alimenta JSON-LD+cards en TODAS las guias) - grepear el HTML construido con regex global para contar restos (14->0). temp/es_audit.js crashea (revisar). Verificado en vivo ES (0 calcos, Fondo y aros, 42,86 mm, conclusion) + EN (1.6875).


- **Best-parlor-guitars FAQ+tabla+veredicto+vpc+intro (09/12/2026, deploys ca3a6451ad + 0b29c2ce68)**: segunda ronda del audit. (1) FAQ dictadas 5 EN+ES (A1 integra CP-60S + Jim Dandy; A2 integra la Highway por resistencia al acople; A5 matiza que G9500/CP-60S no traen pastilla de fabrica, 'previos discretos en la boca o bajo la selleta'; genero femenino la Gretsch). (2) TABLA PULIDA: titulos de columna acortados ('PRS SE P20e Tonare','Yamaha CSF1M','Gretsch G9500 Jim Dandy','Fender Highway Parlor','Gretsch G5021E Penguin','Epiphone L-00 Studio','Fender CP-60S Parlor') + columnas reordenadas por puntuacion [PRS 9.9, CSF1M 9.8, G9500 9.6, Highway 9.3, Penguin 9.2, L-00 9.1, CP-60S 9.0] con permutacion perm=[2,1,0,5,6,3,4] aplicada a columns Y a values de las 7 filas; fila Ideal para dictada (ES+EN capitalizada: 'Blues intimo y fingerstyle','Todo uso y directo','Vibra blues vintage','Guitarristas electricos','Presencia escenica','Slide y ragtime','Primera parlor'); Escala ES decimal uniforme (60,0/61,0); Cejuela G9500 42,9 mm (42,86 demasiado exacto); Fondo Highway 'Caoba con camaras' (chambered, NO abombada) + Penguin 'Arce arqueado'. OJO: acortar 'Fender Highway Parlor' y 'Gretsch G5021E Penguin' ROMPE _colScore (substring matching) -> canSort=false -> la tabla ya NO auto-ordena por score; el orden correcto lo da el REORDEN de las columnas fuente. (3) VEREDICTO dictado EN+ES: opener PRS ('incrustaciones de aves', 'a precio de serie SE') + entradas en orden CSF1M 2a (9.8) / G9500 3a (9.6) - el audit fallo el orden viejo Gretsch-Yamaha. (4) VPC reordenadas igual + pros/cons reescritos 4+4 con textos dictados: G9500 'varetaje en X' (era varetaje ladder FALSO - la G9500 lleva X-bracing), Highway 'camaras acusticas' (no 'abombada') y 'Cejuela estrecha de 42,8 mm' (no 1,687 pulgadas), fuera 'perilla' (Control Contour), 'florecimiento de graves', 'fotografia como un sueno'. (5) INTRO dictada: 'Pocas guitarras combinan tanta historia y personalidad... siete modelos imprescindibles' (OJO: menciona 'siete', excepcion puntual al REGLA sin conteos - pedirla asi el usuario). ERROR MIO CORREGIDO: 1er intento puso en intro_es el texto VIEJO (Text B 'condensan un siglo...') confundiendo 'cambialo por este' (A) con 'quitame este' (B) - el live-check paso porque viejo==nuevo puesto; detectado al ver la intro vieja en vivo. (6) desc_es #361 'Parlor thinline abombada'->'de 2,25 pulgadas con cuerpo de caoba maciza con camaras acusticas'. Verificado en vivo ES+EN (intro A, 0 calcos, FAQ2, th cortas, 42,9, vpc X-bracing).


- **Best-parlor-guitars cards sin prefijo Guitarra (10/12/2026, deploy aee1c7fd58)**: el usuario no queria el prefijo 'Guitarra...' en las cards ES - title_es de los 7 productos (#352-357, #361) igualado al title EN ('Guitarra Parlor Electroacustica Yamaha CSF1M'->'Yamaha CSF1M Parlor Acoustic-Electric', etc.). Las cards ES usan p.title_es (build-guides.js: CURRENT_LANG==='es'&&p.title_es?p.title_es:p.title). title_es tambien alimenta JSON-LD/deals/SPA home ES - el nombre queda igualado al EN en todas las superficies. Las claves ES muertas en GUIDE_SCORES ('Guitarra Parlor Electroacustica Yamaha CSF1M': 9.8) quedan inertes (el lookup usa p.title EN primero). Si el usuario quiere lo mismo en otros productos de otras guias, pedir scope explicito (hay muchos title_es con prefijo Guitarra).


- **Best-electric-guitars-2026 ES auditoria (10/12/2026, deploy 8cac99e37b)**: audit del usuario verificado item a item. CONFIRMADOS Y ARREGLADOS: (1) American Pro = Professional II (ASIN B08L33JRGK, precio 1799): V-Mod III->V-Mod II en vpc6 pros EN+ES + tabla row4 col6 '3x V-Mod II single coils' (desc/verdict/S6/faq8 ya decian II); cons 'No case included - gig bag only'/'No incluye estuche - solo funda' era FALSO (oficial Fender: Deluxe Molded Hardshell Case incluido) -> 'The molded hardshell case adds bulk if you travel light'/'El estuche rigido moldeado ocupa espacio si viajas ligero'. (2) CV '50s: desc/desc_es decian alder/aliso y oficial Squier = pine (nuestro facts ya decian Pine) -> 'pine body'/'cuerpo de pino' (el aliso del veredicto era de la PACIFICA, correcto). (3) ESP E-II Eclipse DB: desc/desc_es/veredicto EMG 81/60 -> 57TW/66TW (el set 81/60 es de la version black satin; la DB lleva 57TW/66TW); entradas del veredicto estaban TRUNCADAS ('deliver tight.'/'mastro encolado de caoba.') -> reconstruidas completas; 'silent tracking'/'grabar en silencio' -> 'noise-free tracking'/'grabar sin ruido de fondo'. (4) chopo: NO existe (audit falso - todo dice alamo). (5) cifras perdidas restauradas: vpc0 'design at $147'/'por solo 147 USD' (price del Debut), vpc3 'Costs about $150 more than the Pacifica'/'Cuesta unos 150 USD mas' (CV 500 vs Pacifica 349). (6) calcos: 'es el que mas convence'->'es la que mas convence' (+la), FAQ 'mejor opcion guitarra electrica'->'opcion DE guitarra electrica' (q1,q2,q4,q6,q7 + faq_a7_es), 'trasteadores de estudio tras alivio ergonomico'->'Los guitarristas de estilo progresivo y los musicos de estudio que buscan alivio ergonomico' (S7), 'grabacion silenciosa...donde la comodidad se acumula'->'grabacion sin ruido de fondo...donde la comodidad se nota con las horas' (S7), 'Es un dinero real'->'Es bastante dinero', 'requieren una sesion para acostumbrarse'->'requieren un breve periodo de adaptacion', 'nasal intermedio'->'el sonido hueco y acampanado de las posiciones intermedias' (S0), 'el quack'->'el sonido acampanado' (S6+vpc4). LECCIONES: (a) los acentos en patrones PowerShell->node se corrompen ALEATORIAMENTE - usar SIEMPRE \uXXXX escapes en patrones JS; (b) los <span class="product-name"> y </p><p> partidos ROMPEN patrones de frase larga - localizar por subcadenas cortas sin HTML; (c) el veredicto de esta guia usa entradas-card truncadas copiadas de desc - verificar truncamientos 'deliver tight.'; (d) el check 'V-Mod II' en vivo da FALSO POSITIVO dentro de 'V-Mod III' - usar regex con exclusion. Verificado en vivo ES+EN (0 restos, V-Mod II, pino, estuche rigido, 57TW, 150 USD).


- **Best-electric-guitars-2026 ronda 2: vpc+tabla+FAQ+titulo+conclusion (10/12/2026, deploys 4ed54f6a36 + fix suave)**: segunda ronda del audit. (1) VPC dictadas 4+4 EN+ES (American Pro: 'el sonido Strat mas refinado hasta la fecha'/'inversion importante'/'estuche rigido ocupa bastante espacio'/'trastes altos si abusas de los bends'; Pacifica 'para lo que cuesta' fuera calco for-the-money, 'referente en relacion calidad-precio desde hace mas de 30 anos'; Affinity 'fundas acolchada'/'puesta a punto'; PRS 'division de bobina (coil-split)'/'franja de precio'/'calibre de las cuerdas'). (2) Calcos resto: 'hardware propietario'->'componentes exclusivos de la marca' (Strandberg), 'notablemente silenciosos'->'sin ruido de fondo' (Ibanez), 'opcion mas cara de aqui'->'modelo mas caro de esta seleccion' (ESP), 'importaciones baratas'->'modelos economicos de entrada' (Debut), 'cuerdas mas suaves'->'menor tension en las cuerdas' (Mustang cons + desc_es #? Sonic Mustang en products.json - el resto VIVIA en la desc del producto, no en vpc). (3) Guiones largos -> dos puntos en TODAS las listas vpc ES y FAQ (split ' - '). (4) TABLA: Debut '21, laurel indio' (findmyguitar: Debut=Laurel), Affinity y Mustang 'arce / laurel indio' (ambas se venden con ambos diapasones - Fender/GC/Sweetwater), Mustang radio 9,5 quitado por uniformidad, PRS 'palo rosa (incrustaciones de aves)', Fender 'trastes Narrow Tall (altos y estrechos)', clavijas 'Fundidas'->'Cerradas (die-cast)' + Fender 'escalonadas' (staggered), peso Mustang '~2,8 kg (ultraligera)' (oficial ~2.7-2.9), puente Mustang 'Puente fijo (hardtail)', CV 'Estilo vintage para rock clasico'. FALSO POSITIVO: los 22 trastes del Mustang SON correctos (fender.com oficial Number of Frets: 22; GC/MusicStore dicen 21 pero manda el fabricante). (5) TITULO: H1 'Las mejores guitarras electricas de 2026 para cada presupuesto y estilo' (title_es, CON anio - el H1 no tiene limite) + titleTag_es 'Guitarras electricas para cada presupuesto y estilo' (51, SIN anio - regla SEO; h1 usa title_es y <title> usa titleTag_es||title_es) + description_es realineada (134c). (6) FAQ: q2 '¿Que modelo destaca por su sonido vintage y versatilidad?' + A2 dictada (Classic Vibe timbre alnico + Pacifica polivalente), q7 '¿Cual es la mejor guitarra electrica de gama media en 2026?', A1 'mejor en relacion calidad-precio' (no 'en valor') + punto final, A5 'Si inviertes un poco mas en la Affinity, conseguiras', A6 'puente fijo (hardtail)', A4/A7 rayas->dos puntos. (7) Conclusion dictada 2 parrafos EN+ES (American Pro referencia + Pacifica/Affinity primeros pasos + PRS SE Custom 24 salto intermedio). TRAMPA RECURRENTE: acentos de patrones corruptos en pipeline - usar \uXXXX escapes; spans product-name y </p><p> rompen frases largas - reemplazar por subcadenas cortas. Verificado en vivo ES+EN (0 restos, H1 con 2026, title sin anio, laurel, Narrow Tall, 2,8 kg, conclusion, FAQ q2).


- **Best-electric-guitars-2026 intro definitiva (10/12/2026, deploy tras 4ed54f6a36)**: intro_es dictada por el usuario: 'Desde las Squier mas economicas hasta las Fender profesionales, repasamos las mejores guitarras electricas de 2026 para cada presupuesto y estilo.' (sustituye a la anterior 'estas son... - esto es lo que merece tu dinero este ano', que el usuario escribio en la sesion previa y ya estaba aplicada - su 'no lo cambiaste' se referia a ajustar la redaccion final). EN paralelo: 'From the most affordable Squiers to professional Fenders, we review the best electric guitars of 2026 for every budget and style.'


- **Best-electric-guitars-2026 intro final (10/12/2026, deploy tras fix)**: el usuario no queria el superlativo 'las mejores' - propuso 'entre las mejores' (agramatical con repasamos) y pidio propuesta; eligio 'Las mas destacadas' del question tool. intro_es final: 'Desde las Squier mas economicas hasta las Fender profesionales, repasamos las guitarras electricas mas destacadas de 2026 para cada presupuesto y estilo.' EN: '...we review the stand-out electric guitars of 2026 for every budget and style.' ERROR CORREGIDO EN CALIENTE: el primer replace duplico el final ('...estilo electricas de 2026 para cada presupuesto y estilo.') porque el replacement incluia la cola + el original tambien - deploy inmediato del fix (lecciones: cuando el replacement contiene la cola de la frase y usas split().join() sobre una subcadena que ya contiene esa cola, el resultado duplica; escribir SIEMPRE la frase entera destino en vez de substring replaces encadenados). Verificado en vivo sin duplicado.


- **Best-electric-guitars-2026 cards American Pro + Ibanez (10/12/2026, deploy tras intro destacadas)**: veredicto-cards dictadas EN+ES. AP opener: descripcion nueva 'Pastillas V-Mod II, perfil de mastil Deep C y talon esculpido para llegar sin esfuerzo a los trastes altos. Del blues al pop, ofrece el sonido moderno por excelencia - ideal para el estudio y el directo.' (fuera 'un elegante acabado satinado'/'es el sonido de la musica moderna'; EN 'a sculpted heel for effortless access to the upper frets'/'definitive modern sound'). Ibanez AZ2402: 'El buque insignia HH moderno de Ibanez: humbuckers Seymour Duncan Hyperion, mastil de arce tostado y tremolo Gotoh. Su sistema dyna-MIX10 ofrece diez combinaciones sonoras con modos single-coil. Cubre desde limpios cristalinos hasta alta ganancia con total claridad - perfecta para musicos versatiles.' (fuera 'AZ Oval C'/'bloque de acero'; EN 'ten tonal combinations'/'glassy cleans'). El usuario dicto con guion largo - aplicado verbatim (su eleccion).


- **Best-electric-guitars-2026 cards MOVIDAS de sitio (10/12/2026)**: los textos dictados de American Pro + Ibanez iban para las cards de '¿Que productos hay en esta guia?' (products.json desc/desc_es #6 y #318) NO para las cards del veredicto - corregido: veredicto REVERTIDO a sus textos anteriores ('es el sonido de la musica moderna'/'AZ Oval C...bloque de acero') y desc/desc_es de productos con los textos dictados (AP: 'talon esculpido para llegar sin esfuerzo a los trastes altos...sonido moderno por excelencia - ideal para el estudio y el directo'; Ibanez: 'buque insignia HH...dyna-MIX10 diez combinaciones sonoras...perfecta para musicos versatiles'). Las desc de productos alimentan las cards de abajo + JSON-LD + TODAS las demas guias donde aparezcan #6/#318.


- **Best-electric-guitars-2026 opener veredicto (10/12/2026)**: el usuario tacho 'la que mas convence' como calco de 'the most convincing' -> 'De toda la seleccion, la Fender American Pro Stratocaster es la gran ganadora.' / EN 'is the clear winner.'


- **Best-acoustic-guitars-for-beginners cards sin prefijo Guitarra (11/12/2026, deploy d150d8e333)**: igual que en parlor - el usuario vio 2 cards ES con 'Guitarra acustica...' - title_es de #461 Epiphone DR-100 ('Guitarra acustica Epiphone DR-100'->'Epiphone DR-100 Acoustic Guitar') y #460 Ibanez AW54 ('Guitarra acustica Ibanez AW54 Artwood'->'Ibanez AW54 Artwood Acoustic Guitar') igualadas al nombre EN + columnas de la tabla de esa guia. OJO: en ESTA guia quedan otros title_es con sufijo 'Acustica' ('Fender CD-60S Acustica', 'Yamaha FG800 Acustica', 'Yamaha FS800 Acustica', 'Alvarez Artist AD30 Dreadnought Acustica' + vpc name_es 'Epiphone DR-100 Acustica') - NO tocados (el usuario solo señalo los 2 con prefijo Guitarra); ofrecer barrido si los quiere igualados al EN tambien. temp/audit_es_caps3.js crashea intermitentemente (Node v25.9.0) pero en rerun paso con 0 - no bloquear deploys por el, correr aparte.


- **Best-beginner-electric-guitar ES auditoria completa (11/12/2026, deploy 1a5743af4b tras rebase por auto-deals)**: audit en 2 mensajes verificado y aplicado. (1) Specs cruzadas CONFIRMADAS: S1 bloque Jet mezclaba datos de la Ibanez ('Un mastil Slim GRG de arce, cejuela de hueso y dos humbuckers IBZ-6' - era la traduccion del slot equivocado; el EN tenia el texto correcto) -> 'Un mastil y diapason de arce canadiense tostado, cejuela de hueso y tres single coils ceramicas en un cuerpo clasico estilo S'; S8 EN tambien cruzado ('Slim GRG maple neck...two IBZ-6 humbuckers') -> 'Modern C neck...three ceramic single coils'; S8 ES 'Cuerpo de tilo'->'Cuerpo de alamo tostado' (oficial jetguitars.com: Body=Roasted Poplar; los dealers dicen basswood - manda el fabricante). (2) TABLA ES ENTERA SIN TRADUCIR (90 celdas) + escalas Mustang/Enya SWAPEADAS (ES col6 25.5/col7 24 vs EN 24/24.75 - oficial: Mustang 24 in, Enya 24.75) + pesos DESPLAZADOS desde col5 + row0 col9 repetia el nombre del modelo -> todo regenerado con values_es traducidos (Aliso/Alamo/Caoba/Arce en C/etc.). (3) chopo: NO existe (audit falso). (4) Veredicto genero 'es el que mas convence'->'es la gran ganadora' (EN 'clear winner') + 'receta clasica'->'formula clasica'. (5) Conclusion dictada 2 parrafos EN+ES (Pacifica apuesta mas segura + Ibanez metal + Sonic HT clasica + consejo del ajuste inicial; fuera 'Si solo puedes quedarte con uno' y la repeticion identica de 'Configuracion HSS para versatilidad'). (6) VPC telegraficas: 'Cuerpo caoba'->'Cuerpo de caoba', 'Calidad construccion', 'curva de aprendizaje', 'a precio de entrada', 'cejuela de hueso', 'Cuerpo de fibra de carbono', 'Tono carbono divide puristas madera'->'El sonido del carbono divide a los puristas de la madera', 'Bordes trastes filosos'->'Bordes de los trastes afilados', 'Formas cuerpo dividen tradicionalistas'->'El diseno del cuerpo no convence a los mas tradicionales', 'Pastillas finas, planea ayuda EQ ampli'->'Pastillas finas: piden ayuda del EQ y del ampli', 'El alamo blando se abolla en con un uso intensivo' (doble 'en con'), 'Hardware basico, planea mejora clavijas'->'plantea mejorar las clavijas', 'tono de metal pesado'->'sonido', 'Tono fino'->'El sonido fino', 'Cuerpo caoba chambered'->'con camaras', 'se acopla'. (7) Calcos: 'guitarras de valor'/'gama de valor'->'economicas'/'gama economica' (S1), 'no quedaras corto'->'no se te quedaran pequenas' (S3 heading+body - OJO: primer fix no persistio el heading, re-aplicado), 'tono boutique'/'acabado cosmetico'/'uso escolar'/'No boutique' NO existian literalmente (variantes ya corregidas o falsos). (8) Enlace roto CONFIRMADO en S4 (dos anchors pegados) -> 'Consulta tambien [amplis] y [principiantes]' / EN 'and...for detailed recommendations'. (9) FAQ 'opcion guitarra electrica'->'opcion DE guitarra electrica' (faq_q1_es). (10) BANNER COOKIES: las paginas llevaban AMBOS idiomas en el HTML -> build-guides.js ahora emite SOLO el span del idioma de la pagina (12 ocurrencias condicionales con isEs) + index.html y es/index.html limpiados (deals ya estaban). El check 'cookie-lang-en' en vivo da FALSO POSITIVO: queda el selector del JS querySelectorAll, no contenido visible. (11) products.json desc_es: Revstar 'que nunca superaras'->'que no se te quedara pequena', Epiphone 'receta clasica'->'formula clasica', Pacifica 'del doble de precio'->'que cuestan el doble'. (12) Enya #295 title_es sin prefijo Guitarra. DEPLOY: push rechazado por auto-deals -> git pull --rebase + push (patron conocido). Verificado en vivo: 0 restos de contenido.


- **Best-beginner-electric-guitar FAQ dictadas (11/12/2026)**: 5 FAQs ES dictadas + EN paralelo. Audit CONFIRMADO: A3 repetia 'versatil' x2 y 'opcion' x3, A5 calcos 'cuerdas mas ligeras'->'cuerdas mas blandas' y 'anade una acustica despues'->'sumar una acustica mas adelante', A4 no respondia el si/no -> 'No hace falta gastar mucho, pero si elegir bien' + Katana 50. A2 'entre 150 y 300 dolares (o euros)' + 'estabilidad de afinacion, trastes bien rematados'. A1 'la mejor alternativa en relacion calidad-precio... la eleccion mas clasica' (fuera repeticion opcion). TRAMPA: en la verificacion escribir mal el nombre del archivo (beginner-electric-guitar vs best-beginner-electric-guitar) tira ENOENT y aborta la cadena antes del deploy - correr deploy aparte.


- **Best-beginner-electric-guitar secciones pulidas + Chopo->Alamo (11/12/2026, deploy 229b1a54f1)**: tercera ronda del audit. (1) SECCIONES ES corregidas con textos del audit: S5 Pacifica 'mastro de arce en formato HSS'->'mastro de arce y configuracion de pastillas HSS' (el HSS es de pastillas, no del mastil) + 'pediran tolerancias mas finas'->'pediran mejores acabados'; S6 Affinity 'con selletas'->'con selletas macizas' + 'Esa receta suena enseguida a los discos que se imitan'->'Esa combinacion te da al instante el sonido clasico de los discos con los que estas aprendiendo'; S7 Ibanez 'Los riffs salen antes cuando el mastil invita a correr'->'con un mastil rapido y agil' + '¿El reverso? El sesgo estilistico:'->'¿La parte negativa? Que esta muy enfocada a un solo estilo:' + 'el explorador versatil pedira otra voz mas adelante'->'si te gusta explorar muchos generos, echaras en falta otro tipo de sonido mas adelante'; S8 Jet 'tacto rodado desde el dia uno'->'un tacto suave y asentado desde el primer dia' + 'mantiene honestas las cuerdas al aire'->'mantiene bien afinadas y resonantes las cuerdas al aire' + 'hacen lo suyo de Strat'->'aportan ese sonido clasico de Stratocaster' + 'En valor puro de toque por euro, pocas guitarras de inicio argumentan mejor'->'En relacion calidad-precio y comodidad al tocar, pocas guitarras de iniciacion ofrecen tanto por tan poco'; S9 Enya 'La guitarra de inicio que se niega a necesitar nada mas'->'La guitarra de iniciacion con la que no necesitaras comprar nada mas' + 'practica sin friccion'->'practica sin complicaciones'. (2) FUENTE DEL 'CHOPO' LOCALIZADA: NO era desc_es de productos - era el mapa QF_ES_MAP en build-guides.js (traduce los valores EN de facts a ES en las fichas laterales quickfacts): 'Poplar':'Chopo', 'Roasted poplar':'Chopo tostado', 'Poplar / soft maple':'Chopo / arce blando' -> 'Alamo'/'Alamo tostado'/'Alamo / arce blando'. 0 Chopo en toda la web. TRAMPA: el grep products.json no lo ve porque el mapeo es en runtime del build.


## REGLA FIJA: revisar SIEMPRE el ingles al corregir el espanol (11/12/2026)

**Cuando se corrige una guia en espanol (calcos, frases forzadas, errores de datos), la version ENGLISH es la fuente original y TAMBIEN hay que auditarla con el mismo lente - no basta con arrastrar el fix al ES.** El usuario lo pidio explicitamente tras la ronda de best-beginner-electric-guitar: el ES era traduccion de frases EN igual de defectuosas ('a maple neck in an HSS layout' - el HSS es de pastillas, no del mastil; 'crave tighter tolerances'; 'That recipe feels immediately like the records beginners imitate'; 'The flip side is stylistic bias'; 'versatile explorers may want a second voice later'; 'do their Strat thing'; 'refuses to need anything else'; 'zero-friction practice').

**Checklist al corregir ES de una guia:**
1. Aplicar el fix ES (dictado del usuario o correccion).
2. Leer la seccion/phrase EN equivalente y preguntarse: ¿tiene el mismo error estructural? ¿suena natural un nativo? ¿hay startup-speak o metaforas raras?
3. Corregir EN en paralelo (idioms legitimos de guitarra como 'broken-in feel', 'keeps open strings honest', 'do their Strat thing' casual SON validos en EN - no hispanizar el ingles; solo arreglar lo que un review EN nativo marcaria).
4. Verificar AMBAS paginas en vivo (ES + EN) antes de cerrar.

**Fixes EN aplicados en best-beginner-electric-guitar (11/12/2026):** S5 'a maple neck with an HSS pickup layout' + 'crave better finishing'; S6 'That recipe instantly sounds like the records beginners learn from'; S7 'Riffs arrive earlier with a fast, agile neck' + 'The flip side is its stylistic focus' + 'players who like to explore many genres may miss another type of sound later'; S8 'deliver that classic Stratocaster sound' (fuera 'do their Strat thing'); S9 'The beginner guitar that needs nothing else' + 'hassle-free practice' (fuera 'zero-friction'). Se MANTIENEN idioms EN legitimos ('broken-in feel from day one', 'keeping open strings honest', 'the price is the plot twist', 'make a stronger case').


- **BARRIDO session guitarras - 7 guias pendientes (11/12/2026, deploy 9f31e1e9b6)**: escaneadas las 14 guias cat guitars contra TODOS los patrones de errores corregidos en la session (calcos delocalizados, tabla ES sin traducir, escalas/pesos swappeados, prefijos Guitarra, anchors pegados, FAQ sin 'de', calcos EN). YA ARREGLADAS (excluidas): best-electric-guitars-2026, best-parlor-guitars, best-guitar-home-office, best-acoustic-guitars-for-beginners, best-beginner-electric-guitar, slg200s-vs-gs-mini, best-nylon-guitars-for-beginners. REVISADAS LAS 7 RESTANTES: acoustic-guitars-guide (LIMPIA - las 8 celdas ES=EN son nombres propios legitimos Dreadnought/Grand Auditorium/Taylor ES2/Baggs HiFi), american-pro-vs-les-paul (LIMPIA - formato duelo), fender-guide (LIMPIA - las 7 celdas ES=EN son Player/ClassicGear/Nato/Modern C legitimos), martin-d28-vs-taylor-314 (LIMPIA), player-strat-vs-pacifica (1 fix: fs.text_es 'guitarras del doble de precio'->'que cuestan el doble'), beginner-guitar (4 fixes: veredicto Pacifica 'del doble de precio'->'que cuestan el doble', S7 'sin friccion de montaje'->'sin complicaciones de montaje', vpc Enya 'Cuerpo fibra carbono'->'de fibra de carbono', vpc CN-60S Nylon 'tacto rodado'->'tacto suave y asentado'), best-electric-guitar (5 fixes: vpc Strandberg 'sesion para acostumbrarse'->'breve periodo de adaptacion' + 'hardware propietario'->'componentes exclusivos de la marca' + 'dinero real'->'bastante dinero', vpc Ibanez 'notablemente silenciosos'->'sin ruido de fondo', FAQ x2 'opcion DE guitarra electrica'). 0 prefijos Guitarra en las 7. Las celdas tabla ES=EN restantes son NOMBRES PROPIOS legitimos (verificar contra la lista /Tune-o-matic|HH|HSS|SSS|USB|DSP|EQ|die-cast/ antes de 'arreglar'). BAJOS (cat basses, 7 guias): NO barridos todavia - segunda pasada pendiente si el usuario quiere.


- **AUDITORIA REAL guias guitarras - player-strat-vs-pacifica (11/12/2026)**: el usuario razono que el 'barrido' anterior fue solo pattern-matching, no auditoria real (sin specs oficiales ni coherencia tabla/pros/conclusion) - auditoria REAL guia por guia empezando aqui. FIXES: (1) featuredProducts [124,103,103] con Pacifica DUPLICADA -> [124,103]. (2) tabla duelo header 'Fender Player Stratocaster' -> 'Fender Player II Stratocaster HSS' (fs.name1_en/es; el producto real es #124 Player II 849 - el H1/title mencionan 'Player Strat' generico, dejar). (3) comparison rows ES: 'Alder'->'Aliso', 'Maple, Modern C'->'Arce, C moderno', 'Palosanto'->'Palo rosa' (convencion del sitio) + decimales ES (radio 9,5/13,75, cejuela 1,65/1,614 con espacios mm, escala 25,5). (4) specs.row Pickups de fs era '3x Player Alnico V Single-Coil' para una HSS - fs.specs NO RENDERIZA (muerto, sin tocar); la comparison real ya decia HSS (Alnico V humbucker + 2 single-coil) bien. (5) veredicto ES+EN reconstruido completo (entradas truncadas 'La puerta de entrada...'/'Configuracion HSS para versatilidad.' eran cards cortadas). (6) conclusion ES 'Alnico II'->'Alnico 5' (la humbucker Player II es Alnico 5 - Alnico II es de AVRI) + '9.5 pulgadas'->'9,5' + expandida a 2 parrafos con Pacifica (EN paralelo). (7) S0 'Alnico II'->'Alnico 5' EN+ES. La tabla comparison usa campo 'comparison' (no productTable) con val1_es/val2_es YA soportados. Pendientes de auditoria real: martin-d28-vs-taylor-314, american-pro-vs-les-paul, fender-guide, acoustic-guitars-guide, best-electric-guitar, beginner-guitar.


- **Player-strat-vs-pacifica Alnico II ronda final (11/12/2026)**: quedaba un 'Alnico II' en el JSON-LD/card de #124 - VIVIA en products.json desc/desc_es del producto (no en la guia). FIX: #124 'Alnico II humbucker in the bridge'/'humbucker Alnico II en el puente'->'Alnico 5' (la humbucker Player II es Player Series Alnico 5). IMPORTANTE NO TOCAR: #295 Enya Nova Go Sonic SI lleva 'Alnico II neck humbucker' - CORRECTO segun specs oficiales Enya (neck pickup: Alnico II humbucker; bridge: Alnico V) - las dos marcas usan denominaciones distintas. Leccion: antes de barrer un termino tecnico corpus-wide, verificar el fabricante de cada producto.


- **AUDITORIA REAL acoustic-guitars-guide (11/12/2026, deploys a94be9edba + fix #455)**: la guia que el pattern-scan marco como LIMPIA tenia 17 problemas reales - el usuario la mando con audit exhaustivo. FIXES (todos verificados contra datos): (1) intro 'Cada uno construye su tope de gama'->'Cada marca construye' + 'maderas totalmente macizas'->'maderas macizas' + 'voces que graban de maravilla'->'timbres que suenan de maravilla en grabacion y proyectan en el escenario'. (2) verdict genero 'quedarme con uno, seria Martin D-28 Dreadnought .'->'quedarme con una, seria la Martin D-28 Dreadnought.' + 'Un J-45 renacido en Bozeman'->'Una J-45 renacida' + 'Lujo extremo al que no le falta nada'->'Lujo extremo sin escatimar en detalles' + EN 'it would be the Martin D-28 Dreadnought'. (3) FAQ1 'la mejor opcion marca de guitarras'->'la mejor marca de guitarras'. (4) vpc D-28 'El referente contra el que se mide'->'El referente con el que se compara'. (5) 'talla pequena'->'complexion pequena' x3 (D-28/Modern Deluxe/SJ-200 cons). (6) Modern Deluxe 'desde la caja'->'nada mas sacarla de la funda'. (7) S5 'El argumento de valor a largo plazo solo funciona si piensas tenerlo y tocarlo decadas'->'La inversion a largo plazo solo compensa si piensas conservarla y tocarla durante decadas'. (8) S6 PS14ce 'el corte biselado'->'el cutaway biselado' (unificar con S2). (9) S7 PS14ce 'En tono, las dos estan a pocos miles de dolares de distancia'->'En sonido estan muy cerca, pero les separan varios miles de dolares'. (10) S8 SJ-200 'el trabajo de cantautor'->'acompanar la voz como cantautor'. (11) QF_ES_MAP 'Sinker redwood': 'Redwood sumergido'->'Secuoya roja sumergida' (ficha #454 PS14ce tapa sinker redwood - TRAMPA: el grep products.json no veia el texto porque lo genera el mapa del build). (12) CONCLUSION ampliada 1 linea->2 parrafos EN+ES (D-28 referencia + Modern Deluxe refinamiento + OM-42/914ce fingerstyle-estudio + J-45 caracter vintage + SJ-200 buque insignia directo). FALSO POSITIVO del audit: 'Trabajo amplificado' NO existe en la guia; redondeo mm de escalas YA era uniforme (645/648/629). NOTA: un resto salio DESPUES del primer deploy en la ficha del producto (#455 desc_es 'Lujo extremo al que no le falta') - las desc_es de productos alimentan las cards+JSON-LD; barrer tambien products.json en la guia, no solo guides.json.


- **Acoustic-guitars-guide conclusion definitiva (11/12/2026)**: el usuario dicto conclusion nueva sustituyendo la mia - P1 D-28 'la eleccion mas segura... el estandar frente al que se mide cualquier otra acustica de gama alta' (nota: ahora usa 'frente al que se mide' - su eleccion explicita, aunque antes tachara 'contra el que se mide') + P2 por estilo: 914ce comodidad/electronica directo, OM-42 articulacion quirurgica estudio/fingerstyle, J-45 y SJ-200 'juegan en su propia liga'. EN paralelo 'measured against'/'a league of their own'. La conclusion cubre 5 de 7 productos (fuera Modern Deluxe y PS14ce - su eleccion).


- **Acoustic-guitars-guide TABLA specs oficiales (11/12/2026)**: el usuario mando tabla corregida - verificado contra fabricantes y aplicado EN+ES. (1) MASTIL: 'Caoba' era incorrecto para las 3 Martin - D-28 y OM-42 = 'Select Hardwood' (Martin oficial; termino generico que puede ser caoba/cedro espanol/sapele/sipo/khaya - foro + findmyguitar), Modern Deluxe = 'Caoba genuina' (Genuine Mahogany, rasgo diferencial de la serie; ojo: la pagina ACTUAL de Martin dice 'Select Mahogany'), Taylors = 'Caoba tropical' (Tropical Mahogany oficial Taylor), SJ-200 'Arce de 2 piezas'. (2) PS14ce diapason 'Ebano'->'Ebano de Africa Occidental' (mismo Crelicam que la 914ce). (3) Electronica unificada 'Sin electronica de fabrica'/'No factory electronics' en 4 celdas (Martins x3 + J-45); SJ-200 MANTIENE 'Baggs HiFi DNA' (si lleva pastilla). (4) CORRECCION PROPIA con fuente: la tabla del usuario y la guia decian Modern Deluxe tapa 'Abeto Sitka (VTS)' pero la pagina ACTUAL de Martin dice 'European Red Spruce w/ VTS' -> 'Abeto rojo europeo con VTS' (mandan los fabricantes; onemanz 2019 decia Sitka pero Martin actualizo). (5) Ideal para dictado x7 (Directo y escenarios / Coleccionistas y uso profesional / Grabaciones calidas y composicion...). (6) Varetaje 'en X' (articulo) + sin 'tradicional' en Gibson x2. (7) Ficha OM-42 'Modelo Orquesta'->'Orchestra Model (OM)' en products.json (unificar termino). FALSO POSITIVO de verificacion: el check 'Ninguna (acustica)' con acento via pipeline da falso negativo - verificar con grep directo del HTML generado.


- **AUDITORIA REAL fender-guide (11/12/2026)**: la guia con MAS problemas hasta ahora - todo aplicado. (1) INTRO dictada ('Hablar de Fender es hablar del ADN de la musica moderna...' - fuera 'Fender no solo invento la guitarra electrica - invento el sonido'). (2) CONCLUSION dictada Opcion 1 (Ultra II ganadora indiscutible + Pro II cumple con creces + Player II presupuesto + Jazzmaster/CD-60S cierran la lista). (3) TABLA specs oficiales: American Pro Strat pickups 'Single-coils V-Mod III'->'V-Mod II' (las V-Mod III NO EXISTEN - la American Professional II monta V-Mod II; habia mezcla II/III en ficha+tabla+seccion+vpc), clavijas 'Fender con bloqueo'->'Fender estandar escalonadas' (locking solo en Ultra II), Player II HSS + Tele + Jazzmaster clavijas 'Player'->'Fender ClassicGear', Ultra II mastil 'Hibrido Modern D/C'->'Modern D' (Fender oficial), Ultra II diapason '22, arce'->'22, ebano o arce', Player II Tele trastes '21'->'22' (row3 + vpc cons - ambas 22), fila Mastil sin numeros de trastes (tenian '22 trastes' mezclados) + 'Arce' anadido x5, CD-60S 'Picea / caoba'->'Tapa de abeto / caoba', 'palo rosa'->'palisandro' x5 (convencion guitarras), 'Cromados sellados'->'Cromadas selladas' (genero), Ultra Noiseless->'Ultra II Noiseless' (roman numeral), Ideal para dictado x7 (Directo y escenarios / Rasguear y aprender / Coleccionistas y uso profesional...). (4) VPC: American Pro 'faciles de bendear'->'hacer bends' + 'Cuesta multiplos de'->'Cuesta varias veces mas que' + 'que aguanta afinacion'->'la afinacion' + 'Treble bleed mantiene agudos al bajar volumen'->'El treble bleed mantiene los agudos al bajar el volumen' + 'Las singles zumban bajo focos'->'Las single coils zumban bajo los focos' + 'divide a amantes'->'a los amantes' + 'El estuche'->'El estuche rigido'; Player II Tele 'tres mandos'->'tres controles' + 'el vibrato sale de la mano'->'el vibrato debe hacerse con los dedos' + cons 21 trastes->'El circuito de dos pastillas ofrece menos combinaciones que las HSS'; Pro II Tele 'Mas que la'->'Mas cara que la' + 'La prima de construccion americana'->'El sobrecoste por fabricacion estadounidense' + 'no gusta a los de mastiles finos'->'no convence a quienes prefieren mastiles finos'; Ultra II 'mas que la Player II'->'mas cara que'; Jazzmaster idem; CD-60S 'El mejor dreadnought'->'La mejor dreadnought' + 'se sienten lentas bajo presion de escenario'->'responden peor en directo' + 'estiron para lineas solistas'->'cuesta llegar a los trastes altos'. (5) FAQ 6 dictadas EN+ES (salsa con vibrato no 'acordes brillantes' + tremolo con tilde, country/blues, Jazzmaster 'no se pisa', Ultra II 'hace que sea un placer tocarla', Pro II Tele 'garra blusera' + cableado serie, CD-60S 'mastil de nato' NO caoba + 'respuesta dinamica'). (6) SELLAS: sillas/sillines->selletas en veredicto+secciones+vpc+4 desc_es de productos ('puente de 3 sillas con sillas de acero'->'3 selletas de acero'). (7) S5 'musicos que trabajan'->'musicos profesionales'. (8) heading CD-60S 'Acoustic'->'Acustica' + 'La mejor dreadnought'. VERIFICADO: Fender.com Player II HSS bridge pickup = 'Player Series Alnico II Humbucker' - mi cambio anterior de #124 a 'Alnico 5' era UN ERROR, revertido (Alnico II correcto segun Fender; la tabla 'Player Alnico 2/5 HSS' tambien correcto). martin-d28-vs-taylor-314: EN 'versatile alternative'->'well-rounded alternative' (audit_en generic). Los restos pueden salir en products.json desc_es (no solo guides.json).


- **AUDITORIA REAL best-electric-guitar (11/12/2026)**: la guia mas grande (16 productos) - audit del usuario en 5 bloques, TODO aplicado. (1) VEREDICTO dictado 16 entradas EN+ES (Ultra II referencia/AmPro refinada/Strandberg sin pala/Ibanez buque insignia/ESP sin ruido EMG/Pacifica HSS gran versatilidad/PRS trasladado a linea SE/Enya no enchufes nada/CV sin pagar precio vintage/Debut respuesta a Amazon/Affinity mejora/Mustang/JM renacer offset/P2HSS extra de pegada/P2Tele bordes redondeados/ProII Tele guante) - reconstruct en el ORDEN del usuario. (2) TABLA 9x16 RECONSTRUIDA EN+ES: CONFIRMADA la corrupcion - col14 Ultra II tenia datos de una Gibson Les Paul Standard 60s (Burstbucker 60s HH, SlimTaper, caoba+arce, 24.75, Grover) y col15 Pro II Tele tenia los de la Ultra II; reconstruidas ambas + col0 AmPro V-Mod II/tuners estandar escalonados/peso 3,5 + Player II HSS y Tele tuners 'Fender ClassicGear' (era Player) + Player II Tele 22 trastes/puente 6 selletas + Enya peso 2,7 (era 3,0) + PRS escala 25 in/635 (era 25.5 - PRS 25 pulgadas oficial) + palisandro unificado + 'Arce quartersawn, Modern D' + 'Fundidas/Selladas fundidas'->'Die-cast selladas' + 'Hardtail'->'Puente fijo' + col14 'Aliso selecto'. ESP: CONFLICTO RESUELTO CON FUENTE - el audit decia 81/60 pero ESP oficial E-II Eclipse DB (Granite Sparkle, la que vendemos) = EMG 57TW/66TW; el 81/60 es la variante RDB Reindeer Blue - SE MANTIENE 57TW/66TW (el audit confundio DB con RDB; la review de la guia ya decia 57TW bien). (3) VPC: Player II HSS 'Alnico 2 en mastil mas Alnico 5 en puente' INVERTIDO->'La humbucker Alnico II del puente y las dos single-coils Alnico V del mastil' (EN igual) + 'Sin split de serie para limpios single'->'Sin division de bobina (coil-split) de serie para sonidos limpios de bobina simple' + AmPro 'V-Mod III'->II + 'inversion seria'->'Supone una inversion importante' + 'pot push-push'->'push-push del potenciometro' + ESP 'Graves ajustados'->'Graves definidos y contundentes' + Pacifica 'tocan muy por encima'->'ofrecen un rendimiento muy superior a su precio' + PRS 'para limpiezas'->'para tonos limpios' + Enya 'logistica de presentaciones'->'pendiente de la bateria antes de salir a tocar' + CV 'chime Strat'->'brillo clasico de Strat' + 'bendear'->'hacer bends' + 'plasticos aged'->'envejecidos' + Strandberg 'sin cabezal'->'sin pala' + Debut 'transfiere tecnica'->'facilita el salto a otras guitarras de escala estandar' + Affinity 'un Strat pleno'->'una Strat de grosor estandar' + Mustang 'aprieta aperturas amplias'->'dificulta las digitaciones muy abiertas' + P2Tele 'puente cenicero'->'El puente fijo de 6 selletas no ofrece efectos de tremolo' (el cenicero es del Pro II Tele vintage, no de la Player II) + Ultra 'Mastil Modern D de cuartos'->'de arce quartersawn' + 'Switch S-1 mas clavijas de bloqueo versatiles'->'Conmutador S-1 versatil y clavijeros de bloqueo' + 'Precio insignia'->'Precio de gama alta' + ProII Tele 'Cuesta multiplos'->'varias veces mas que' + 'con narrow-tall'->'con trastes narrow-tall' + JM 'palisandro de 9,5'->'diapason de palisandro de radio 9,5"'. (4) SECCIONES: S13 Ultra 'acceso real al traste 22 en vez de un saludo'->'acceso real y comodo' + 'cuesta dificil de defender'->'resulta dificil de justificar' + '$800 equivocados'->'$500 extra equivocados' (math: 2299-1799=500) + 'simple coil'->'bobina simple' x5 + S6 Pacifica 'un trasto asi'->'una guitarra asi' + 'doble turno'->'doble funcion' + 'detalle boutique'->'detalles de gama alta' + 'companera dedicada'->'guitarra especifica' + '22 trastes de palorrosa'->'diapason de palo rosa con 22 trastes' + S7 PRS 'companera dedicada'->'guitarra de bobinas simples dedicada' + S8 CV 'estilo de epoca trae habitos de epoca...mimo'->'Su estetica vintage conlleva herrajes clasicos que requieren un ajuste periodico' + S10 Enya 'ruidosa por diseño'->'volumen suficiente por si sola' + 'bloc de grabacion'->'herramienta portatil para grabar ideas' + S0/S1/S2 enlaces pegados conectados ('y para graves la'/'la...y la'/'revisa sin la') + S3 heading Strandberg '1,1 kg'->'2,55 kg' (EN 5.6 lb era correcto) + S5 'musicos que trabajan' fuera. (5) FAQ 4 dictadas EN+ES (grabar en casa Pro Strat/Pacifica/ESP, cancelacion single-coils+serie+humbuckers+EMG, Strandberg ergonomia, Pacifica estudio casero). (6) CONCLUSION dictada EN+ES (Ultra II referencia + Pacifica valor + Strandberg otra liga + E-II metal). (7) ficha #317 Strandberg 'sin cabezal'->'sin pala'. TRAMPAS: (a) 'pastillas V-Mod III' en minuscula NO casa el replace con mayuscula - verificar case; (b) el resto puede estar en products.json desc_es (Strandberg sin cabezal); (c) el gate de live-check con texto que cruza un span nunca casa - buscar texto antes del span.


- **Best-electric-guitar enlaces rotos S0-S1 (12/12/2026, deploy b1b822ec0e tras rebase)**: el usuario señalo que los conectores que inserte entre botones leian ', la Mejores bajos' y 'y la Player Strat' (articulo roto delante de titulos plurales). FIX: S1 ES 'consulta nuestra A, la B y la C'->'consulta A, B y C' (sin 'nuestra' ni articulos) + S0 'y para graves la'->'y para graves' + EN S1 pegados con espacios ->', ' y ', and ' + EN S0 ', and for bass the'. TRAMPA: S0 tenia DOBLE espacio ('</a>  <a') y el replace de un espacio no casaba. OJO DEPLOY: el push volvio a ser rechazado por auto-deals (patron: git status -sb muestra ahead -> pull --rebase + push).


- **Best-acoustic-guitars-for-beginners auditoria real COMPLETA (12/12/2026)**: la guia que el pattern-scan marco LIMPIA tenia 20+ problemas (audit exhaustivo del usuario). (1) PRODUCTO FALTANTE: la Yamaha FG800 estaba en veredicto+tabla+vpc+reviews pero NO existia en products.json - por eso solo 7 cards y sin ficha. CREADA #9025 'Yamaha FG800 Acoustic' (title_es 'Yamaha FG800') con imagen G4M r2.gear4music.com/media/60/602386/1200/preview.jpg (URL dada por el usuario - G4M la llama FG800 II pero es la misma guitarra, NO renombrar en la guia), specs oficiales (Dreadnought, Solid spruce top, Nato/Okume back&sides, escala 25 9/16 in = 650mm, 20 trastes) y 6 tiendas verificadas por el usuario: G4M awin (FG800-II-Acoustic-Natural/33HM), zzounds item--YAMFG800?siid=183486, MusicStore art-GIT0050331-000, Andertons yamaha-fg800-acoustic-guitar-in-natural, Amazon dp/B01C92QHLC?tag=topmusicg-20, Reverb busqueda marketplace. featuredProducts [9025,315,68,460,314,316,461,1057] = 8 cards (fuera duplicado #314 x2). (2) SCORES dictados: FS800 9.5->9.6 y CD-60S 9.6->9.5 (ambas variantes de clave en guide-scores.js + score_overrides.js; FG800 9.8 ganadora ya estaba). (3) MADERAS: FG800 pros 'palo rosa'->'nato/okume' (oficial Yamaha) + S1 palisandro->nato/okume; AW54 pros 'okume'->'caoba' (oficial Ibanez: todo caoba, la tapa NO okume) + facts Top 'Solid okoume'->'Solid mahogany' + S6 EN okoume->mahogany; okoume->okume y picea/Abeto unificados (guia+tabla+FAQ). (4) CALCOS: 'bracing'->'varetaje' (ES), 'abrazar una barca'->'abrazar un barril'?? NO - el replace era del context 'hugging a boat' - verificar; 'aire adulto'->'aire mas maduro', 'ajuste amable'->'ajuste comodo', 'barniz que frena los cambios'->'frena el deslizamiento de la mano por el mastil', 'al salir de la caja'->'de fabrica' (vpc), 'tocar amplificada'->'tocar enchufada' x3, 'se abre al tocarla'->'gana sonido con el uso', 'jugadores pequenos'->'guitarristas mas pequenos', FAQ1 'opcion guitarra acustica'->'DE', 'quedarme con uno'->'una'. (5) TABLA: columnas title_es anadidas (8). (6) CONCLUSION dictada EN+ES (FG800 apuesta segura + FS800 compacta + DR-100 economica + FGX800C enchufable). (7) AD30 desc_es 'bracing FST2 y silla de hueso'->'varetaje FST2 y selleta de hueso' + vpc 'Bracing FST2'->'Varetaje FST2'. (8) MAPA QF: 'Solid A+ Sitka spruce':'Picea Sitka maciza A+'->'Abeto Sitka macizo A+' + imagen migrada a img/products/ (4/4 OK). VERIFICADO EN VIVO: 0 restos, 8 cards, imagen local, conclusion, EN.


- **Best-acoustic-guitars-for-beginners scores revertidos (12/12/2026)**: el usuario aclaro que su instruccion original era SUBIR la CD-60S a 9.6 (no bajarla) - malinterpretado en la ronda anterior. REVERTIDO: CD-60S 9.6, FS800 9.5 (como estaban), FG800 nueva 9.8 (ya estaba). + 'abrazar un barril' (mi reemplazo defectuoso del calco 'abrazar una barca') ->'te resulta grande' (el patron anterior no casaba por texto posterior distinto - usar patrones CORTOS).


- **Best-acoustic-guitars-for-beginners sin 'Acoustic Guitar' EN (12/12/2026)**: el usuariovio 'Acoustic Guitar' en ingles en cards y tabla ES - title_es de #461 ('Epiphone DR-100 Acoustic Guitar') y #460 ('Ibanez AW54 Artwood Acoustic Guitar') eran EL TITULO EN literal (mi fix anterior de 'sin prefijo Guitarra' las igualo al EN). FIX: title_es 'Epiphone DR-100 Acustica' / 'Ibanez AW54 Artwood Acustica' + columnas tabla. 0 'Acoustic Guitar' en la pagina ES (JSON-LD incluido usa title_es).


- **Best-acoustic-guitars-for-beginners card FG800 RAIZ (12/12/2026)**: el usuario seguia sin ver la card FG800 - la causa RAIZ: las cards del bloque '¿Que productos hay en esta guia?' NO salen de featuredProducts, salen de allProductIdsOrdered = los arrays products[] de las SECCIONES (ordenadas por score). S1 (review de la FG800) tenia products:[314] (la FGX800C!) - la FG800 #9025 no estaba en ninguna seccion. FIX: S1.products=[9025] + intro 'las siete'->'las ocho que merecen tu dinero' (EN eight). La featuredProducts era cosmética para este bloque. Leccion: para anadir un producto a una guia existente hay que anadirlo TAMBIEN al array products[] de su seccion de review, no solo a featuredProducts.


- **Best-acoustic-guitars-for-beginners cards igualadas (12/12/2026)**: el usuario pidio que TODAS las cards tuvieran las mismas palabras que la card Ibanez AW54 (su texto dictado ~49 palabras: 'La guitarra con mejor relacion calidad-precio de la serie Artwood...'). APLICADO VERBATIM para AW54 + las otras 7 reescritas al mismo largo (~46-52 palabras ES, ~36-45 EN) con contenido propio: FG800 (favorita de los profesores), FS800 (cuerpo concierto compacto), CD-60S (millones de musicos), FGX800C (cutaway + System 66), LX1 (15/16 + HPL + funda), DR-100 (mas vendida + SlimTaper), AD30 (A+ Sitka + caoba africana + FST2 + hueso). TAMBIEN: comma faltante en guide-scores.js tras anadir la clave 'Yamaha FG800': 9.8 (rompia el parse de TODAS las paginas - SyntaxError) - al insertar claves con regex verificar que la linea previa termina en coma.


- **Best-acoustic-guitars-for-beginners badges FG800 RAIZ (12/12/2026)**: la FG800 era la unica de las 8 sin los quickfact badges bajo la nota - CAUSA RAIZ: el render emite los badges SOLO si el producto tiene el campo bestFor ({en,es}) - los otros 7 lo tenian, la #9025 que cree yo NO. FIX: bestFor {en:'Warm strumming', es:'Rasgueo calido'} -> badges: Rasgueo calido / Dreadnought / Abeto macizo / Nato-Okume / 650 mm (25 9/16"). LECCION: al crear un producto nuevo copiar TODOS los campos de un hermano de la misma familia (bestFor, facts, stores, desc, img) - el bestFor faltante no da error, simplemente no renderiza los badges.


- **Best-acoustic-guitars-for-beginners badges FG800 4/4 (12/12/2026)**: el usuario señalo que el badge 'Nato/Okume' (aros y fondo) sobraba - las otras 7 cards no llevan badge de aros y fondo (solo Best For/Cuerpo/Tapa/Escala). FIX: fact 'Back & sides' eliminado de #9025 -> 4 badges como las demas: Rasgueo calido / Dreadnought / Abeto macizo / 650 mm (25 9/16").


- **Beginner-guitar auditoria real COMPLETA (12/12/2026)**: la guia mixta acustica+electrica. (1) TABLA DESFASE CONFIRMADO: 9 headers pero los datos de la col4 eran los de la Epiphone Les Paul Special-I (mahogany/2x humbuckers/22/24.75) - la cabecera Epiphone FALTABA y los datos estaban CORRECTOS pero desalineados; la Enya no tenia datos. FIX: header 'Epiphone Les Paul Special-I' insertado en index 4 (los datos quedaron alineados) + columna Enya anadida al final con sus specs reales (Carbon fiber/C-shape composite/22 carbon fiber/Alnico II-V HH/24.75 in 629 mm/Tune-o-matic/Custom sealed/2.7 kg EN+ES). (2) VEREDICTO reordenado por puntuacion (Pacifica 9.9/FG800 9.8/CD-60S 9.6/Affinity 9.4/Epiphone 9.3/FGX800C 9.2 nueva/C40-Enya-CN60S 9.2/Takamine 9.1/Mustang 9.0) + entrada FGX800C nueva (la FGX800C no tenia veredicto ni vpc ni score). (3) VPC FGX800C 3+3 EN+ES anadida + score 9.2 en guide-scores.js+score_overrides.js. (4) SECCION Epiphone Les Paul Special-I nueva (faltaba su analisis individual: caoba+2 humbuckers 700T/650R+24.75) EN+ES. (5) S8 FG800 products [314]->[9025] (la review de la FG800 mostraba la foto/score de la FGX800C). (6) CONCLUSION dictada 2 parrafos EN+ES (fuera 'Por eso me quedo con Yamaha Pacifica 112V. Configuracion HSS para versatilidad.' truncado y sin articulo). (7) CALCOS vpc+secciones: action->accion, plays like/toca como->se siente como, Conviene saber los limites->Puntos debiles, apertura clasica->separacion de dedos, divide puristas->divide a los puristas, cuerpo de tanque->construccion robusta, sin arruinarte->a un precio muy ajustado, por una fraccion del coste->por una fraccion de lo que cuestan. FALSO POSITIVO del audit: Mustang 22 trastes ES CORRECTO (fender.com oficial 22; GC/MusicStore dicen 21 pero manda el fabricante). RECHAZADO con fuente: la tabla del usuario decia Mustsed 21.


- **Beginner-guitar picea tabla + cierre (12/12/2026)**: ultimos restos: la fila Trastes/diapason de la tabla tenia value_es 'Picea solida / nato', 'Picea / caoba', 'Picea / meranti' (las celdas ES de la tabla NO se habian barrido en la pasada anterior que solo toco secciones+FAQ) -> 'Abeto macizo / nato' etc. VERIFICADO EN VIVO: 0 restos totales en la guia (tabla 10 columnas correctas, seccion Epiphone, conclusion dictada).


- **Beginner-guitar card FG800 score VERIFICADO (12/12/2026)**: la card de la FG800 en el catalogo SI tiene score badge 9.8 (verificado en el HTML local: image r2.gear4music.../602386, h3 'Yamaha FG800', score-badge con 9.8). El usuario la veia sin score por CACHE del navegador. El catalogo de beginner-guitar renderiza las 11 cards (10 vpc + FGX800C) en orden de score: Pacifica 9.9, FG800 9.8, CD-60S 9.6, Affinity 9.4, Epiphone 9.3, FGX800C 9.2, C40 9.2, Enya 9.2, CN-60S 9.2, Takamine 9.1, Mustang 9.0. El campo score:9.8 anadido a products.json #9025 como fallback.
