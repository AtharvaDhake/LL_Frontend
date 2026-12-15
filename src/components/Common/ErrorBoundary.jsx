import { Component } from "react";
export default class ErrorBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? (
      <main className="wrap block-space">
        <h1>We couldn’t load this page.</h1>
        <p>Please refresh or return to the shop.</p>
        <a className="btn" href="/">
          Back to home
        </a>
      </main>
    ) : (
      this.props.children
    );
  }
}
