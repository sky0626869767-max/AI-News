import { createBrowserRouter } from "react-router";
import { Layout } from "./components/Layout";
import { ChatPage } from "./components/Chat/ChatPage";
import { PromptsPage } from "./components/Prompts/PromptsPage";
import { HistoryPage } from "./components/History/HistoryPage";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <Layout />,
    children: [
      { index: true, Component: ChatPage },
      { path: "prompts", Component: PromptsPage },
      { path: "history", Component: HistoryPage },
      { path: "*", Component: () => <div className="p-8 text-center text-gray-500">Page not found</div> },
    ],
  },
]);
