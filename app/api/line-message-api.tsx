import type { ActionFunctionArgs } from "react-router";
import { pushLineMessage } from "~/lib/line.server";

export async function action({ request }: ActionFunctionArgs) {
  const data = await request.json();
  if (!data?.text) {
    return new Response("Error, No booking data found", { status: 400 });
  }

  try {
    return await pushLineMessage(data.text);
  } catch {
    return new Response("Can not send message to line", { status: 502 });
  }
}
