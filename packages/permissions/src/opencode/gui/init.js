// OpenCode Desktop loads this file as it is, so it stays plain CommonJS with no dependencies.
const plugin = require("@opencode/plugin");
const ui = require("@opencode/ui");

const RPC = "jevvy.permissions.control";
const POLL_SECONDS = 5;
const BLINK_SECONDS = 0.25;
const ANSWER_SECONDS = 10;
const UNKNOWN = Object.freeze({ enabled: undefined, help: "Jevvy Permissions status is unavailable on this server." });

function describe(output) {
    const inactive = output.problem ?? output.idle;

    if (inactive !== undefined) return { enabled: undefined, help: inactive };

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
    let reading = 0;
    let outdated = false;
    let blink = 0;
    let reported;

    function report(message) {
        if (message !== undefined && message !== reported) {
            Toast.Show({ title: "Jevvy Permissions", description: message, variant: "error" });
        }

        reported = message;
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

    async function call(method, asked) {
        if (target === null) return undefined;
        const current = ++request;

        // One lost answer would otherwise keep an outdated state on screen for good.
        const response = await Promise.race([
            Server.RpcAsync(RPC, method, undefined, target),
            task.wait(ANSWER_SECONDS).then(() => ({ ok: false })),
        ]);

        // Another session or a newer request took over while this one waited.
        if (current !== request) return undefined;

        const output = response.ok && response.json ? response.json.output : undefined;
        show(output ? describe(output) : UNKNOWN);

        // Asking always gets an answer, even one that was shown before.
        const answer = asked ? output?.problem ?? output?.idle ?? output?.warning : undefined;

        if (answer !== undefined) reported = undefined;

        if (!asked && output) report(output.problem ?? output.warning);
        else if (answer !== undefined) report(answer);

        return response;
    }

    async function read() {
        const current = request + 1;
        reading = current;
        outdated = false;

        try {
            await call("get", false);
        } finally {
            if (reading === current) {
                reading = 0;

                if (outdated) refresh();
            }
        }
    }

    // Waits for the answer under way, since replacing it each time would never show one from a slow server.
    function refresh() {
        if (reading !== 0) outdated = true;
        else if (toggling === null && target !== null) task.spawn(read);
    }

    async function toggle() {
        if (toggling !== null || target === null) return;
        const current = target;
        toggling = current;
        reading = 0;

        try {
            // Pressing a neutral indicator asks why, so it must not turn off a review that works by now.
            const response = await call(status.enabled === undefined ? "get" : "toggle", true);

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
        reading = 0;
        reported = undefined;
        show(UNKNOWN);
        refresh();
    }

    // Finds plugins that load late and configuration changes, which send no event.
    function poll() {
        refresh();
        task.delay(POLL_SECONDS, poll);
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
    task.delay(POLL_SECONDS, poll);
});
