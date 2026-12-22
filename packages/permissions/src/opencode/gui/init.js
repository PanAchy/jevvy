// OpenCode Desktop loads this file as it is, so it stays plain CommonJS with no dependencies.
const plugin = require("@opencode/plugin");
const ui = require("@opencode/ui");

const RPC = "jevvy.permissions.control";
const RETRY_SECONDS = 5;
const BLINK_SECONDS = 0.25;
const UNKNOWN = Object.freeze({ enabled: undefined, help: "Jevvy Permissions status is unavailable on this server." });

function describe(output) {
    if (output.problem !== undefined) return { enabled: undefined, help: output.problem };

    if (output.enabled === true && output.idle === true) {
        return { enabled: undefined, help: "Jevvy Permissions has nothing to review. Run /jevvy for details." };
    }

    if (output.enabled === undefined) return UNKNOWN;

    return { enabled: output.enabled, help: `Jevvy Permissions auto-review is ${output.enabled ? "on" : "off"}. Click to change it for this whole server.` };
}

module.exports = plugin.defineWindow((ctx) => {
    const Server = ctx.GetService("Server");
    const Sessions = ctx.GetService("Sessions");
    const Toast = ctx.GetService("Toast");
    const changed = ctx.CreateSignal();
    let target = null;
    let status = UNKNOWN;
    let dimmed = false;
    let request = 0;
    let toggling = null;
    let blink = 0;
    let reported;

    function report(problem) {
        if (problem !== undefined && problem !== reported) {
            Toast.Show({ title: "Jevvy Permissions", description: problem, variant: "error" });
        }

        reported = problem;
    }

    // Blinks twice, so a change made elsewhere is noticed.
    async function pulse() {
        const current = ++blink;

        for (const next of [true, false, true, false]) {
            await task.wait(BLINK_SECONDS);

            if (current !== blink) return;
            dimmed = next;
            changed.Fire();
        }
    }

    function show(next) {
        const previous = status;

        if (previous.enabled === next.enabled && previous.help === next.help) return;
        status = next;

        if (previous.enabled !== next.enabled) {
            blink++;
            dimmed = false;

            if (previous.enabled !== undefined && next.enabled !== undefined) task.spawn(pulse);
        }

        changed.Fire();
    }

    async function call(method) {
        if (target === null) return undefined;
        const current = ++request;
        const response = await Server.RpcAsync(RPC, method, undefined, target);

        // Another session or a newer request took over while this one waited.
        if (current !== request) return undefined;

        const output = response.ok && response.json ? response.json.output : undefined;
        show(output ? describe(output) : UNKNOWN);

        if (output) report(output.problem);

        return response;
    }

    function refresh() {
        if (toggling === null) task.spawn(call, "get");
    }

    async function toggle() {
        if (toggling !== null || target === null) return;
        const current = target;
        toggling = current;

        try {
            const response = await call("toggle");

            if (response !== undefined && !response.ok) {
                Toast.Show({ title: "Jevvy Permissions", description: "Could not confirm the change. Check the status before trying again.", variant: "error" });
            }
        } finally {
            if (toggling === current) toggling = null;
        }
    }

    function follow() {
        const session = Sessions.Routed();
        const next = session ? { server: session.serverId, directory: session.directory } : null;

        if (next && target && next.server === target.server && next.directory === target.directory) return;
        target = next;
        request++;
        toggling = null;
        reported = undefined;
        show(UNKNOWN);
        refresh();
    }

    // Server plugins load after the window connects, and a setup problem can be fixed at any time.
    function retry() {
        if (status.enabled === undefined) refresh();
        task.delay(RETRY_SECONDS, retry);
    }

    Sessions.RoutedChanged.Connect(follow);
    Server.Connected.Connect(refresh);
    Server.OnEvent(`rpc.${RPC}.changed`, { allServers: true }).Connect(refresh);

    ctx.AddCommand({
        id: "toggle",
        title: "Toggle Jevvy Permissions",
        requiresSession: true,
        run: () => { task.spawn(toggle); },
    });

    ctx.AddSlot({
        id: "status",
        at: "session.header",
        render: (view, props) => {
            const session = Sessions.Routed();

            if (!props.active || !session || session.id !== props.sessionId) return null;

            return view.Memo("jevvy", changed.Version(), () => ui.row({
                h: 28, px: 8, radius: 6, align: "center", shrink: false, focusable: true,
                hover: "surface-hover", press: "surface-press", cursor: "pointer",
                role: "button", label: status.help, help: status.help, opacity: dimmed ? 0.35 : 1,
                onPress: view.Handler(() => { task.spawn(toggle); }),
            }, [
                ui.text("Jevvy", {
                    size: 12, noWrap: true,
                    color: status.enabled === undefined ? "text-weak" : status.enabled ? "status-success" : "status-danger",
                }),
            ]));
        },
    });

    follow();
    task.delay(RETRY_SECONDS, retry);
});
