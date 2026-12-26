import { Data } from "effect";

/**
 * LLM HTTP / API errors from requirements §3.1. Raised by the ChatCompletion
 * service (phase C1). All four carry `model` and `promptName` so the per-prompt
 * loop can record the failure on the right ExecutionResult without needing to
 * thread context through the error path.
 */

/** Network or non-2xx HTTP response. `cause` is a stringified upstream error. */
export class LlmRequestError extends Data.TaggedError("LlmRequestError")<{
  readonly model: string;
  readonly promptName: string;
  readonly cause: string;
}> {}

/**
 * Whether a failed request's text says the prompt does not fit the context
 * window. llama-server answers HTTP 400 "request (N tokens) exceeds the
 * available context size", type `exceed_context_size_error`
 * (`server-context.cpp`); oMLX answers HTTP 400 "Prompt too long: N tokens
 * exceeds max context window of M tokens".
 *
 * `text` is an {@link LlmRequestError}'s `cause`, or that error serialized into
 * an execution's `error`: truncated, so the type is cut off and the message may
 * be too. A quote inside another error's text is escaped, so `,"cause":"`
 * matches only the field itself.
 */
export const isContextOverflow = (text: string): boolean =>
  /(?:^|,"cause":")HTTP 400\b.*(?:exceed_context_size_error|request \(\d+ tokens\) exceeds|Prompt too long: \d+ tokens exceeds)/s.test(
    text,
  );

/** The request did not complete within the per-prompt timeout (default 600s). */
export class LlmTimeoutError extends Data.TaggedError("LlmTimeoutError")<{
  readonly model: string;
  readonly promptName: string;
  readonly timeoutSec: number;
}> {}

/** Response body did not match the OpenAI-compatible chat completion shape. */
export class LlmMalformedResponse extends Data.TaggedError("LlmMalformedResponse")<{
  readonly model: string;
  readonly promptName: string;
  readonly body: string;
}> {}

/**
 * Response was well-formed but the assistant message had no content. Distinct
 * from a malformed response so we can decide separately whether to retry vs
 * record-and-skip.
 */
export class LlmEmptyResponse extends Data.TaggedError("LlmEmptyResponse")<{
  readonly model: string;
  readonly promptName: string;
}> {}
