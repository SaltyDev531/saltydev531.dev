// Fake API for the public demo. Everything stays in the visitor's browser.
const now = Date.now();
const ago = (ms) => new Date(now - ms).toISOString();
const H = 3600e3,
  D = 24 * H;

const commands = [
  {
    name: "discord",
    aliases: ["dc"],
    response: "Join the community: discord.gg/example",
    enabled: true,
  },
  {
    name: "socials",
    aliases: [],
    response: "Follow along on YouTube and Twitch!",
    enabled: true,
  },
  {
    name: "uptime",
    aliases: ["up"],
    response: "Stream has been live for a while.",
    enabled: true,
  },
  {
    name: "lurk",
    aliases: [],
    response: "Thanks for lurking!",
    enabled: false,
  },
];

const regulars = {
  active: [
    { id: "1", displayName: "SampleViewer1", grantedAt: ago(30 * D) },
    { id: "2", displayName: "SampleViewer2", grantedAt: ago(12 * D) },
    { id: "3", displayName: "SampleViewer3", grantedAt: ago(2 * D) },
  ],
  blocked: [{ id: "4", displayName: "SampleViewer4", revokedAt: ago(5 * D) }],
};

const groups = [
  {
    streamId: "s1",
    title: "Building a chat bot",
    game: "Software and Game Development",
    startedAt: ago(2 * H),
    vodUrl: null,
    vodId: null,
    bookmarks: [
      {
        id: "b1",
        note: "Fixed the timeout bug",
        createdByName: "SampleMod",
        positionSeconds: 1325,
        markerCreated: true,
      },
      {
        id: "b2",
        note: "Funny chat moment",
        createdByName: "SampleViewer1",
        positionSeconds: 3725,
        markerCreated: true,
      },
    ],
  },
  {
    streamId: "s0",
    title: "Dashboard work",
    game: "Software and Game Development",
    startedAt: ago(7 * D),
    vodUrl: null,
    vodId: null,
    bookmarks: [
      {
        id: "b3",
        note: "Started the stats page",
        createdByName: "SampleMod",
        positionSeconds: 600,
        markerCreated: false,
      },
    ],
  },
];

const modActions = [
  {
    type: "link_timeout",
    viewerName: "spambot123",
    messageText: "free stuff at example.com/win",
    detail: "2nd offense",
    timeoutSeconds: 600,
    succeeded: true,
    occurredAt: ago(25 * 60e3),
  },
  {
    type: "link_delete",
    viewerName: "newviewer",
    messageText: "check out example.com",
    detail: "",
    timeoutSeconds: 0,
    succeeded: true,
    occurredAt: ago(50 * 60e3),
  },
  {
    type: "word_delete",
    viewerName: "someone",
    messageText: "[removed word filter match]",
    detail: "",
    timeoutSeconds: 0,
    succeeded: true,
    occurredAt: ago(70 * 60e3),
  },
  {
    type: "link_delete",
    viewerName: "anotherviewer",
    messageText: "example.org/page",
    detail: "",
    timeoutSeconds: 0,
    succeeded: false,
    occurredAt: ago(90 * 60e3),
  },
  {
    type: "word_timeout",
    viewerName: "troll42",
    messageText: "[removed word filter match]",
    detail: "",
    timeoutSeconds: 300,
    succeeded: true,
    occurredAt: ago(15 * 60e3),
  },
  {
    type: "word_ban",
    viewerName: "spammer99",
    messageText: "[removed word filter match]",
    detail: "",
    timeoutSeconds: 0,
    succeeded: true,
    occurredAt: ago(5 * 60e3),
  },
];

const n = (t) => modActions.filter((a) => a.type === t && a.succeeded).length;

const summary = () => ({
  bootId: "demo",
  user: "demo",
  via: "key",
  warnings: [],
  stream: { status: "live", source: "twitch", startedAt: ago(2 * H) },
  youtube: { status: "live", quotaUsed: 1200, quotaBudget: 10000 },
  commandUses: {
    total: 87,
    top: [
      { name: "discord", uses: 41, twitch: 30, youtube: 11 },
      { name: "socials", uses: 28, twitch: 20, youtube: 8 },
      { name: "uptime", uses: 18, twitch: 12, youtube: 6 },
    ],
  },
  links: {
    removed: n("link_delete") + n("link_timeout"),
    failed: modActions.filter((a) => !a.succeeded).length,
    pending: 0,
  },
  wordActions: {
    deleted: n("word_delete"),
    timeouts: n("word_timeout"),
    bans: n("word_ban"),
    failed: 0,
  },
  regulars: { active: regulars.active.length, addedThisWeek: 2 },
  commands: {
    total: commands.length,
    enabled: commands.filter((c) => c.enabled).length,
    list: commands,
  },
});

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });
const ok = (message) =>
  json({ message: `${message} (demo only, resets on reload)` });

const realFetch = window.fetch.bind(window);
window.fetch = async (input, init = {}) => {
  const raw = typeof input === "string" ? input : input.url;
  const at = raw.indexOf("/api/");
  if (at === -1) return realFetch(input, init);
  const path = raw.slice(at).split("?")[0];
  const body = init.body ? JSON.parse(init.body) : {};

  switch (path) {
    case "/api/me":
      return json({ user: "demo" });
    case "/api/login":
    case "/api/logout":
      return json({});
    case "/api/summary":
      return json(summary());

    case "/api/commands": {
      const c = commands.find((x) => x.name === body.name);
      if (body.action === "add")
        commands.push({
          name: body.name,
          aliases: [],
          response: body.response,
          enabled: true,
        });
      else if (c && body.action === "edit") c.response = body.response;
      else if (c && body.action === "enable") c.enabled = true;
      else if (c && body.action === "disable") c.enabled = false;
      else if (c && body.action === "delete")
        commands.splice(commands.indexOf(c), 1);
      else if (c && body.action === "addalias") c.aliases.push(body.alias);
      else if (body.action === "deletealias")
        commands.forEach(
          (x) => (x.aliases = x.aliases.filter((a) => a !== body.alias)),
        );
      return ok("Saved");
    }

    case "/api/mod-actions":
      return json({
        streamStartedAt: ago(2 * H),
        streamEndedAt: null,
        actions: modActions,
      });

    case "/api/regulars": {
      if (init.method === "POST") {
        if (body.action === "add") {
          regulars.active.push({
            id: String(Date.now()),
            displayName: body.login,
            grantedAt: ago(0),
          });
        } else if (body.action === "remove") {
          const i = regulars.active.findIndex((r) => r.id === body.id);
          if (i > -1)
            regulars.blocked.push({
              ...regulars.active.splice(i, 1)[0],
              revokedAt: ago(0),
            });
        } else if (body.action === "unblock") {
          const i = regulars.blocked.findIndex((r) => r.id === body.id);
          if (i > -1)
            regulars.active.push({
              ...regulars.blocked.splice(i, 1)[0],
              grantedAt: ago(0),
            });
        }
        return ok("Done");
      }
      return json({ enabled: true, ...regulars });
    }

    case "/api/bookmarks": {
      if (init.method === "POST") {
        for (const g of groups) {
          const i = g.bookmarks.findIndex((b) => b.id === body.id);
          if (i === -1) continue;
          if (body.action === "edit") g.bookmarks[i].note = body.note;
          if (body.action === "delete") g.bookmarks.splice(i, 1);
        }
        return ok("Done");
      }
      const shown = groups.filter((g) => g.bookmarks.length);
      return json({
        total: shown.reduce((n, g) => n + g.bookmarks.length, 0),
        groups: shown,
      });
    }

    default:
      return json({ message: "Not available in the demo" }, 404);
  }
};
