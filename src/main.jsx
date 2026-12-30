// App entry point: configures Amplify, then renders the app inside the router.

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { Amplify } from "aws-amplify";
import "./styles/amplify.css";
import "./styles/index.css";
import App from "./App.jsx";

// Configure Amplify once, before anything tries to sign in or fetch a token.
Amplify.configure({
  Auth: {
    Cognito: {
      userPoolId: import.meta.env.VITE_USER_POOL_ID,
      userPoolClientId: import.meta.env.VITE_USER_POOL_CLIENT_ID,
    },
  },
});

// A "data router", because warning about unsaved entries needs useBlocker. The route
// table itself is in App.jsx.
const router = createBrowserRouter([{ path: "*", element: <App /> }]);

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>
);
