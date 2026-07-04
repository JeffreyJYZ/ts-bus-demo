type Events = {
	"user:login": { userId: string };
	"user:logout": { userId: string };
	"file:upload": { filename: string; size: number };
};

interface EventBusInterface<E extends Record<string, any>> {
	on<K extends keyof E>(event: K, callback: (payload: E[K]) => void): void;
	emit<K extends keyof E>(event: K, payload: E[K]): void;
	once<K extends keyof E>(event: K, callback: (payload: E[K]) => void): void;
	off<K extends keyof E>(event: K, callback: (payload: E[K]) => void): void;
	emitAsync<K extends keyof E>(event: K, payload: E[K]): Promise<void>;
}

class EventBus<E extends Record<string, any>> implements EventBusInterface<E> {
	private listeners: {
		[K in keyof E]?: ((payload: E[K]) => void)[];
	} = {};

	on<K extends keyof E>(event: K, callback: (payload: E[K]) => void) {
		if (!this.listeners[event]) {
			this.listeners[event] = [];
		}
		this.listeners[event]!.push(callback);
	}

	emit<K extends keyof E>(event: K, payload: E[K]) {
		this.listeners[event]?.forEach((cb) => cb(payload));
	}

	once<K extends keyof E>(event: K, callback: (payload: E[K]) => void) {
		const wrapper = (payload: E[K]) => {
			callback(payload);
			this.off(event, wrapper);
		};
		this.on(event, wrapper);
	}

	off<K extends keyof E>(event: K, callback: (payload: E[K]) => void) {
		this.listeners[event] = this.listeners[event]?.filter(
			(cb) => cb !== callback,
		);
	}

	async emitAsync<K extends keyof E>(event: K, payload: E[K]) {
		await Promise.all(
			this.listeners[event]?.map((cb) => cb(payload)) ?? [],
		);
	}
}

const bus = new EventBus<Events>();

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
