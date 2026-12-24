import React from "react";
import ReactDOM from "react-dom/client";
import { Provider } from "react-redux";
import { GoogleOAuthProvider } from "@react-oauth/google";
import App from "./App.jsx";
import ErrorBoundary from "./components/common/ErrorBoundary.jsx";
import store from "./redux/store.js";
import { enableWheelScroll } from "./utils/wheelScroll.js";
import "./index.css";

enableWheelScroll();

const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;

const app = (
  <Provider store={store}>
    <App />
  </Provider>
);

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <ErrorBoundary>
      {googleClientId ? <GoogleOAuthProvider clientId={googleClientId}>{app}</GoogleOAuthProvider> : app}
    </ErrorBoundary>
  </React.StrictMode>
);
