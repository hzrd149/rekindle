import { ServerSentEventGenerator } from "@starfederation/datastar-sdk/web";
import type { BunRequest } from "bun";
import type { RouterTypes } from "bun";

type Mutation<Args extends any[], Result = any> = (
  stream: ServerSentEventGenerator,
  signals: Record<string, any>,
  ...args: Args
) => Promise<Result> | Result;

// Extract args excluding the first stream parameter
type MutationArgs<T> = T extends Mutation<infer Args> ? Args : never;

type MutationAnchor<Args extends any[]> = (...args: Args) => string;

export type MutationAnchors<M extends Record<string, Mutation<any[]>>> = {
  [K in keyof M]: MutationAnchor<MutationArgs<M[K]>>;
};

export type MutationsSet<M extends Record<string, Mutation<any[]>>> = {
  mutations: M;
  anchors: MutationAnchors<M>;
};

export function createMutations<M extends Record<string, Mutation<any[]>>>(
  mutations: M,
): MutationsSet<M> {
  // Create internal mutations with preserved types
  const anchors = {} as {
    [K in keyof M]: MutationAnchor<MutationArgs<M[K]>>;
  };

  // Build internal registry preserving individual function types (only if mutations provided)
  if (mutations) {
    for (const key in mutations) {
      const anchor = ((...args: MutationArgs<M[typeof key]>) => {
        const headers = JSON.stringify({
          "X-Mutation-Name": key,
          "X-Mutation-Args": JSON.stringify(args),
        });
        return `@post(location.href, {headers: ${headers}})`;
      }) as MutationAnchor<MutationArgs<M[typeof key]>>;

      anchors[key] = anchor;
    }
  }

  return { mutations, anchors };
}

/** A helper method that renders a component to a html string and wraps it in a Document component */
export function page<
  M extends Record<string, Mutation<any[]>>,
  R extends string = string,
>(
  component: (props: {
    req: BunRequest<R>;
    mutations?: MutationsSet<M>;
  }) => JSX.Element,
  mutations?: MutationsSet<M>,
): RouterTypes.RouteHandler<R> {
  return async (req: BunRequest<R>) => {
    switch (req.method) {
      // GET request renders the component
      case "GET":
        const html = await component({ req, mutations });
        return new Response(html.toString(), {
          headers: {
            "Content-Type": "text/html",
          },
        });

      // POST request handles mutations
      case "POST":
        if (!mutations)
          return new Response("No mutations defined for this page", {
            status: 405,
          });

        const mutationName = req.headers.get("X-Mutation-Name");

        if (!mutationName)
          return new Response("Missing mutation name", { status: 400 });

        // Find the mutation by name - now type-safe
        const foundKey = mutationName as keyof M;
        const foundMutation = mutations.mutations[foundKey];

        if (!foundMutation)
          return new Response("Unknown mutation", { status: 404 });

        // Parse arguments from headers
        const argsHeader = req.headers.get("X-Mutation-Args");
        let args: Parameters<M[typeof foundKey]>;

        if (argsHeader) {
          try {
            args = JSON.parse(argsHeader);
          } catch {
            return new Response("Invalid mutation arguments", { status: 400 });
          }
        } else {
          args = [] as unknown as Parameters<M[typeof foundKey]>;
        }

        const signals = await ServerSentEventGenerator.readSignals(req);
        if (!signals.success) throw new Error("Failed to read signals");

        // Execute the mutation with SSE stream - now perfectly typed
        return ServerSentEventGenerator.stream(async (stream) => {
          try {
            const result = await foundMutation(
              stream,
              signals.signals,
              ...args,
            );

            // Patch success signal with result
            stream.patchSignals(
              JSON.stringify({
                mutations: {
                  [String(foundKey)]: {
                    result,
                    error: null,
                  },
                },
              }),
            );
          } catch (error) {
            console.error("Mutation error:", error);

            // Patch error signal
            const errorMessage =
              error instanceof Error ? error.message : "Unknown error";
            stream.patchSignals(
              JSON.stringify({
                mutations: {
                  [String(foundKey)]: {
                    result: null,
                    error: errorMessage,
                  },
                },
              }),
            );
          }
        });
    }

    return new Response("Method not allowed", {
      status: 405,
    });
  };
}
