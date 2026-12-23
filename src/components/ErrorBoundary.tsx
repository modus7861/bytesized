import { Component, type ReactNode } from "react";
import { DEFAULT_AVATAR } from "../../shared/avatar";
import Character from "./Character";
import { repairApp } from "../lib/reset";
export default class ErrorBoundary extends Component<{ children: ReactNode }, { err?: Error }> {
  state: { err?: Error } = {};
  static getDerivedStateFromError(err: Error) { return { err }; }
  componentDidCatch(err: Error) { console.error("ByteSized crashed:", err); }
  render() {
    if (!this.state.err) return this.props.children;
    return <main className="page"><Character look={DEFAULT_AVATAR} mood="encouraging" size={96} /><h1 className="title">This screen stopped working</h1>
      <p>Your saved progress is still on this device. Reload first. If it happens again, repair the app files.</p>
      <pre className="card overflow-x-auto p-3 font-mono text-sm">{this.state.err.message}</pre>
      <div className="flex flex-wrap gap-2"><button className="btn btn-primary" onClick={() => location.reload()}>Reload</button><button className="btn" onClick={repairApp}>Repair app</button></div></main>;
  }
}
