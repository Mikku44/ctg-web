export function pushLineMessage(text: string, retryKey?: string) {
  const token = process.env.LINE_MESSAGE_API_KEY;
  if (!token) throw new Error("Missing LINE_MESSAGE_API_KEY");

  return fetch("https://api.line.me/v2/bot/message/push", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...(retryKey ? { "X-Line-Retry-Key": retryKey } : {}),
    },
    body: JSON.stringify({
      to: "C1559676f63543d15a5c1f5bb52180c49",
      messages: [{ type: "text", text }],
    }),
    signal: AbortSignal.timeout(5000),
  });
}
