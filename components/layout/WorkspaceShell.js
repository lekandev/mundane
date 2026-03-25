import Sidebar from "./Sidebar";

export default function WorkspaceShell({ children }) {
  return (
    <div className="flex min-h-screen" style={{ background: "var(--bg)" }}>
      <Sidebar />
      <div
        className="flex-1 flex flex-col min-h-screen"
        style={{ marginLeft: "var(--sidebar-collapsed)" }}
      >
        {children}
      </div>
    </div>
  );
}
