import { DurableObject } from "cloudflare:workers";

const CONTAINER_PORT = 8000;
const INACTIVITY_TIMEOUT_MS = 5 * 60 * 1000;
const STARTUP_TIMEOUT_MS = 120 * 1000;
const HEALTH_POLL_INTERVAL_MS = 1500;

interface ContainerHandle {
  running: boolean;
  images: { base: unknown };
  start(options: {
    image: unknown;
    instance: "lite" | "basic" | "standard-1" | "standard-2" | "standard-3" | "standard-4";
    enableInternet?: boolean;
  }): void;
  setInactivityTimeout(timeoutMs: number): Promise<void>;
  getTcpPort(port: number): { fetch(input: Request | string): Promise<Response> };
}

interface ContainerContext {
  container?: ContainerHandle;
}

export class SummarizerContainer extends DurableObject {
  private readyPromise: Promise<void> | null = null;

  private getContainer(): ContainerHandle {
    const container = (this.ctx as unknown as ContainerContext).container;
    if (!container) {
      throw new Error("Container binding is not available on this Durable Object.");
    }
    return container;
  }

  private async ensureReady(container: ContainerHandle): Promise<void> {
    if (!container.running) {
      this.readyPromise = null;
      container.start({
        image: container.images.base,
        instance: "standard-1",
        enableInternet: false,
      });
    }

    if (!this.readyPromise) {
      this.readyPromise = this.waitForHealth(container).catch((error) => {
        this.readyPromise = null;
        throw error;
      });
    }

    await this.readyPromise;
    await container.setInactivityTimeout(INACTIVITY_TIMEOUT_MS);
  }

  private async waitForHealth(container: ContainerHandle): Promise<void> {
    const port = container.getTcpPort(CONTAINER_PORT);
    const deadline = Date.now() + STARTUP_TIMEOUT_MS;

    while (Date.now() < deadline) {
      try {
        const res = await port.fetch("http://container/health");
        await res.body?.cancel();
        if (res.ok) {
          return;
        }
      } catch {
        // Container is still booting or loading the T5 model weights.
      }
      await new Promise((resolve) => setTimeout(resolve, HEALTH_POLL_INTERVAL_MS));
    }

    throw new Error("FastAPI container did not become healthy within 120 seconds.");
  }

  async fetch(request: Request): Promise<Response> {
    const container = this.getContainer();
    await this.ensureReady(container);

    const url = new URL(request.url);
    url.protocol = "http:";
    url.host = "container";

    const forwarded = new Request(url.toString(), request);
    return container.getTcpPort(CONTAINER_PORT).fetch(forwarded);
  }
}

export default {
  async fetch(
    request: Request,
    _env: unknown,
    ctx: ExecutionContext & {
      exports: {
        SummarizerContainer: DurableObjectNamespace<SummarizerContainer>;
      };
    },
  ): Promise<Response> {
    const id = ctx.exports.SummarizerContainer.idFromName("default");
    const stub = ctx.exports.SummarizerContainer.get(id);
    return stub.fetch(request);
  },
};
