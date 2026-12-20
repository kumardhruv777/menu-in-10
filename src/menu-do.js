// One Durable Object per menu slug. Storage here is strongly consistent,
// so a sold-out change is visible to every customer page at once.
export class MenuRoom {
  constructor(state) {
    this.state = state;
  }

  async fetch(request) {
    const method = request.method.toUpperCase();
    try {
      if (method === "GET") {
        const menu = await this.state.storage.get("menu");
        if (!menu) return new Response("Not found", { status: 404 });
        return Response.json(menu);
      }
      if (method === "PUT") {
        const menu = await request.json();
        if (!menu || typeof menu !== "object" || Array.isArray(menu)) {
          return new Response("Bad menu", { status: 400 });
        }
        await this.state.storage.put("menu", menu);
        return Response.json({ ok: true });
      }
      return new Response("Method not allowed", { status: 405 });
    } catch {
      return new Response("Store error", { status: 500 });
    }
  }
}
