const original = global.fetch,
  users = new Map();
const db = (async () => {
  const { PGlite } = require("@electric-sql/pglite");
  const p = new PGlite();
  await p.exec(require("fs").readFileSync(__dirname + "/schema.sql", "utf8"));
  return p;
})();
global.fetch = async (input, init) => {
  const url = new URL(input.url || input);
  if (!url.hostname.endsWith(".invalid")) return original(input, init);
  const req = new Request(input, init);
  if (url.pathname === "/sql") {
    const body = await req.json();
    console.log("db request", body.queries?.length);
    async function run(p, q) {
      const r = await p.query(q.query, q.params, { rowMode: "array" });
      return {
        ...r,
        fields: r.fields.map((f) => ({ ...f, dataTypeID: f.dataTypeID || 25 })),
        rowCount: r.rows.length,
      };
    }
    try {
      let p = await db;
      return Response.json(
        body.queries
          ? {
              results: await p.transaction(async (tx) => {
                let results = [];
                for (let q of body.queries) results.push(await run(tx, q));
                return results;
              }),
            }
          : await run(p, body),
      );
    } catch (e) {
      console.log(e.message);
      return Response.json({ message: e.message }, { status: 400 });
    }
  }
  const path = url.pathname;
  console.log(path);
  let token = req.headers.get("cookie")?.match(/session_token=([^;]+)/)?.[1],
    headers = {};
  if (path.includes("sign-")) {
    if (path.includes("out")) token = "";
    else {
      let { email } = await req.json();
      if (!users.has(email)) users.set(email, crypto.randomUUID());
      token = users.get(email);
    }
    headers["set-cookie"] =
      "__Secure-neon-auth.session_token=" +
      token +
      "; Path=/; Secure; HttpOnly; Max-Age=" +
      (token ? 3600 : 0);
  }
  return Response.json(
    token
      ? {
          user: {
            createdAt: new Date(),
            updatedAt: new Date(),
            id: token,
            email: "tester@example.invalid",
            name: "Student",
          },
          session: {
            createdAt: new Date(),
            updatedAt: new Date(),
            id: token,
            userId: token,
            expiresAt: new Date(Date.now() + 3600000),
          },
          token,
        }
      : path.includes("out")
        ? { success: true }
        : null,
    { headers },
  );
};
