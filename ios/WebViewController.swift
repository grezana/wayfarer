import UIKit
import WebKit

// Thin iOS WKWebView wrapper (Snippet F) with optional JS bridge for theme/status-bar sync.
final class WebViewController: UIViewController, WKNavigationDelegate, WKUIDelegate, WKScriptMessageHandler {
  private var web: WKWebView!
  private let home = URL(string: "https://wayfarer-jh7ubg.fly.dev/?source=ios")!
  private var statusBarStyle: UIStatusBarStyle = .lightContent

  deinit {
    web?.configuration.userContentController.removeScriptMessageHandler(forName: "tripmateTheme")
  }

  override func loadView() {
    let cfg = WKWebViewConfiguration()
    cfg.allowsInlineMediaPlayback = true
    cfg.websiteDataStore = .default()                         // persistent storage across launches
    cfg.applicationNameForUserAgent = "TripmateApp/1"         // lets web layer detect wrapper (D2)
    cfg.userContentController.add(self, name: "tripmateTheme") // optional status-bar & bg bridge

    web = WKWebView(frame: .zero, configuration: cfg)
    web.navigationDelegate = self
    web.uiDelegate = self
    web.scrollView.contentInsetAdjustmentBehavior = .never    // CSS env(safe-area-inset-*) handles insets
    web.scrollView.bounces = false
    web.scrollView.showsVerticalScrollIndicator = false
    web.scrollView.keyboardDismissMode = .interactive
    web.allowsBackForwardNavigationGestures = true            // native edge-swipe back
    web.allowsLinkPreview = false
    web.isOpaque = false
    web.backgroundColor = .black
    web.scrollView.backgroundColor = .black                   // match --bg to prevent white flash
    #if DEBUG
    if #available(iOS 16.4, *) {
      web.isInspectable = true                                // Safari > Develop inspector
    }
    #endif
    view = web
    view.backgroundColor = .black
  }

  override func viewDidLoad() {
    super.viewDidLoad()
    web.load(URLRequest(url: home))
  }

  override var preferredStatusBarStyle: UIStatusBarStyle { statusBarStyle }
  override var prefersHomeIndicatorAutoHidden: Bool { false }

  // Sync status-bar text contrast and native backdrop with in-app Light/Dark/AMOLED theme.
  func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) {
    guard message.name == "tripmateTheme",
          let body = message.body as? [String: String] else { return }
    if let style = body["style"] {
      statusBarStyle = (style == "dark") ? .darkContent : .lightContent
      setNeedsStatusBarAppearanceUpdate()
    }
    if let hex = body["color"], let color = UIColor(tripmateHex: hex) {
      view.backgroundColor = color
      web.backgroundColor = color
      web.scrollView.backgroundColor = color
    }
  }

  // Keep our domain inside the app; open external links in Safari.
  func webView(
    _ w: WKWebView,
    decidePolicyFor action: WKNavigationAction,
    decisionHandler: @escaping (WKNavigationActionPolicy) -> Void
  ) {
    if let url = action.request.url,
       action.navigationType == .linkActivated,
       url.host != home.host {
      UIApplication.shared.open(url)
      decisionHandler(.cancel)
      return
    }
    decisionHandler(.allow)
  }

  // Handle target="_blank" and window.open links inside the same WebView.
  func webView(
    _ w: WKWebView,
    createWebViewWith config: WKWebViewConfiguration,
    for action: WKNavigationAction,
    windowFeatures: WKWindowFeatures
  ) -> WKWebView? {
    if action.targetFrame == nil {
      w.load(action.request)
    }
    return nil
  }
}

private extension UIColor {
  convenience init?(tripmateHex hex: String) {
    var s = hex.trimmingCharacters(in: .whitespacesAndNewlines)
    if s.hasPrefix("#") { s.removeFirst() }
    guard s.count == 6, let value = UInt64(s, radix: 16) else { return nil }
    self.init(
      red: CGFloat((value >> 16) & 0xFF) / 255.0,
      green: CGFloat((value >> 8) & 0xFF) / 255.0,
      blue: CGFloat(value & 0xFF) / 255.0,
      alpha: 1.0
    )
  }
}
