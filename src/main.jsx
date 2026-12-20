import { StrictMode, Component } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";

function installErrorReporter() {
  const container = document.createElement("div");
  container.id = "error-reporter";
  container.style.cssText = `
    position: fixed; top: 0; left: 0; width: 100%; height: 100%;
    z-index: 999999; background: #fef2f2; color: #7f1d1d;
    font-family: monospace; font-size: 12px; padding: 20px;
    overflow-y: auto; display: none;
  `;
  const title = document.createElement("h2");
  title.textContent = "JavaScript Error Detected";
  container.appendChild(title);
  const message = document.createElement("div");
  message.id = "error-message";
  container.appendChild(message);
  const stack = document.createElement("pre");
  stack.id = "error-stack";
  container.appendChild(stack);
  document.body.appendChild(container);

  window.addEventListener("error", (event) => {
    container.style.display = "block";
    message.textContent = `Message: ${event.message}\nSource: ${event.filename}:${event.lineno}:${event.colno}`;
    stack.textContent = event.error?.stack || "";
  });

  window.addEventListener("unhandledrejection", (event) => {
    container.style.display = "block";
    message.textContent = `Unhandled Promise Rejection: ${event.reason}`;
    stack.textContent = event.reason?.stack || "";
  });
}

installErrorReporter();

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, info: null };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }
  componentDidCatch(error, errorInfo) {
    this.setState({ info: errorInfo });
  }
  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: "20px", fontFamily: "sans-serif", color: "#7f1d1d", background: "#fef2f2", border: "1px solid #b91c1c", minHeight: "100vh", display: "flex", flexDirection: "column", gap: "10px" }}>
          <h2>React Error Boundary Caught an Error</h2>
          <p><strong>Message:</strong> {this.state.error?.message}</p>
          <p><strong>Stack:</strong></p>
          <pre style={{ background: "#f1f5f9", padding: "10px", overflow: "auto" }}>{this.state.info?.componentStack}</pre>
        </div>
      );
    }
    return this.props.children;
  }
}

const rootElement = document.getElementById("root");

if (!rootElement) {
  document.body.innerHTML = `
    <div style="padding:20px;font-family:sans-serif;color:#7f1d1d;background:#fef2f2;border:1px solid #b91c1c">
      <h2>CRM Frontend Error</h2>
      <p>DOM element #root not found in index.html</p>
    </div>
  `;
} else {
  createRoot(rootElement).render(
    <StrictMode>
      <ErrorBoundary>
        <App />
      </ErrorBoundary>
    </StrictMode>
  );
}
