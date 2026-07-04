class EventBus {
    listeners = {};
    on(event, callback) {
        if (!this.listeners[event]) {
            this.listeners[event] = [];
        }
        this.listeners[event].push(callback);
    }
    emit(event, payload) {
        this.listeners[event]?.forEach((cb) => cb(payload));
    }
    once(event, callback) {
        const wrapper = (payload) => {
            callback(payload);
            this.off(event, wrapper);
        };
        this.on(event, wrapper);
    }
    off(event, callback) {
        this.listeners[event] = this.listeners[event]?.filter((cb) => cb !== callback);
    }
    async emitAsync(event, payload) {
        await Promise.all(this.listeners[event]?.map((cb) => cb(payload)) ?? []);
    }
}
const bus = new EventBus();
bus.on("user:login", async (data) => {
    console.log(`user ${data.userId} logging in...`);
    await new Promise((resolve) => setTimeout(resolve, 500));
    console.log("User logged in:", data.userId, "\n");
});
bus.on("user:logout", async (data) => {
    console.log(`user ${data.userId} logging out...`);
    await new Promise((resolve) => setTimeout(resolve, 500));
    console.log("User logged out:", data.userId, "\n");
});
bus.on("file:upload", async (data) => {
    console.log("Uploading file:", data.filename);
    await new Promise((resolve) => setTimeout(resolve, 1000));
    console.log("File uploaded:", data.filename, data.size, "bytes", "\n");
});
await bus.emitAsync("user:login", { userId: "abc" });
await bus.emitAsync("user:login", { userId: "def" });
await bus.emitAsync("user:logout", { userId: "abc" });
await bus.emitAsync("file:upload", { filename: "test.txt", size: 1234 });
export {};
